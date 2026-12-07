const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { longmenExtraGuides } = require('../lib/longmen-extra-guides.ts');

test('every new Longmen hotspot has a different local primary reference image', () => {
  const images = new Map();
  const hashes = new Map();
  let count = 0;
  for (const guide of Object.values(longmenExtraGuides)) for (const scene of guide.scenes) for (const point of scene.points) {
    assert.ok(point.media?.length > 0, `missing image for ${point.id}`);
    const media = point.media[0];
    const file = path.join(__dirname, '../public', media.image);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.subarray(0, 2).toString('hex'), 'ffd8', `${point.id} must reference a real JPEG`);
    assert.ok(!images.has(media.image), `${point.id} repeats ${images.get(media.image)}`);
    const hash = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.ok(!hashes.has(hash), `${point.id} repeats another image under a different filename`);
    images.set(media.image, point.id); hashes.set(hash, point.id);
    assert.ok(point.bodyEn && point.body, `missing bilingual text for ${point.id}`);
    count++;
  }
  assert.equal(count, 9);
});

test('the Empress study belongs to Binyang and is not a separate attraction configuration', () => {
  assert.equal(Object.hasOwn(longmenExtraGuides, 'longmen-reading'), false);
  assert.deepEqual(longmenExtraGuides['longmen-binyang'].scenes.map(s => s.id), ['chamber','empress']);
  assert.equal(longmenExtraGuides['longmen-lianhua'].stopId, 'lianhua');
});
