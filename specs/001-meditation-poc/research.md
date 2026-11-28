# Phase 0 Research: Local-First Meditation MVP

**Date:** 2026-11-28  
**Scope:** Resolve the Expo SDK, persistence, audio lifecycle, and local-only architecture choices for the updated master specification.

## Expo SDK and Dependency Compatibility

**Decision:** Keep the existing Expo SDK 58 dependency baseline. `app.json` resolves to SDK 58.0.0; `expo-audio ~58.0.12`, `expo-sqlite ~58.0.18`, and the other Expo packages match the SDK. `npx expo install --check` reports `Dependencies are up to date`.

**Rationale:** These packages are already installed and used by the POC. Replacing the project architecture or adding a second local data/audio library is unnecessary.

**Expo Go vs development build:** SDK 58 lists `expo-audio` and `expo-sqlite` as included in Expo Go, so Expo Go can exercise foreground playback and persistence. However, the `expo-audio` config plugin changes native Android/iOS configuration and those changes require a newly built app binary. Use an app-specific development build for background playback, the Android media service, iOS background audio mode, lock-screen controls, and lifecycle acceptance. `expo-dev-client` is development tooling only, not a product runtime dependency.

**Compatibility check:** `npx expo install --check` passed on the current package manifest and lockfile. Re-run after any SDK/package change.

## Audio Library, Lifecycle, and Background Behavior

**Decision:** Reuse `expo-audio ~58.0.12` through one app-lifetime `AudioPlaybackService` and a narrow adapter. Use `createAudioPlayer` for the player owned outside screen lifecycle; publish normalized snapshots to the existing Redux player slice. Screens use a controller hook and do not instantiate native players.

**Rationale:** SDK 58 supports `createAudioPlayer`, background audio mode, lock-screen metadata/controls, and a mutable player volume. `useAudioPlayer` automatically releases its instance when its component unmounts, whereas `createAudioPlayer` supports a longer-lived instance and requires explicit release. This fits background playback without adding a separate player package.

**Platform requirements:** Configure `shouldPlayInBackground: true` and `interruptionMode: 'doNotMix'`. Enable the plugin's `enableBackgroundPlayback`. On Android, activate lock-screen/media controls for sustained background playback; Expo SDK 58 documents that playback can stop after about three minutes otherwise. On iOS, the plugin adds the `audio` background mode; lock-screen controls are optional platform UI but support the required player experience.

**Permission decision:** The current plugin defaults `recordAudioAndroid` to true and the resolved app configuration therefore includes `RECORD_AUDIO`, despite there being no recording feature. Disable `recordAudioAndroid` and set `microphonePermission` to false; retain only the permissions/services required for playback. Confirm the generated Android manifest and iOS plist in the development build.

**Timer/fade trade-off:** Keep timer and fade logic with the audio owner. Base remaining time on an elapsed-time/deadline calculation rather than decrementing an interval counter. Pause the timer on user/system playback pause; resume it when playback resumes. Use volume updates for the specified 30-second fade, then stop playback. Expo Audio does not provide a documented sample-accurate background fade scheduler; physical-device timing is a release gate. If background JS suspension causes a miss beyond acceptance thresholds, request an explicit architecture decision before introducing a native audio library or real-time audio graph.

**Interruption and process death:** Reconcile native status and React Native `AppState` events. A system interruption pauses playback and freezes remaining timer; returning to foreground reconciles the stored deadline/status. Force-stop/process death is not guaranteed to preserve active audio. Restore a paused/expired item and timer snapshot only; never auto-play after relaunch.

**Alternatives considered:**

- `expo-av`: not the installed SDK 58 path; no migration benefit.
- `react-native-track-player`: potentially richer native service behavior, but adds native integration and dependency without demonstrated need. Reconsider only if acceptance tests prove `expo-audio` insufficient.
- `react-native-audio-api`/custom native scheduling: offers more advanced real-time processing, but is unnecessary unless the required background fade cannot be met with the existing package.

## SQLite, Migration, and Profile Ownership

**Decision:** Keep `expo-sqlite ~58.0.18` for structured records and AsyncStorage for global onboarding completion. Establish the first `PRAGMA user_version` schema and migrate the current unversioned database before introducing profiles.

