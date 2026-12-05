import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

const request = (url, init = {}) => new Request(`https://worker.example${url}`, init);

async function withFetch(stub, run) {
  const original = globalThis.fetch;
  globalThis.fetch = stub;
  try { await run(); } finally { globalThis.fetch = original; }
}

test('rejects destinations outside video.twimg.com before upstream fetch', async () => {
  let called = false;
  await withFetch(async () => { called = true; }, async () => {
    const response = await worker.fetch(request('/?url=https%3A%2F%2Fexample.com%2Fvideo.mp4'));
    assert.equal(response.status, 400);
  });
  assert.equal(called, false);
});

test('rejects a redirect to a different host', async () => {
  await withFetch(async (_url, options) => {
    assert.equal(options.redirect, 'manual');
    return new Response(null, { status: 302, headers: { location: 'https://attacker.example/private' } });
  }, async () => {
    const response = await worker.fetch(request('/?url=https%3A%2F%2Fvideo.twimg.com%2Fclip.mp4'));
    assert.equal(response.status, 502);
  });
});

test('follows an allowed redirect and preserves Range with partial response headers', async () => {
  const calls = [];
  await withFetch(async (url, options) => {
    calls.push({ url: String(url), options });
    if (calls.length === 1) return new Response(null, { status: 302, headers: { location: '/media.mp4' } });
    return new Response('part', { status: 206, headers: { 'content-range': 'bytes 10-13/100', 'accept-ranges': 'bytes' } });
  }, async () => {
    const response = await worker.fetch(request('/?url=https%3A%2F%2Fvideo.twimg.com%2Fclip.mp4', { headers: { range: 'bytes=10-13' } }));
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('content-range'), 'bytes 10-13/100');
    assert.equal(calls.length, 2);
    assert.equal(calls[1].options.headers.get('range'), 'bytes=10-13');
  });
});

test('stops redirect loops after a bounded number of hops', async () => {
  let calls = 0;
  await withFetch(async () => {
    calls += 1;
    return new Response(null, { status: 302, headers: { location: '/again.mp4' } });
  }, async () => {
    const response = await worker.fetch(request('/?url=https%3A%2F%2Fvideo.twimg.com%2Fclip.mp4'));
    assert.equal(response.status, 502);
  });
  assert.ok(calls <= 4);
});

const mediaList = (mediaId, variants) => ({
  video_info: {
    variants: variants.map(({ path, bitrate }) => ({
      content_type: 'video/mp4',
      url: `https://video.twimg.com/ext_tw_video/${mediaId}/pu/vid/${path}.mp4`,
      bitrate
    }))
  }
});

test('HQ resolver selects the list matching the requested media ID, not the first post media', async () => {
  const payload = {
    mediaDetails: [mediaList('111111', [{ path: '320x180/first-low', bitrate: 100 }])],
    quoted_tweet: {
      mediaDetails: [mediaList('222222', [
        { path: '640x360/target-low', bitrate: 300 },
        { path: '1280x720/target-high', bitrate: 900 }
      ])]
    }
  };

  await withFetch(async () => new Response(JSON.stringify(payload), { status: 200 }), async () => {
    const response = await worker.fetch(request('/?hq=123456789012345&m=222222'));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.match(result.url, /ext_tw_video\/222222\/.*1280x720\/target-high\.mp4$/);
  });
});

test('HQ resolver returns not found when a requested media ID does not match any list', async () => {
  const payload = {
    mediaDetails: [mediaList('111111', [{ path: '320x180/first', bitrate: 100 }])],
    quoted_tweet: {
      mediaDetails: [mediaList('222222', [{ path: '1280x720/quoted', bitrate: 900 }])]
    }
  };

  await withFetch(async () => new Response(JSON.stringify(payload), { status: 200 }), async () => {
    const response = await worker.fetch(request('/?hq=123456789012345&m=999999'));
    assert.equal(response.status, 404);
  });
});

test('HQ resolver matches the complete media ID path segment, not a numeric substring', async () => {
  const payload = {
    mediaDetails: [
      mediaList('2111111', [{ path: '1280x720/wrong-prefix-match', bitrate: 900 }]),
      mediaList('111111', [{ path: '640x360/exact-match', bitrate: 300 }])
    ]
  };

  await withFetch(async () => new Response(JSON.stringify(payload), { status: 200 }), async () => {
    const response = await worker.fetch(request('/?hq=123456789012345&m=111111'));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.match(result.url, /ext_tw_video\/111111\/.*exact-match\.mp4$/);
  });
});

test('HQ resolver refuses an ambiguous multi-media post when no media ID is provided', async () => {
  const payload = {
    mediaDetails: [mediaList('111111', [{ path: '320x180/first', bitrate: 100 }])],
    quoted_tweet: {
      mediaDetails: [mediaList('222222', [{ path: '1280x720/quoted', bitrate: 900 }])]
    }
  };

  await withFetch(async () => new Response(JSON.stringify(payload), { status: 200 }), async () => {
    const response = await worker.fetch(request('/?hq=123456789012345'));
    assert.equal(response.status, 404);
  });
});

test('HQ resolver prefers the greatest pixel resolution before bitrate', async () => {
  const payload = {
    mediaDetails: [mediaList('333333', [
      { path: '640x360/low', bitrate: 1200000 },
      { path: '1920x1080/high', bitrate: 400000 }
    ])]
  };
  await withFetch(async () => new Response(JSON.stringify(payload), { status: 200 }), async () => {
    const response = await worker.fetch(request('/?hq=123456789012345&m=333333'));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.match(result.url, /1920x1080\/high\.mp4$/);
    assert.equal(result.width, 1920);
    assert.equal(result.height, 1080);
    assert.equal(result.bitrate, 400000);
    assert.deepEqual(result.variants.map(item => [item.width, item.height]), [[1920, 1080], [640, 360]]);
  });
});
