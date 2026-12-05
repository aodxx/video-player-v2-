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
