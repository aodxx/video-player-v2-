export function getHQCacheKey(video) {
  const postId = (video.postUrl.match(/status\/(\d+)/) || [])[1] || video.postUrl;
  const mediaId = (video.videoUrl.match(/(?:amplify_video|ext_tw_video)\/(\d+)\//) || [])[1];
  return JSON.stringify([postId, mediaId || video.videoUrl]);
}

export function isHQMediaMatch(originalUrl, resolvedUrl) {
  const originalId = (originalUrl.match(/(?:amplify_video|ext_tw_video)\/(\d+)\//) || [])[1];
  const resolvedId = (resolvedUrl.match(/(?:amplify_video|ext_tw_video)\/(\d+)\//) || [])[1];
  return Boolean(originalId && resolvedId && originalId === resolvedId);
}

export function selectHighestResolutionVariant(result, originalUrl) {
  const variants = Array.isArray(result?.variants) && result.variants.length
    ? result.variants
    : result?.url ? [result] : [];
  const candidates = variants
    .filter(variant => typeof variant?.url === 'string' && isHQMediaMatch(originalUrl, variant.url))
    .map(variant => {
      const match = /\/(\d+)x(\d+)\//.exec(variant.url);
      return {
        ...variant,
        width: Number(variant.width) || (match ? Number(match[1]) : 0),
        height: Number(variant.height) || (match ? Number(match[2]) : 0),
        bitrate: Number(variant.bitrate) || 0
      };
    })
    .sort((a, b) => (b.width * b.height - a.width * a.height) || (b.bitrate - a.bitrate));
  return candidates[0] || null;
}

export function applyHQWhenReady(promise, isCurrent, onReady) {
  return Promise.resolve(promise).then(result => {
    if (!isCurrent()) return false;
    onReady(result);
    return true;
  }, () => false);
}
