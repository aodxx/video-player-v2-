# Changelog

## [Unreleased]

### Added
- Added the @p_ethp22rincc account filter and 204 new unique MP4 URLs, including 134 repost appearances and 70 original-post appearances, with verified post links, thumbnails, dates, durations, views, and post text.
- Added 253 unique @LuangKhoNom videos (194 reposted entries and 59 original posts) from the public X timeline, with verified post links, MP4s, thumbnails, dates, durations, views, and post text.
- Added the @CyndiFerguson61 and @augustolozano01 source filters with 223 new unique video URLs, including 97 repost entries, and local profile artwork.
- Added source filters for @kimujilrsu, @naraknaka69, and @PFun6969 with 256 new unique MP4 URLs, including reposted videos.
- Added source filters for @bbmty030396, @zswke088, and @Juli_Yvonne with 220 new unique video URLs and local profile artwork.
- Added the @ThaiOnlySejz source filter and 77 new unique MP4 URLs with verified X post links, thumbnails, timestamps, durations, view counts, and post text; reposts are included.
- Added the @Saemleem, @phisanu69Libero, and @akinolasekinat3 source filters and 366 new unique MP4 URLs with verified X post links, thumbnails, timestamps, durations, view counts, and post text; reposts are included.

### Fixed
- Prevented the HQ resolver and player cache from selecting or reusing a different clip when a post contains multiple videos or the requested media ID does not match.

### Notes
- The approved Apify profile-timeline attempts returned the same 212 unique posts (141 reposts and 71 original posts) dated 2026-06-21 through 2026-12-20. Both runs ended partial because Xquik reported one busy target; source exhaustion was not confirmed. The dataset had 216 video rows; one VIDEO_URL repeated within the batch and 11 unique URLs already existed in the catalogue, leaving 204 new unique URLs (134 repost appearances and 70 original-post appearances). The two runs charged 212 results each at $0.00015, for an estimated $0.06360 total under the approved $0.15 cap.
- The approved Apify profile-timeline scrape returned 269 video results for 2026-12-03 through 2026-12-20 and reported source exhaustion. Sixteen VIDEO_URLs already existed in the catalogue and were excluded, leaving 253 new unique URLs. The scrape returned 194 reposts and 59 original posts and cost $0.04035 under the approved $0.15 cap.
- The approved 60-day Apify timeline dataset contained 287 posts (89 for @CyndiFerguson61 and 198 for @augustolozano01); 224 new candidate appearances remained after comparison with the existing catalogue. One MP4 URL appeared twice as an Augusto repost, leaving 223 unique URLs: 84 for Cyndi (51 original, 33 reposts) and 139 for Augusto (75 original, 64 reposts). Added records span 2026-10-13 through 2026-12-11 UTC. Both 400×400 profile photos were saved as local JPEG assets. The scrape was run under the approved USD 1.00 cap; the exact charge is not available in this task record.
- The approved Apify timeline datasets contained 258 posts (5 for @kimujilrsu, 243 for @naraknaka69, and 10 for @PFun6969), yielding 268 MP4 media candidates. After the 30-day window and deduplication against the catalogue and within this batch, 256 unique URLs were added (241 @naraknaka69, 5 @kimujilrsu, and 10 @PFun6969; 73 are repost appearances). The returned posts span 2026-11-12 through 2026-12-11 18:55 UTC. Original profile image URLs were returned for all three accounts, but local image assets have not yet been added.
- The approved Apify fetch added 91 videos for @bbmty030396, 52 for @zswke088, and 77 for @Juli_Yvonne after excluding 32 duplicate video URLs already in the catalogue. The three 400×400 profile photos are stored as local JPEG assets. Estimated total Apify spend was $0.04860.
- The approved Apify run reported 637 billable results and 609 video-post dataset entries (536 reposts and 73 original posts). The dataset contained 505 unique MP4 URLs; 428 already existed and 104 repeated media appearances were deduplicated, leaving 77 new URLs (66 repost entries and 11 original posts). The run cost was $0.09555 at $0.00015 per billable result. Returned posts covered 2026-10-20 19:14 UTC through 2026-11-27 17:00 UTC.
- The approved replacement scrape returned 840 timeline posts (188 @Saemleem, 202 @phisanu69Libero, and 450 @akinolasekinat3; 516 posts were reposts). There were 549 unique post-level MP4 candidates after nested-media deduplication; 99 URLs already existed and 83 more repeated across posts, leaving 367 new URLs (315 from reposts and 52 from original posts). One MP4 and all alternate MP4 renditions returned HTTP 403, so that unavailable URL was excluded and 366 rows remain (314 repost entries and 52 original posts). The replacement run cost $0.126. Including the earlier 784-result run whose dataset became unavailable ($0.1176), total estimated spend for this task is $0.2436 at $0.00015 per result, below the $0.45 cap.

