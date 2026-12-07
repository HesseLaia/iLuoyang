const test = require('node:test');
const assert = require('node:assert/strict');
const { places } = require('../lib/content.ts');
const { guideHref, guideMode, homeHref, immersiveGuideKey, immersiveSceneId } = require('../lib/guide-navigation.ts');

test('all twelve topics have distinct destinations and retain the chosen topic', () => {
  const destinations = [];
  for (const place of places) for (const stop of place.stops) {
    const href = guideHref(place.id, stop.id);
    destinations.push(href);
    if (guideMode(place.id, stop.id) === 'reading') {
      const url = new URL(href, 'http://localhost');
      assert.equal(url.pathname, '/explore/');
      assert.equal(url.searchParams.get('place'), place.id);
      assert.equal(url.searchParams.get('stop'), stop.id);
    }
  }
  assert.equal(destinations.length, 12);
  assert.equal(new Set(destinations).size, 12);
});

test('Longmen has three distinct immersive topics while other areas retain their destinations', () => {
  const immersive = places.flatMap(p => p.stops.filter(s => guideMode(p.id,s.id) === 'immersive').map(s => `${p.id}/${s.id}`));
  assert.deepEqual(immersive, ['longmen/fengxian','longmen/binyang','longmen/lianhua','museum/murals','museum/jingling','museum/bu-qianqiu','temple/gate','temple/forecourt','temple/exchange','mountain/summit','mountain/ten-mile','mountain/laozi-plaza']);
  for (const [place,stop] of [['museum','murals'],['temple','exchange'],['mountain','summit']]) {
    const url = new URL(guideHref(place,stop),'http://localhost');
    assert.equal(url.pathname, '/immersive/');
    assert.equal(url.searchParams.get('place'),place);
    assert.equal(url.searchParams.get('stop'),stop);
  }
  assert.equal(guideHref('longmen','fengxian'), '/immersive/');
});

test('returning to an area retains its expansion in a shareable URL', () => {
  assert.equal(homeHref(), '/');
  for (const p of places) assert.equal(new URL(homeHref(p.id),'http://localhost').searchParams.get('area'),p.id);
});

test('topic identifiers cannot introduce extra URL parameters', () => {
  const url = new URL(guideHref('example&area=other','story?next=/'), 'http://localhost');
  assert.equal(url.pathname, '/explore/');
  assert.equal(url.searchParams.get('place'), 'example&area=other');
  assert.equal(url.searchParams.get('stop'), 'story?next=/');
  assert.equal(url.searchParams.size, 2);
});

test('prototype and inherited keys cannot resolve to an immersive guide', () => {
  for (const key of ['__proto__','constructor','toString']) assert.equal(guideMode(key,'summit'),'reading');
});


test('Longmen links resolve the chosen topic to different scene configurations', () => {
  const keys = new Set();
  for (const stop of ['binyang','fengxian','lianhua']) {
    const url = new URL(guideHref('longmen', stop), 'http://localhost');
    assert.equal(url.pathname, '/immersive/');
    const resolved = immersiveGuideKey(url.searchParams.get('place') ?? 'longmen', url.searchParams.get('stop') ?? 'fengxian');
    assert.equal(resolved, stop === 'fengxian' ? 'longmen' : `longmen-${stop}`);
    keys.add(resolved);
  }
  assert.equal(keys.size, 3);
  for (const id of ['__proto__', 'constructor', 'toString', 'missing']) {
    assert.equal(immersiveGuideKey('longmen', id), null);
    assert.equal(immersiveGuideKey(id, 'binyang'), null);
  }
});


test('the Empress study is nested under Binyang, with legacy link compatibility', () => {
  const stops = places.find(p => p.id === 'longmen').stops;
  assert.deepEqual(stops.map(s => s.id), ['fengxian', 'binyang', 'lianhua']);
  assert.equal(immersiveGuideKey('longmen', 'reading'), 'longmen-binyang');
  const legacy = new URL(guideHref('longmen', 'reading'), 'http://localhost');
  assert.equal(legacy.searchParams.get('stop'), 'binyang');
  assert.equal(legacy.searchParams.get('scene'), 'empress');
  assert.equal(immersiveSceneId('longmen', 'reading'), 'empress');
  assert.equal(immersiveSceneId('longmen', 'binyang', 'empress'), 'empress');
  assert.equal(immersiveSceneId('longmen', 'lianhua', 'empress'), '');
  assert.equal(immersiveSceneId('longmen', 'binyang', 'unrecognised'), '');
});
