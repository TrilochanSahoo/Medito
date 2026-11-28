# MVP Validation Quickstart

This is a validation guide, not an implementation recipe. Use the existing POC source, [data model](./data-model.md), and [internal contracts](./contracts/repository-contracts.md). Do not implement from Expo Go background results.

## Prerequisites

- Node.js/npm and the installed Expo SDK 58 project dependencies.
- Android emulator/device with Android Studio tooling for local native builds.
- iOS physical device and an app-specific iOS build; local iOS compilation requires macOS/Xcode, or use the approved EAS build workflow.
- Individually licensed, bundled test audio for sleep music, sleep meditation, rain, ocean, forest, wind, and white noise.
- A disposable copy of the pre-migration POC SQLite database and legacy AsyncStorage preference fixture.

## Dependency and Native-Build Gate

1. Run `npx expo install --check`. Expected: no SDK/package version mismatches.
2. Inspect `npx expo config --type public` and generated native config. Playback background mode must be enabled; recording/microphone permission must be disabled; Android media playback service/permissions must remain.
3. Use Expo Go only for foreground playback/search/storage smoke tests.
4. For background behavior, add the development-only Expo dev client if not already present with `npx expo install expo-dev-client`, then create/install an app-specific build. Use `npx expo run:android --device` locally or the approved EAS development build. Build iOS locally on macOS/Xcode or through EAS.
5. Start Metro for the installed development client with `npx expo start --dev-client`.

Expected: the tested binary contains the app's config-plugin changes. An Expo Go pass does not satisfy native background acceptance.

## Automated Checks

```powershell
npm run typecheck
npm test -- --runInBand
npm run lint
```

Add focused tests using existing Jest setup for migration, repositories, player/timer logic, streak/date behavior, and breathing phases. Use a controllable clock for deterministic elapsed-time tests. Native lifecycle acceptance remains a device test.

## Scenario 1: Legacy Data Migration and Profiles

1. Seed the current unversioned schema with a favorite, saved position, completed history event, and course-progress row. Seed the legacy AsyncStorage preferences key with a theme/audio setting and onboarding completion.
2. Launch after the schema migration is added. Choose Continue as Guest.
3. Verify all rows are available under `guest`, local preferences are imported, and onboarding state remains intact.
4. Restart and confirm migration/import do not duplicate or lose rows.
5. Create two local profiles, change a preference and favorite in each, then switch between them and guest.
6. Log out and confirm the selector appears, records remain, and the next session must be explicitly selected.
7. Force a migration failure in a test fixture; verify the transaction rolls back and retry preserves the legacy database.

Expected: no profile sees another owner's preferences/favorites/history; no credentials are requested or stored; legacy content stays guest-owned.

## Scenario 2: Discover and Recently Played

1. Search by title, description, narrator, and category; verify initial/no-results/loading/error states.
2. Combine category and duration filters; check exact 10- and 20-minute boundaries and clear one/all filters.
3. Start items in an order that includes a repeated item and a Sleep item.
4. Verify recently played shows at most ten distinct items, newest explicit start first, scoped to the current owner.

Expected: local results are correct without network access; status updates do not reorder the recent list.

## Scenario 3: Shared Audio and Sleep

1. On a development build, start meditation audio, pause, seek, resume, close the player route, and verify service-owned playback is not tied to screen unmount.
2. Start a Sleep item and verify title, metadata, play/pause, seek, supported volume, loop behavior, and lock-screen/media controls.
3. Lock/background the Android and iOS devices. Confirm audio and timer continue for at least 15 minutes; on Android, verify the media foreground service and lock-screen control activation.
4. Trigger a phone call/other audio interruption and headphone disconnect. Confirm status/timer follow the interruption policy without duplicate playback.
5. Exercise 15/30/45/60-minute timer presets and custom lower/upper boundaries; verify pause freezes remaining time, resume restarts it, and cancel leaves playback running.
6. Measure expiry/fade: active audio fades linearly to zero over 30 seconds and stops; paused playback stops immediately. Confirm timer never creates a meditation completion.
7. Terminate/relaunch the app. Confirm no audio autoplay and present only a paused/expired, resumable snapshot.

Expected: one native player exists at a time; background behavior and timer results meet spec on both supported platforms. If the fade/timer misses criteria under background suspension, stop and escalate before release.

## Scenario 4: Favorites and Progress

1. Favorite a meditation, Sleep track, and collection. Reopen Favorites after restart and test All/Tracks/Packs, open, remove, and unavailable-item recovery.
2. Complete a meditation, complete it again in a separate playback, resume then stop an incomplete playback, and stop a Sleep item by timer.
3. Verify only complete meditation practice creates history/credits; repeated completions count separately; incomplete/timer-stopped playback remains resumable without completion credit.
4. Verify daily/lifetime totals and streak across today/yesterday/no-completion dates, multiple completions on one date, and local-date boundaries.
5. Switch profile/guest and confirm records remain isolated.

Expected: unique playback IDs prevent duplicate history; streak counts distinct consecutive device-local dates; Sleep music/ambient playback and breathing do not affect meditation totals.

## Scenario 5: Breathing

1. Run each included pattern and verify phase labels, phase durations, circle direction, and accessible text cues.
2. Pause/resume within each phase; verify phase and remaining session duration resume without drift.
3. Stop early and verify no completion. Let a short configured test session finish and verify exactly one separate breathing completion.
4. Background the app and confirm the session returns paused; verify reduced-motion presentation.

Expected: the breathing engine and completion records remain independent of player/audio state and meditation progress.

## Scenario 6: Asset Rights and Accessibility

1. Review every bundled audio/image entry in `src/assets/ASSET_MANIFEST.md`.
2. Verify exact source, creator, license/terms, attribution, retrieval date, and permission to bundle/distribute for the intended app use.
3. Remove or exclude any unverified asset; verify each required ambient category has a playable licensed file.
4. Check touch targets, accessibility labels/announcements, reduced motion, and loading/empty/error/success states on new screens.

Expected: no placeholder or unlicensed content is presented as playable production content.

## Completion Gate

The P0 MVP is ready for implementation sign-off only when dependency/config checks pass, migration and profile-isolation tests pass, all required Sleep assets are licensed, and background playback/timer/fade are verified on supported Android and iOS development builds. Unit tests alone and Expo Go alone cannot satisfy that gate.
