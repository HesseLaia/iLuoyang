const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,f);
const {immersiveGuides}=require('../lib/immersive-guides.ts');
const {localizeGuide}=require('../lib/immersive-language.ts');
const revisions=require('../lib/hotspot-revisions.json');
const media=require('../lib/hotspot-media.json');
test('every revised point has factual declarative bilingual copy and valid coordinates',()=>{
 for(const r of revisions){
  const p=immersiveGuides[r.guide].scenes[r.scene].points.find(p=>p.id===r.id);
  assert.ok(p,`${r.guide}/${r.id}`);assert.equal(p.body,r.bodyZh);assert.equal(p.bodyEn,r.bodyEn);
  assert.ok(p.body.includes('\n\n'));assert.ok(p.bodyEn.includes('\n\n'));
  assert.ok(!/[？?]|请观察|试着寻找|你觉得/.test(p.body));assert.equal(p.look,'');assert.equal(p.question,'');
  assert.ok(p.x>0&&p.x<1&&p.y>0&&p.y<1);assert.ok(p.sources.length);
  const en=localizeGuide(immersiveGuides[r.guide],'en').scenes[r.scene].points.find(p=>p.id===r.id);
  assert.equal(en.title,r.titleEn);assert.equal(en.note,r.noteEn);assert.equal(en.body,r.bodyEn);
  for(const m of en.media??[]){assert.ok(!/[\u4e00-\u9fff]/.test(m.caption));assert.equal(m.alt,p.media[0].altEn);}
 }
});
test('every point has a photo and each primary view is distinct; crops require the recorded user acceptance',()=>{
 const crypto=require('node:crypto');
 for(const g of Object.values(immersiveGuides).filter(g=>g.placeId!=='longmen')){
  const views=new Set();for(const scene of g.scenes)for(const p of scene.points){
   assert.ok(p.media?.length,`${g.title}/${p.id}: missing photo`);
   const m=p.media[0], b=fs.readFileSync(path.join(__dirname,'../public',m.image));
   const hash=crypto.createHash('sha256').update(b).digest('hex');
   const record=Object.values(media).find(x=>x.image===m.image&&JSON.stringify(x.crop??null)===JSON.stringify(m.crop??null));
   assert.ok(record);assert.equal(record.sha256,hash);assert.ok(record.license);assert.ok(m.altEn);
   const identity=hash+JSON.stringify(m.crop??null);assert.ok(!views.has(identity),`${g.title}: repeated primary view`);views.add(identity);
   if(m.crop){
    assert.equal(record.cropApproved,true);const c=m.crop;
    assert.ok(c.width>0&&c.height>0&&c.x>=0&&c.y>=0&&c.x+c.width<=c.originalWidth&&c.y+c.height<=c.originalHeight);
    assert.match(m.caption,/局部视图/);assert.equal(c.originalWidth,record.width);assert.equal(c.originalHeight,record.height);
   }
  }
 }
});
test('each of the nine concrete places has at least three distinct bilingual hotspots',()=>{
 const guides=Object.values(immersiveGuides).filter(g=>g.placeId!=='longmen');
 assert.equal(guides.length,9);
 for(const guide of guides){
  const points=guide.scenes.flatMap(s=>s.points);assert.ok(points.length>=3,guide.title);
  assert.equal(new Set(points.map(p=>p.id)).size,points.length,guide.title);
  assert.equal(new Set(points.map(p=>p.body)).size,points.length,guide.title);
  assert.ok(points.every(p=>p.bodyEn&&p.sources?.length),guide.title);
 }
 assert.equal(revisions.length,27);
});
test('all guide fields outside the authorized hotspots and background updates are unchanged',()=>{
 const baseline=require('./hotspot-scope-baseline.json');const crypto=require('node:crypto');
 const sort=value=>Array.isArray(value)?value.map(sort):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,sort(value[k])])):value;
 for(const [key,guide]of Object.entries(immersiveGuides)){
  const g=structuredClone(guide);for(const s of g.scenes)delete s.points;
  if(key==='museum-bu-qianqiu') { delete g.line; for(const field of ['image','title','short','alt','credit','notice'])delete g.scenes[0][field]; }
  if(key==='museum'||key==='museum-jingling') {
   const before=require('./background-scope-original.json')[key];
   const i=key==='museum'?0:1;
   for(const f of ['image','alt','credit','notice',...(key==='museum'?['subtitle']:[])])g.scenes[i][f]=before.scenes[i][f];
  }
  const hash=crypto.createHash('sha256').update(JSON.stringify(sort(g))).digest('hex');assert.equal(hash,baseline[key],key);
 }
});
test('Bu Qianqiu retains the original immersive background requested by the user',()=>{
 assert.equal(immersiveGuides['museum-bu-qianqiu'].scenes[0].image,'/scenes/museum/bu-mural-user.jpg');
 assert.notEqual(immersiveGuides['museum-bu-qianqiu'].scenes[0].image,'/scenes/museum/bu-fuxi.jpg');
});
