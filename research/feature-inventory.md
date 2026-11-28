# Medito consolidated feature inventory

## 1. Bottom navigation

- **Feature name:** Primary tab navigation
- **Description:** Switch among Home, Explore, Search, and Settings.
- **Entry point:** App launch and persistent bottom navigation.
- **Screens involved:** Home, Explore, Search, Settings.
- **Available interactions:** Tap tab; scroll tab content.
- **Expected behavior:** Open the selected primary area and preserve the app session.
- **Screenshot references:** `screenshots/home.png`, `screenshots/explore.png`, `screenshots/search.png`, `screenshots/settings.png`.
- **Dependencies:** Bottom-navigation host.
- **Unknowns:** Tab state restoration and authenticated behavior.

## 2. Home dashboard

- **Feature name:** Home dashboard
- **Description:** Vertically scrolling dashboard containing progress, Welcome audio, quick links, Featured, quote, and Shop.
- **Entry point:** App launch or Home tab.
- **Screens involved:** Home and linked subpages.
- **Available interactions:** Vertical scroll, horizontal carousel scroll, tap cards/quick links.
- **Expected behavior:** Navigate to discovered content while the primary bottom navigation remains available.
- **Screenshot references:** `screenshots/home.png`, `screenshots/phase-2-2026-11-17/home/home-top-before-feature.png`.
- **Dependencies:** Content collections and player.
- **Unknowns:** Personalized/dynamic content and refresh/loading behavior.

## 3. Consistency and meditation history

- **Feature name:** Consistency tracking
- **Description:** Shows meditation consistency and history entries.
- **Entry point:** Home consistency card; post-completion flow.
- **Screens involved:** Consistency, History.
- **Available interactions:** Open consistency/history; scroll history.
- **Expected behavior:** Completed Daily meditation updates progress and creates a history entry.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/cards/consistency-after.png`, `screenshots/phase-2-2026-11-17/cards/stats-history-after.png`.
- **Dependencies:** Daily player completion and local/app history.
- **Unknowns:** Sync, edit/delete semantics, account restoration.

## 4. Welcome audio

- **Feature name:** Welcome session card
- **Description:** Short Getting Started audio entry on Home.
- **Entry point:** Home Welcome card.
- **Screens involved:** Home, full-screen audio player.
- **Available interactions:** Tap; pause/play; close.
- **Expected behavior:** Starts audio immediately; closing returns to Home.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/cards/home-welcome-after.png`, `screenshots/phase-2-2026-11-17/cards/home-welcome-paused.png`.
- **Dependencies:** Audio player and media session.
- **Unknowns:** Four-session progression and why card copy says 1 minute while player reports 48 seconds.

## 5. Your Daily

- **Feature name:** Your Daily configuration
- **Description:** Select voice and duration, then start daily meditation.
- **Entry point:** Home -> Your Daily.
- **Screens involved:** Daily configuration, player, completion, consistency, History.
- **Available interactions:** Choose Will/Sarah/Steven; choose 3/5/10/20 minutes; start.
- **Expected behavior:** Start configured playback; completion updates progress/streak/history.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/player/daily-config-ready.png`, `screenshots/phase-2-2026-11-17/player/daily-session-complete.png`.
- **Dependencies:** Voice assets, player, progress storage.
- **Unknowns:** Uncompleted session behavior, sync and repeat completion rules.

## 6. Audio player

- **Feature name:** Common audio player
- **Description:** Full-screen meditation/session playback with playback controls and sheets.
- **Entry point:** Play from Welcome, Daily, pack, collection, or session.
- **Screens involved:** Player, speed, repeat, background sound, completion.
- **Available interactions:** Play/pause, seek, +/-15 seconds, speed, repeat, background sound, download, report, close.
- **Expected behavior:** Audio continues; background playback persists after app minimization.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/player/player-paused.png`, `screenshots/phase-2-2026-11-17/player/background-playback-return.png`.
- **Dependencies:** Media session, audio assets, background-sound assets.
- **Unknowns:** Lock-screen behavior, download implementation, report issue behavior, sleep timer/next track.

