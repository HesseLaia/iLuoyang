const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,filename);
const {apiBase,requestLocation,boundedHistory,readAnswer,jsonRequest,safeWebUrl}=require('../lib/rag-client.ts');
test('local default is explicit; deployment requires a valid configured API URL',()=>{
 assert.equal(apiBase(undefined,'127.0.0.1'),'http://127.0.0.1:8000');
 assert.equal(apiBase(' https://api.example.org/ ','example.org'),'https://api.example.org');
 for(const value of [undefined,'javascript:alert(1)','https://user:secret@example.org']) assert.throws(()=>apiBase(value,'example.org'),{code:'not_configured'});
});
test('scene aliases resolve and unknown themes cannot produce API requests',()=>{
 assert.deepEqual(requestLocation('longmen','lianhua'),{areaId:'longmen',locationId:'lotus'});
 assert.deepEqual(requestLocation('longmen','reading'),{areaId:'longmen',locationId:'binyang'});
 assert.throws(()=>requestLocation('longmen','unknown'),{code:'invalid_input'});
});
test('history respects backend limits and drops extra fields',()=>{
 const input=Array.from({length:10},(_,i)=>({role:i%2?'assistant':'user',content:String(i).repeat(1100),areaId:'longmen',locationId:'fengxian',extra:'discard'}));
 const result=boundedHistory(input);
 assert.equal(result.length,6);assert.equal(result[0].content,'4'.repeat(1000));assert.equal(result[5].content,'9'.repeat(1000));assert.equal(result[0].extra,undefined);
});
test('answer fixture preserves evidence and permitted actions, removes unsafe links',()=>{
 const answer=readAnswer({status:'insufficient_evidence',text:'现有资料 [c1]',answerLanguage:'zh',sources:[{chunkId:'c1',title:'官方',url:'https://example.org/info'},{chunkId:'bad',title:'bad',url:'javascript:alert(1)'}],actions:[{id:'ask',type:'ask',label:'继续了解',question:'造像关系'},{id:'official',type:'open_url',label:'官网',url:'https://example.org'},{id:'unsafe',type:'open_url',label:'unsafe',url:'javascript:alert(1)'},{id:'info',type:'show_info',label:'交通',text:'交通信息',description:{bad:true},sourceUrl:'data:text/html,bad'}]});
 assert.equal(answer.status,'insufficient_evidence');assert.equal(answer.sources.length,1);assert.equal(answer.actions.length,3);assert.equal(answer.actions[2].description,undefined);assert.equal(answer.actions[2].sourceUrl,undefined);
 assert.throws(()=>readAnswer({text:'incomplete'}),{code:'invalid_response'});
 assert.equal(safeWebUrl('file:///etc/passwd'),null);
});
test('HTTP client sends the actual contract and exposes structured service errors',async()=>{
 const original=global.fetch;let sent;
 try{
  global.fetch=async(url,options)=>{sent={url,...options};return new Response(JSON.stringify({status:'ok'}),{status:200});};
  const payload={areaId:'longmen',locationId:'fengxian',narrationLanguage:'en'};
  await jsonRequest('http://127.0.0.1:8000','/narration',new AbortController().signal,payload);
  assert.equal(sent.url,'http://127.0.0.1:8000/narration');assert.equal(sent.method,'POST');assert.deepEqual(JSON.parse(sent.body),payload);assert.equal(sent.credentials,'omit');
  global.fetch=async()=>new Response(JSON.stringify({errorCode:'index_missing'}),{status:503});
  await assert.rejects(()=>jsonRequest('http://localhost','/chat',new AbortController().signal,{}),{code:'index_missing'});
  global.fetch=async()=>{throw new TypeError('offline');};
  await assert.rejects(()=>jsonRequest('http://localhost','/health',new AbortController().signal),{code:'network'});
 }finally{global.fetch=original;}
});

test('official response preserves check/publication dates without inventing validity',()=>{
 const data=readAnswer({status:'ok',text:'Official page lists this information [official-1]',answerLanguage:'en',answerMode:'official_live',checkedAt:'2026-12-06T20:00:00+08:00',sources:[{chunkId:'official-1',title:'Official guide',url:'https://example.org/guide',checkedAt:'2026-12-06T20:00:00+08:00',publishedAt:null,validityVerified:false}],actions:[]});
 assert.equal(data.answerMode,'official_live');assert.equal(data.sources[0].publishedAt,null);assert.equal(data.sources[0].validityVerified,false);assert.equal(data.sources[0].checkedAt,data.checkedAt);
});
test('source identity keeps distinct query IDs and merges same-document anchors',()=>{
 const {sourceIdentity}=require('../lib/rag-client.ts');
 assert.equal(sourceIdentity('https://www.lmsk.cn/Pwxx_id_2.html/#a'),sourceIdentity('https://lmsk.cn/Pwxx_id_2.html'));
 assert.notEqual(sourceIdentity('https://www.laojunshan.cn/nd.jsp?id=1'),sourceIdentity('https://www.laojunshan.cn/nd.jsp?id=2'));
});