**Rationale:** The existing database already stores favorites, playback positions, history, and course progress. Profile ownership can be added by rebuilding the affected tables transactionally; a new storage library or database is not justified.

**Migration finding:** `getDatabase()` currently creates tables with `IF NOT EXISTS` but does not set a schema version. Therefore, a version-0 database may be either a clean install or a populated POC database. Detect existing tables through `sqlite_master`; migrate all existing rows to reserved owner `guest`. Use an exclusive native SQLite transaction, preserving row IDs, positions, durations, source IDs, completion timestamps, course state, and favorite timestamps. Write the new user version only after successful migration.

**Preference migration:** Move existing guest theme/audio preferences from the single AsyncStorage record to owner-scoped SQLite preferences idempotently. Keep onboarding completion global. Do not remove the legacy preference value until the SQLite import succeeds.

**Data policy:** Profiles contain only a display name and local ID. Guest/profile selection is not identity verification or a privacy boundary. Logout clears the active session but not stored records. Favorites, progress, history, course progress, preferences, recent plays, and breathing completions are always queried/written with an explicit owner ID.

**API decision:** Expo SDK 58 documents `PRAGMA user_version` migration patterns. `withExclusiveTransactionAsync` is available on Android/iOS but not web; native mobile is the MVP target. Use bound parameters for dynamic values. Do not use browser `localStorage`, add SQLCipher, or introduce SecureStore for non-credentials.

**Alternative considered:** Keep all preferences in one global AsyncStorage object and key values by profile. Rejected because it creates parallel identity rules and makes profile switching/migration harder to audit. Keep only app-global onboarding there.

## Discover, Favorites, Progress, and Breathing

**Decision:** Extend existing local/mock repositories and screens. Keep TanStack Query for future server data only; no remote endpoints are assumed.

- Search/category/duration filtering runs against the existing mock catalog. Persist a bounded list of ten distinct recent starts per owner, updated only on explicit playback start.
- Favorites keep the current table/content-type model and become owner-scoped; collection support and filters extend the current route.
- Progress aggregates derive from completed history. Store completion timestamp plus local activity date; calculate the defined streak from distinct local completion dates. No completion event is written for incomplete or timer-stopped playback.
- Breathing uses a pure elapsed-time phase engine and built-in React Native `Animated`; no timer/animation dependency is needed. Pause/resume/stop/completion rules remain independent from meditation totals and streaks. Pause on app background and return in a paused state so phase guidance is not missed.

## Assets and Licensing

**Decision:** Keep the current bundled `src/assets/` layout and expand `src/assets/ASSET_MANIFEST.md` into the per-file license record specified in the master spec. Use only assets with individually verified download, modification (if needed), app-bundling, and attribution rights.

**Current risk:** The manifest identifies a rain file from Google Actions Sound Library but does not establish a specific redistribution license; exclude it until rights are verified. The current jungle audio is CC BY 3.0 and requires attribution. The MVP's required sleep ambient categories need actual licensed playable assets; mock labels alone do not satisfy acceptance.

**Prohibited:** Do not download or reuse arbitrary YouTube videos, treat a platform-wide license as sufficient proof, or bundle REA screenshots/Medito-owned assets.

## Primary References

- [Expo SDK 58 Audio documentation](https://docs.expo.dev/versions/v58.0.0/sdk/audio/) — package recommendation, Expo Go availability, plugin options, Android sustained background playback, iOS background mode, player lifecycle and controls.
- [Expo SDK 58 SQLite documentation](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) — SDK-compatible package, persistent database, `PRAGMA user_version`, parameterized queries, transactions, and native-only exclusive transaction behavior.
- [Expo development builds introduction](https://docs.expo.dev/develop/development-builds/introduction/) — app-specific development build workflow and when it is needed instead of Expo Go.
- Repository verification: `package.json`, `package-lock.json`, `app.json`, installed SDK package typings/config plugin, `npx expo install --check`, and `npx expo config --type public` (2026-11-28).

## Remaining Validation Gates

- Prove continuous background playback, interruption handling, lock-screen behavior, timer accuracy, and the 30-second fade on supported physical Android/iOS builds.
- Verify the exact license and attribution for every bundled asset, including all required Sleep categories and existing ambience.
- If Expo's JS-managed timer cannot meet the background acceptance threshold, pause implementation for a product-approved alternative rather than silently accepting degraded behavior.
