# Medito user journeys

## 1. Launch and orient

**Entry:** App launch  
**Completion:** Home is visible and usable.

1. Launch app.
2. Baseline session dismissed the one-time Welcome overlay.
3. Home rendered a consistency card, Welcome card, quick links, Featured, quote, and Shop.
4. Choose a bottom tab or a Home quick-link/card.

**Evidence:** `screenshots/initial.png`, `screenshots/home.png`, `screenshots/phase-2-2026-11-17/home/home-top-before-feature.png`

**Unknowns:** First-run overlay timing, onboarding, account state, and network/loading transitions.

## 2. Complete a Daily meditation

**Entry:** Home -> Your Daily  
**Completion:** Daily completion updates progress and can be viewed in History.

1. Open Your Daily.
2. Choose one of Will, Sarah, Steven.
3. Choose 3, 5, 10, or 20 minutes.
4. Start the player.
5. Play/pause/seek/skip/configure speed/repeat/background sound as needed.
6. Complete the 3-minute session.
7. View the completion state and one-day streak.
8. Inspect Consistency/History; the exploration entry appeared at 11:08 AM.

**Evidence:** `screenshots/phase-2-2026-11-17/player/daily-config-ready.png`, `screenshots/phase-2-2026-11-17/player/daily-session-complete.png`, `screenshots/phase-2-2026-11-17/cards/stats-history-after.png`

**Unknowns:** Abandoned sessions, completion for 5/10/20 minutes, streak rules, account sync.

## 3. Pause and resume/close Welcome audio

**Entry:** Home Welcome card  
**Completion:** Player paused/closed and Home restored.

1. Tap Start here: Getting started - Welcome.
2. Player starts automatically.
3. Pause at/after 14 seconds.
4. Close player.
5. Home restored with Welcome progress still 0 of 4.

**Evidence:** `screenshots/phase-2-2026-11-17/cards/home-welcome-after.png`, `screenshots/phase-2-2026-11-17/cards/home-welcome-paused.png`, `screenshots/phase-2-2026-11-17/cards/home-welcome-close-after.png`

**Unknowns:** Completing all Welcome sessions and the exact 48-second/1-minute copy relationship.

## 4. Search for sleep content

**Entry:** Search bottom tab  
**Completion:** Sleep pack or track result opens.

1. Open Search; observe the initial prompt.
2. Enter `sleep`.
3. View 2 pack results and 35 track results.
4. Open the Sleep pack.
5. Choose Meditation, Stories, Music, or Nature.

**Evidence:** `screenshots/search-sleep-results.png`, `screenshots/search-sleep-pack.png`

**Unknowns:** No-result/error/loading states and track-detail behavior.

## 5. Explore Sleep content

**Entry:** Home -> Sleep  
**Completion:** Representative track/detail/player is reached.

1. Open Sleep pack.
2. Choose Meditation for sleep, Sleep stories, Meditative music, or Nature sounds.
3. Scroll/list and open a representative item.
4. Optionally configure nature duration or open the player.

**Evidence:** `screenshots/phase-2-2026-11-17/cards/sleep-after.png`, `screenshots/phase-2-2026-11-17/cards/sleep-story-detail.png`, `screenshots/phase-2-2026-11-17/cards/mindtune-deep-calm-after.png`, `screenshots/phase-2-2026-11-17/cards/spring-field-length-options.png`

**Unknowns:** Completion, download and offline behavior.

## 6. Explore Featured partner content

**Entry:** Home Featured carousel  
**Completion:** Collection/detail/player route reached.

1. Swipe Featured.
2. Open Palouse, Friends, Teachers, Techniques, or Mindfulness Man.
3. Open a nested collection/session.
4. Inspect detail and optionally play.

**Evidence:** `screenshots/phase-2-2026-11-17/home/featured-carousel-start.png`, `screenshots/phase-2-2026-11-17/cards/featured-palouse-after.png`, `screenshots/phase-2-2026-11-17/cards/techniques-mantra-after.png`

**Unknowns:** Complete carousel and all nested routes.

## 7. Browse and inspect Shop

**Entry:** Home -> Shop to Support  
**Completion:** Product detail inspected; no purchase completed.

1. Swipe the Shop carousel.
2. Open a product or tap See all.
3. On catalog, choose All/Daily Sun/Stickers/Women's T-Shirts.
4. Open Sun Print, Mug, or Cat Print.
5. Swipe gallery and inspect variant/specification/returns content.
6. Return without selecting a variant or opening bag.

**Evidence:** `screenshots/phase-2-2026-11-17/home/shop-see-all-after.png`, `screenshots/phase-2-2026-11-17/cards/shop-sun-print-after.png`, `screenshots/phase-2-2026-11-17/cards/shop-mug-after.png`, `screenshots/phase-2-2026-11-17/cards/shop-cat-print-after.png`

**Unknowns:** Add-to-bag, bag, checkout and purchase.

## 8. Share a quote

**Entry:** Home quote Share  
**Completion:** Sheet closed; no share destination used.

1. Tap Quote Share.
2. Inspect/customize among six backgrounds.
3. Optionally activate Share or Go Back.

**Evidence:** `screenshots/phase-2-2026-11-17/home/quote-share-sheet.png`, `screenshots/phase-2-2026-11-17/home/quote-share-closed.png`

**Unknowns:** Export/share behavior.

## 9. Configure Timer or Stopwatch

**Entry:** Home -> Timer  
**Completion:** Configuration reached; Start deliberately not activated.

1. Open Timer.
2. Choose duration or preset.
3. Configure Session bells.
4. Switch to Stopwatch, or remain in Timer.

**Evidence:** `screenshots/timer.png`, `screenshots/stopwatch.png`

**Unknowns:** Start, running, pause, completion and elapsed-state saving.

## 10. Inspect empty/saved states

**Entry:** Home -> Downloads or Favorites  
**Completion:** Explicit empty state confirmed.

- Downloads shows "haven't downloaded anything yet."
- Favorites shows no favorites across All/Tracks/Packs.

**Evidence:** `screenshots/downloads.png`, `screenshots/favorites.png`

