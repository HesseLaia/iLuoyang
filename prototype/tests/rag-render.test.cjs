const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,filename);
require.extensions['.css']=()=>{};
const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');const {Answer}=require('../components/RagGuide.tsx');
const render=(answer,en=false)=>renderToStaticMarkup(React.createElement(Answer,{answer,english:en,onAsk:()=>{},busy:false}));
test('official source dates are visible without expanding the citations',()=>{
 const html=render({status:'ok',answerLanguage:'zh',answerMode:'official_live',text:'官方页面说明[official-1]',actions:[],sources:[{chunkId:'official-1',title:'官方参观指南',url:'https://www.gumumuseum.com/guide',checkedAt:'2026-12-06T20:00:00+08:00',publishedAt:null,validityVerified:false}]});
 assert.ok(html.indexOf('查询时间（北京时间）')<html.indexOf('<details'));
 assert.ok(html.includes('该页未注明'));assert.ok(html.includes('不能认定为当日有效'));assert.ok(html.includes('2026-12-06 20:00:00+08:00'));
 assert.ok(!html.includes('知识库资料不足'));
});
test('model supplements have their explicit label and no fabricated source list',()=>{
 const html=render({status:'ok',answerLanguage:'zh',answerMode:'model_supplement',text:'模型补充，未经项目资料核验。\n\n文化解释',sources:[],actions:[]});
 assert.ok(html.includes('模型补充，未经项目资料核验'));assert.ok(!html.includes('<details'));assert.ok(!html.includes('rag-citation'));
});
test('failed official lookup shows an official entry instead of a knowledge-base warning',()=>{
 const html=render({status:'insufficient_evidence',answerLanguage:'en',answerMode:'official_unavailable',checkedAt:'2026-12-06T20:00:00+08:00',text:'Official information could not be verified.',sources:[],actions:[{id:'ticket',type:'open_url',label:'Official guide',url:'https://www.gumumuseum.com/guide'}]},true);
 assert.ok(html.includes('Official check attempted'));assert.ok(html.includes('Official guide'));assert.ok(!html.includes('knowledge base does not have enough'));
});
test('same-document aliases share a citation while distinct Longmen pages have clear names',()=>{
 const sources=[
  {chunkId:'one',title:'参观指南-龙门石窟',url:'https://www.lmsk.cn/Pwxx_id_2.html',checkedAt:'2026-12-06T21:00:00+08:00'},
  {chunkId:'alias',title:'参观指南-龙门石窟',url:'https://lmsk.cn/Pwxx_id_2.html/#ticket',checkedAt:'2026-12-06T21:00:00+08:00'},
  {chunkId:'two',title:'参观指南-龙门石窟',url:'https://www.lmsk.cn/Pwxx_id_4.html',checkedAt:'2026-12-06T21:00:01+08:00'}
 ];
 const html=render({status:'ok',answerMode:'official_live',answerLanguage:'zh',text:'票价[one]，相同页面[alias]，政策[two]',sources,actions:[]});
 assert.equal((html.match(/查询时间（北京时间）/g)||[]).length,1);
 assert.equal((html.match(/>\[1\]<\/a>/g)||[]).length,2);
 assert.ok(html.includes('龙门石窟 · 票务信息'));assert.ok(html.includes('龙门石窟 · 参观须知'));
 assert.ok(html.includes('资料来源 (2)'));
});
