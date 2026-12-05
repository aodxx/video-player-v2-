import test from 'node:test';
import assert from 'node:assert/strict';
import { getHQCacheKey, isHQMediaMatch } from '../src/hq.js';

const postUrl = 'https://x.com/account/status/123456789012345';

test('HQ cache keys differ for distinct media IDs in the same post', () => {
  const first = {
    postUrl,
    videoUrl: 'https://video.twimg.com/amplify_video/111111/vid/avc1/320x180/first.mp4'
  };
  const second = {
    postUrl,
    videoUrl: 'https://video.twimg.com/amplify_video/222222/vid/avc1/1280x720/second.mp4'
  };

  assert.notEqual(getHQCacheKey(first), getHQCacheKey(second));
});

test('HQ cache key falls back to the original video URL when its media ID cannot be parsed', () => {
  const first = { postUrl, videoUrl: 'https://video.twimg.com/clip-a.mp4' };
  const second = { postUrl, videoUrl: 'https://video.twimg.com/clip-b.mp4' };

  assert.notEqual(getHQCacheKey(first), getHQCacheKey(second));
});

test('HQ cache key is stable for the same post and media identity', () => {
  const video = {
    postUrl,
    videoUrl: 'https://video.twimg.com/ext_tw_video/333333/pu/vid/640x360/clip.mp4'
  };

  assert.equal(getHQCacheKey(video), getHQCacheKey({ ...video }));
});

test('HQ result is accepted only when its media ID exactly matches the original clip', () => {
  const original = 'https://video.twimg.com/amplify_video/111111/vid/avc1/320x180/original.mp4';
  const matching = 'https://video.twimg.com/amplify_video/111111/vid/avc1/1280x720/hq.mp4';
  const different = 'https://video.twimg.com/amplify_video/222222/vid/avc1/1920x1080/other.mp4';

  assert.equal(isHQMediaMatch(original, matching), true);
  assert.equal(isHQMediaMatch(original, different), false);
});

test('HQ result is rejected when media identity cannot be established', () => {
  assert.equal(isHQMediaMatch('https://video.twimg.com/clip.mp4', 'https://video.twimg.com/other.mp4'), false);
});

test('highest-resolution HQ variant wins over a lower-resolution variant with higher bitrate', async () => {
  const hq = await import('../src/hq.js');
  assert.equal(typeof hq.selectHighestResolutionVariant, 'function');
  const result = hq.selectHighestResolutionVariant({
    variants: [
      { url: 'https://video.twimg.com/amplify_video/111111/vid/avc1/640x360/low.mp4', width: 640, height: 360, bitrate: 900000 },
      { url: 'https://video.twimg.com/amplify_video/111111/vid/avc1/1920x1080/high.mp4', width: 1920, height: 1080, bitrate: 300000 }
    ]
  }, 'https://video.twimg.com/amplify_video/111111/vid/avc1/320x180/original.mp4');
  assert.equal(result.url, 'https://video.twimg.com/amplify_video/111111/vid/avc1/1920x1080/high.mp4');
});

test('client accepts the legacy single-variant Worker response during staggered deployment', async () => {
  const hq = await import('../src/hq.js');
  const result = hq.selectHighestResolutionVariant({
    url: 'https://video.twimg.com/amplify_video/111111/vid/avc1/1280x720/legacy.mp4',
    width: 1280,
    height: 720
  }, 'https://video.twimg.com/amplify_video/111111/vid/avc1/320x180/original.mp4');
  assert.equal(result.url, 'https://video.twimg.com/amplify_video/111111/vid/avc1/1280x720/legacy.mp4');
});

test('HQ lookup completion is delivered after a slow lookup while the same clip remains active', async () => {
  const hq = await import('../src/hq.js');
  assert.equal(typeof hq.applyHQWhenReady, 'function');
  let resolveLookup;
  const lookup = new Promise(resolve => { resolveLookup = resolve; });
  let active = true;
  let applied = null;
  const pending = hq.applyHQWhenReady(lookup, () => active, value => { applied = value; });
  await new Promise(resolve => setTimeout(resolve, 15));
  assert.equal(applied, null);
  resolveLookup({ url: 'hq.mp4' });
  assert.equal(await pending, true);
  assert.deepEqual(applied, { url: 'hq.mp4' });
});

test('a late HQ result is ignored after the active clip changes', async () => {
  const hq = await import('../src/hq.js');
  assert.equal(typeof hq.applyHQWhenReady, 'function');
  let resolveLookup;
  const lookup = new Promise(resolve => { resolveLookup = resolve; });
  let active = true;
  let applied = false;
  const pending = hq.applyHQWhenReady(lookup, () => active, () => { applied = true; });
  active = false;
  resolveLookup({ url: 'hq.mp4' });
  assert.equal(await pending, false);
  assert.equal(applied, false);
});
