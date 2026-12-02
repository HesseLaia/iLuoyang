const test = require('node:test');
const assert = require('node:assert/strict');
const { withBasePath } = require('../lib/site-path.ts');

test('root hosting leaves images and redirects at the root', () => {
  assert.equal(withBasePath('/panoramas/fengxian-v2.png', ''), '/panoramas/fengxian-v2.png');
  assert.equal(withBasePath('/explore/?place=temple&stop=origin', ''), '/explore/?place=temple&stop=origin');
});
test('repository hosting prefixes images and redirects without losing queries', () => {
  assert.equal(withBasePath('/panoramas/fengxian-close.png', '/iLuoyang'), '/iLuoyang/panoramas/fengxian-close.png');
  assert.equal(withBasePath('/explore/?place=temple&stop=origin', '/iLuoyang'), '/iLuoyang/explore/?place=temple&stop=origin');
});
test('paths and trailing separators normalize to a single separator', () => {
  assert.equal(withBasePath('panoramas/test.png', '/iLuoyang/'), '/iLuoyang/panoramas/test.png');
  assert.equal(withBasePath('/', '/iLuoyang'), '/iLuoyang/');
});
test('external links and uploaded browser images are preserved', () => {
  for (const path of ['https://example.com/image.png','blob:http://localhost/123','data:image/png;base64,abc','#story']) assert.equal(withBasePath(path,'/iLuoyang'),path);
});