## [2.15.0] - 2026-11-27

### Added
- Added the @Cudphakyes source filter and 271 new unique MP4 URLs with verified post links, thumbnails, timestamps, durations, view counts, and post text; reposts are included.
- Of the 271 added clips, 128 are from reposted timeline entries and 143 from original posts.
- Added the account's profile artwork.

### Notes
- The approved XQuik scrape returned 1,520 timeline entries (1,183 reposts and 336 original posts, plus one profile record). All 1,519 video posts had valid MP4 and thumbnail metadata. 954 URLs already existed in the catalogue, 291 duplicates occurred within the scrape, and 3 additional URLs overlapped open PR #43; 271 unique URLs were added.

## [2.14.0] - 2026-11-25

### Added
- Added the @MdSarfa54717106 source filter and 37 new unique video URLs with verified post links, MP4 renditions, thumbnails, dates, durations, and view counts.

### Notes
- The approved scrape returned 662 timeline posts (80 original posts and 582 reposts) from the requested account. The result contained 664 media entries; repeated media URLs and 522 URLs already present in the catalogue were excluded. 37 new unique URLs were added. Profile artwork and post caption text were not imported.

## [2.13.0] - 2026-11-23

### Added
- Added the @Gamemint4210 source filter and 512 unique video URLs with post links and available catalogue metadata; post text was not collected.

### Changed
- Browser Back and Forward navigate between the account list, selected account, and active player; removed the player × and the “เลือกบัญชี” back button. Escape remains available to close the player.

### Notes
- The scrape returned 710 video media objects; 171 URLs were already catalogued and 27 duplicates occurred within the batch, leaving 512 new URLs. No profile artwork was imported.

## [2.12.1] - 2026-11-18

### Changed
- Simplified the video player overlay by removing duplicate clip-navigation buttons and moving quality, autoplay, fullscreen, and clip details into a collapsible “เพิ่มเติม” panel while keeping existing actions available.

## [2.12.0] - 2026-11-17

### Added
- Added the @lxrvip1 source filter and 36 new unique video streams with verified post links and available metadata.

### Notes
- The public X Media results contained 46 video posts; 10 exact video URLs were already present and were not duplicated. Post text was not collected.

## [2.11.0] - 2026-11-17

### Added
- Added nine neutral cinematic artworks to the account cards, with optimized local WebP assets.

## [2.10.0] - 2026-11-17

### Added
- Added an account-first landing page with blank artwork cards, account video counts, and per-account favorites; existing favorites migrate into account buckets on first load.

### Fixed
- Kept video cards at their content height so thumbnails are no longer clipped in the account view.

## [2.9.1] - 2026-11-17

### Fixed
- Added the supplied thumbnail URLs to six existing duplicate-video records so their cards display covers without duplicating clips.

## [2.9.0] - 2026-11-16

### Added
- Added the @Ginan459 source filter and 849 unique video clips from the supplied CSV, including provided thumbnail URLs.

