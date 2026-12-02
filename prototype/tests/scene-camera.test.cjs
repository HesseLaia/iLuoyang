const test = require('node:test');
const assert = require('node:assert/strict');
const { boundCamera } = require('../lib/scene-camera.ts');

test('dragging to any edge keeps the scene covering common viewport shapes', () => {
  for (const [w, h] of [[1440, 900], [390, 844], [2560, 1080], [844, 390]]) {
    for (const x of [-100, 0, .5, 1, 100]) {
      for (const y of [-100, 0, .5, 1, 100]) {
        const pose = boundCamera({ x, y, zoom: 1.26 }, { w, h }, 1.1, 1.48);
        const width = Math.max(w, h * 2) * pose.zoom;
        const height = width / 2;
        const left = w / 2 - pose.x * width, top = h / 2 - pose.y * height;
        assert.ok(left <= 1e-8 && top <= 1e-8, 'no gap above or to the left');
        assert.ok(left + width >= w - 1e-8 && top + height >= h - 1e-8, 'no gap below or to the right');
      }
    }
  }
});

test('the close scene keeps its own zoom limits when restoring a position', () => {
  const pose = boundCamera({ x: .5, y: .5, zoom: 1.04 }, { w: 1440, h: 900 }, 1.03, 1.3);
  assert.equal(pose.zoom, 1.04);
  assert.equal(boundCamera({ ...pose, zoom: 2 }, { w: 1440, h: 900 }, 1.03, 1.3).zoom, 1.3);
  assert.equal(boundCamera({ ...pose, zoom: .8 }, { w: 1440, h: 900 }, 1.03, 1.3).zoom, 1.03);
});

test('restoring a camera after portrait rotation stays within the new viewport', () => {
  const before = boundCamera({ x: .9, y: .85, zoom: 1.26 }, { w: 1440, h: 900 }, 1.1, 1.48);
  const after = boundCamera(before, { w: 390, h: 844 }, 1.1, 1.48);
  assert.equal(after.zoom, before.zoom);
  const height = 844 * after.zoom;
  assert.ok(844 / 2 - after.y * height <= 1e-8);
  assert.ok(844 / 2 - after.y * height + height >= 844 - 1e-8);
});

test('a centered valid position survives repeated clamping without drift', () => {
  const original = { x: .5, y: .5, zoom: 1.26 };
  let pose = original;
  for (let i = 0; i < 50; i++) pose = boundCamera(pose, { w: 1440, h: 900 }, 1.1, 1.48);
  assert.deepEqual(pose, original);
});
