const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
const { immersiveGuides } = require('../lib/immersive-guides.ts');
const { localizeGuide, translate } = require('../lib/immersive-language.ts');
const chinese = /[\u3400-\u9fff]/;

test('every immersive guide has English scene, hotspot, body, source and media text', () => {
  for (const original of Object.values(immersiveGuides)) {
    const guide = localizeGuide(original, 'en');
    const check = text => { if (text) assert.equal(chinese.test(text), false, `Untranslated: ${text}`); };
    [guide.title, guide.motto, guide.line, guide.source.title, guide.sceneNotice, guide.sceneCredit].forEach(check);
    guide.scenes.forEach(scene => {
      [scene.title, scene.short, scene.alt, scene.subtitle, scene.notice, scene.credit, scene.travelLabel].forEach(check);
      scene.points.forEach(point => {
        [point.title, point.note, point.body].forEach(check);
        if (guide.placeId !== 'longmen') [point.look, point.question].forEach(check);
        point.sources?.forEach(source => check(source.title));
        point.media?.forEach(media => [media.alt, media.caption, media.credit].forEach(check));
      });
    });
  }
});

test('switching language preserves destination, image files and camera and hotspot geometry without mutating Chinese', () => {
  for (const original of Object.values(immersiveGuides)) {
    const snapshot = JSON.stringify(original);
    const guide = localizeGuide(original, 'en');
    assert.equal(guide.placeId, original.placeId); assert.equal(guide.stopId, original.stopId);
    guide.scenes.forEach((scene,index) => {
      const before = original.scenes[index];
      for (const field of ['id','image','initial','minZoom','maxZoom']) assert.deepEqual(scene[field], before[field]);
      scene.points.forEach((point,i) => {
        for (const field of ['id','x','y']) assert.equal(point[field],before.points[i][field]);
        assert.deepEqual(point.media?.map(m=>[m.image,m.url]),before.points[i].media?.map(m=>[m.image,m.url]));
        if (before.points[i].bodyEn) assert.equal(point.body,before.points[i].bodyEn);
      });
    });
    assert.equal(JSON.stringify(original), snapshot);
    assert.equal(localizeGuide(original,'zh'), original);
  }
});

test('all literal immersive interface messages have a translation', () => {
  for (const filename of ['app/immersive/ImmersiveScene.tsx','components/SiteNavigation.tsx']) {
    const text = fs.readFileSync(require('node:path').join(__dirname,'..',filename),'utf8');
    for (const match of text.matchAll(/tr\(("(?:[^"\\]|\\.)*")\)/g)) {
      const label = JSON.parse(match[1]);
      if (label !== '洛') assert.equal(chinese.test(translate(label,'en')),false,label);
    }
  }
});