### Notes
- The CSV contains 855 account-owned rows; 6 media IDs were already represented in the catalogue and were not duplicated (4 exact URL matches and 2 alternate renditions). The CSV provides `mp4_url` but no separate high-resolution URL field, so the supplied video URLs were imported as-is; resolution varies by row.


## [2.8.0] - 2026-11-15

### Added
- Added the @thanhDO53161694 source filter and 245 new high-resolution MP4 URLs from the supplied CSV, including original posts and reposts.

### Notes
- The CSV contains 605 rows (136 original posts, 469 reposts); 360 items were already represented by a low- or high-resolution URL and were not duplicated. Captions containing gambling promotions and affiliate links were omitted. High-resolution streams may use more bandwidth and buffer on slower connections.


## [2.7.0] - 2026-11-15

### Added
- Added the @DeepakC92550200 source filter and 539 new high-resolution MP4 URLs from the supplied CSV, including both original posts and reposts.

### Notes
- The CSV contains 912 rows (192 original posts, 720 reposts); 373 items were already represented in the catalogue and were not duplicated (372 low URLs plus one high URL). Post captions were omitted because they contain gambling promotions and affiliate links. High-resolution URLs may use more bandwidth and buffer on slower connections.


## [2.5.0] - 2026-11-14

### Added
- Added the @NNNKII88 source filter and 11 account-owned clips from the supplied CSV, with post links and supplied date, duration, and view metadata.
- Added source-specific badge styling and parser support for `NK` records.

### Notes
- Post caption text was omitted because it contains gambling promotions and affiliate links; source post links are retained.


## [2.4.0] - 2026-11-14

### Added
- Added the @lietongheng source filter and imported 6 account-owned clips from the supplied package using its high-resolution video URLs and provided metadata.
- Added source-specific badge styling and parser support for `LT` records.

### Notes
- Imported only the package's 6 entries in `lietongheng_own_clips.csv`; excluded 503 reposted clips identified by the package as third-party works for private viewing only.

## [2.3.0] - 2026-11-14

### Added
- Added the @Subhash72782123 source filter and imported 654 unique video URLs from the user-provided CSV.
- Added source-specific card badge styling and parser support for `SU` records.

### Notes
- Excluded 224 CSV rows whose low-resolution media URLs already existed in the catalogue; distinct clips from the same post were retained.

## [2.2.1] - 2026-11-14

### Fixed
- Playlist now includes every item in the current result instead of stopping after the first 200.
- Added a dedicated Playlist search that matches source, date, text, post link, views, duration, or item number while retaining the original playback index.
- Kept the search control visible while the full playlist scrolls, including in the mobile drawer.

## [2.2.0] - 2026-11-14

### Added
- Added 158 unique videos from @CxllmeB64 (Rabbit Rayong), including the PDF's timestamps, durations, view counts, post links, and low-resolution MP4 URLs.
- Added @CxllmeB64 as a source filter and gave its cards a distinct badge style.

### Changed
- Catalogue duplicate validation now checks media URLs, so multiple distinct clips linked from one post are allowed.

## [2.1.0] - 2026-11-13

### Added
- Catalogue is loaded from `data/videos.txt` and validated through a repeatable script.
- Load-more pagination makes results beyond the first 300 cards accessible.
- Mobile users can open the playlist from the header.
- Node.js tests cover data parsing/filtering and Worker redirect/Range behavior.
- GitHub Actions checks syntax, tests, and catalogue validity.

### Security
- Video proxy follows redirects manually and rejects redirect targets outside `video.twimg.com`.
- Redirect count is bounded and upstream failures return a gateway error.

### Changed
- Catalogue records are normalized to a stable JavaScript schema.
- Playback controls use event listeners compatible with ES modules.

### Operational notes
- Worker deployment and production static-site publication must be verified against the actual Cloudflare and hosting account configuration.
- Configure Cloudflare rate limiting for the public Worker before broad exposure.