## 7. Sleep content

- **Feature name:** Sleep pack
- **Description:** Sleep meditations, stories, music, and nature sounds.
- **Entry point:** Home -> Sleep or Search -> Sleep.
- **Screens involved:** Sleep pack, four section screens, track/detail/player screens.
- **Available interactions:** Scroll sections; open collection/track; choose nature duration; play.
- **Expected behavior:** Present populated lists and route into representative detail/player screens.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/cards/sleep-after.png`, `screenshots/phase-2-2026-11-17/cards/sleep-meditation-after.png`, `screenshots/phase-2-2026-11-17/cards/sleep-stories-after.png`, `screenshots/phase-2-2026-11-17/cards/sleep-music-after.png`, `screenshots/phase-2-2026-11-17/cards/sleep-nature-after.png`.
- **Dependencies:** Pack catalog and media player.
- **Unknowns:** Complete lists, offline availability, subscription restrictions, progress semantics.

## 8. Featured collections

- **Feature name:** Featured content
- **Description:** Curated partner and thematic collection entry points.
- **Entry point:** Home horizontal Featured carousel.
- **Screens involved:** Palouse, Friends, Teachers, Techniques, Mantra, Mindfulness Man, session details.
- **Available interactions:** Horizontal scroll, open cards/entries, scroll lists, open detail.
- **Expected behavior:** Route from promotional cards to collection/detail surfaces.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/home/featured-carousel-start.png`, collection files under `screenshots/phase-2-2026-11-17/cards/`.
- **Dependencies:** Catalog data and player.
- **Unknowns:** Full carousel/list inventory and untested collection actions.

## 9. Explore catalog

- **Feature name:** Explore catalog
- **Description:** Two-column discovery grid for themed packs and collections.
- **Entry point:** Explore bottom tab.
- **Screens involved:** Explore and target collection screens.
- **Available interactions:** Scroll and tap catalog cards.
- **Expected behavior:** Open the selected catalog destination.
- **Screenshot references:** `screenshots/explore-top.png`, `screenshots/explore-bottom.png`.
- **Dependencies:** Discovery/catalog service.
- **Unknowns:** Destinations of most cards and catalog exhaustion/loading.

## 10. Search

- **Feature name:** Pack and track search
- **Description:** Search meditation packs and tracks.
- **Entry point:** Search bottom tab.
- **Screens involved:** Search, Packs/Tracks results, Sleep pack.
- **Available interactions:** Enter/clear query, switch groups, open pack/result.
- **Expected behavior:** Query text produces Packs and Tracks results.
- **Screenshot references:** `screenshots/search.png`, `screenshots/search-sleep-results.png`.
- **Dependencies:** Search index and catalog.
- **Unknowns:** No-result, error/loading states; all track destinations.

## 11. Downloads

- **Feature name:** Offline downloads
- **Description:** Lists downloaded/offline content.
- **Entry point:** Home -> Downloads.
- **Screens involved:** Downloads.
- **Available interactions:** Back; no item actions in observed empty state.
- **Expected behavior:** Explain offline use and show downloaded items when present.
- **Screenshot references:** `screenshots/downloads.png`.
- **Dependencies:** Download manager and offline storage.
- **Unknowns:** Download initiation after player item, download management/error states.

## 12. Favorites

- **Feature name:** Favorites
- **Description:** Filter and view saved tracks and packs.
- **Entry point:** Home -> Favorites.
- **Screens involved:** Favorites.
- **Available interactions:** All/Tracks/Packs filters; Back.
- **Expected behavior:** Show saved items by category.
- **Screenshot references:** `screenshots/favorites.png`.
- **Dependencies:** Favorite state/local or account storage.
- **Unknowns:** Add/remove behavior and account sync.

## 13. Course

