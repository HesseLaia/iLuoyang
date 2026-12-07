const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { immersiveGuideKey } = require('../lib/guide-navigation.ts');
const { backendLocation } = require('../lib/backend-location.ts');
const config = require('../../backend/data/guide-config.json');
const source = fs.readFileSync(path.join(__dirname,'../components/MapJourney.tsx'),'utf8');

test('the real map pins for all twelve locations reach scenes and backend locations', () => {
  let areas = 0, pins = 0;
  for (const group of source.matchAll(/^  (longmen|museum|temple|mountain): \{ image: '([^']+)', pins: \[([\s\S]*?)\] \},/gm)) {
    areas++;
    assert.ok(fs.existsSync(path.join(__dirname,'../public/maps',group[2])));
    let perArea=0;
    for (const pin of group[3].matchAll(/\['([^']+)', '[^']+', '[^']+', \d+, \d+\]/g)) {
      const id=pin[1], area=group[1];
      assert.ok(immersiveGuideKey(area,id),`${area}/${id} has no scene`);
      const backend=backendLocation(area,id);
      assert.ok(backend,`${area}/${id} has no backend mapping`);
      assert.ok(config.locations.some(l=>l.areaId===backend.areaId && l.locationId===backend.locationId));
      perArea++; pins++;
    }
    assert.equal(perArea,3);
  }
  assert.equal(areas,4);assert.equal(pins,12);
  assert.ok(fs.existsSync(path.join(__dirname,'../public/maps/luoyang-atlas.png')));
});
