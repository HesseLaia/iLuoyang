const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText, filename);
const { immersiveGuides } = require('../lib/immersive-guides.ts');
const { backendLocation } = require('../lib/backend-location.ts');
const config = require('../../backend/data/guide-config.json');

test('all twelve implemented immersive places resolve to an existing backend location', () => {
  assert.equal(Object.keys(immersiveGuides).length,12);
  for (const guide of Object.values(immersiveGuides)) {
    const location = backendLocation(guide.placeId,guide.stopId);
    assert.ok(location,guide.title);
    assert.ok(config.locations.some(l=>l.areaId===location.areaId && l.locationId===location.locationId),guide.title);
  }
});
test('Lotus and the historical Empress route retain their backend physical locations', () => {
  assert.deepEqual(backendLocation('longmen','lianhua'),{areaId:'longmen',locationId:'lotus'});
  assert.deepEqual(backendLocation('longmen','reading'),{areaId:'longmen',locationId:'binyang'});
});
test('planned physical locations are supported, abstract old themes and inherited keys are rejected', () => {
  for (const l of config.locations) assert.deepEqual(backendLocation(l.areaId,l.locationId),{areaId:l.areaId,locationId:l.locationId});
  for (const [area,stop] of [['museum','objects'],['temple','origin'],['mountain','daoism'],['__proto__','fengxian'],['longmen','constructor']]) assert.equal(backendLocation(area,stop),null);
});