- **Feature name:** Medito course
- **Description:** Structured course overview with four sections.
- **Entry point:** Home -> Course.
- **Screens involved:** Course overview and nested sections/sessions.
- **Available interactions:** Back, Share, Favorite, open section rows.
- **Expected behavior:** Route to course sections.
- **Screenshot references:** `screenshots/course.png`.
- **Dependencies:** Pack/catalog and player.
- **Unknowns:** Section/session behavior and Share/Favorite implementation.

## 14. Challenges

- **Feature name:** Meditation challenges
- **Description:** Challenge pack overview and daily session details.
- **Entry point:** Home -> Challenges.
- **Screens involved:** Challenges overview, 30-Day mindfulness detail, player.
- **Available interactions:** Open challenge, start, open session, Back, Share, Favorite, More.
- **Expected behavior:** Provide a daily challenge journey and track completion.
- **Screenshot references:** `screenshots/challenges-overview.png`, `screenshots/challenge-detail.png`.
- **Dependencies:** Pack catalog, player, progress.
- **Unknowns:** Start/completion semantics and other challenge details.

## 15. Emergency collection

- **Feature name:** Emergency meditations
- **Description:** Emotional-support collection for anger, fear, and grief.
- **Entry point:** Home -> Emergency.
- **Screens involved:** Emergency collection and session/player.
- **Available interactions:** Start, open sessions, Back, Share, Favorite, More.
- **Expected behavior:** Route to a session suited to an emotional category.
- **Screenshot references:** `screenshots/emergency.png`.
- **Dependencies:** Collection catalog and player.
- **Unknowns:** Playback/completion behavior and clinical scope disclaimers.

## 16. Timer

- **Feature name:** Timer
- **Description:** Preset or custom timed meditation, with session bells.
- **Entry point:** Home -> Timer.
- **Screens involved:** Timer configuration, Stopwatch tab.
- **Available interactions:** Set duration, select preset, configure bells, Start, switch tabs.
- **Expected behavior:** Start a timed or open-ended session and save elapsed completion.
- **Screenshot references:** `screenshots/timer.png`, `screenshots/stopwatch.png`.
- **Dependencies:** Timer engine and optional bells.
- **Unknowns:** Running, pause, completion, and background behavior.

## 17. Settings

- **Feature name:** App settings
- **Description:** Reminders, account, support, customisation, health integration, help and legal.
- **Entry point:** Settings bottom tab.
- **Screens involved:** Settings and linked subpages/external destinations.
- **Available interactions:** Visible rows appear navigable; no subpage was activated.
- **Expected behavior:** Configure app and access account/community/help destinations.
- **Screenshot references:** `screenshots/settings.png`, `screenshots/settings-scroll-1.png`, `screenshots/settings-scroll-2.png`.
- **Dependencies:** Account, notifications, theme/storage, Health Connect, external apps.
- **Unknowns:** Authentication, permission prompts, persistence, and external destinations.

## 18. Quote sharing

- **Feature name:** Quote share
- **Description:** Customize a quote image background before sharing.
- **Entry point:** Home quote -> Share.
- **Screens involved:** Quote sheet.
- **Available interactions:** Choose Midnight/Indigo/Ocean/Forest/Sunset/Rose, Share, Go Back.
- **Expected behavior:** Produce/share a customized image.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/home/quote-share-sheet.png`.
- **Dependencies:** Image renderer and Android share target.
- **Unknowns:** Share destinations and image export behavior.

## 19. Shop

- **Feature name:** Shop to Support
- **Description:** Home merchandise carousel and in-app catalog/product details.
- **Entry point:** Home Shop card or See all.
- **Screens involved:** Carousel, catalog, Sun Print, Mug, Cat Print.
- **Available interactions:** Swipe, open product, gallery swipe, choose variants, View bag.
- **Expected behavior:** Display product variants/specifications and allow bag/purchase entry.
- **Screenshot references:** `screenshots/phase-2-2026-11-17/home/shop-see-all-after.png`, `screenshots/phase-2-2026-11-17/cards/shop-sun-print-after.png`.
- **Dependencies:** Catalog, variant data, bag/checkout service.
- **Unknowns:** Add-to-bag, bag/checkout, shipping, taxes, purchase, external links.

