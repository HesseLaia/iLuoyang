const test = require('node:test');
const assert = require('node:assert/strict');
const { places } = require('../lib/content.ts');
const { guideHref, guideMode, homeHref } = require('../lib/guide-navigation.ts');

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

test('each area has exactly one distinct immersive destination', () => {
  const immersive = places.flatMap(p => p.stops.filter(s => guideMode(p.id,s.id) === 'immersive').map(s => `${p.id}/${s.id}`));
  assert.deepEqual(immersive, ['longmen/fengxian','museum/murals','temple/exchange','mountain/summit']);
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
