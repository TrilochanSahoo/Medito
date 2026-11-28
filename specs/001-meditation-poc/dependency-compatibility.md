# Dependency Compatibility Audit

**Audit date:** 2026-11-28  
**Repository baseline:** Expo SDK 58 / React Native 0.88.1 / React 19.3.0 / TypeScript 6.0.3  
**Verification:** `npx expo install --check` → `Dependencies are up to date`; `package.json` and `package-lock.json` agree on direct dependency versions.

This supersedes the stale SDK 54 audit below while retaining the same document. Compatibility means the SDK supports these installed versions; it does not prove device-specific behavior such as background timer expiry or fading.

## Installed dependency baseline

| Package | Installed constraint | SDK 58 evidence / role | Decision |
|---|---:|---|---|
| `expo` | `^58.1.0` | SDK 58 package set; current project config resolves SDK 58 | Keep |
| `react-native` | `0.88.1` | SDK 58 reference pairing | Keep |
| `react` / `react-dom` | `19.3.0` | SDK 58 reference pairing | Keep |
| `expo-audio` | `~58.0.12` | SDK 58 reference recommends `~58.0.12`; Android/iOS playback, config plugin, lock-screen APIs documented | Keep; native behavior still requires development-build validation |
| `expo-sqlite` | `~58.0.18` | SDK 58-supported SQLite; used for structured durable data and migrations | Keep |
| `@react-native-async-storage/async-storage` | `2.2.0` | Existing compatible key/value store | Keep for global onboarding and legacy preference import; profile preferences move to owner-scoped SQLite |
| React Navigation | v7 (`^7.5.2`, `^7.21.1`, `^7.22.0`) | Existing native stack/tab navigation | Keep; no navigation migration needed |
| React Native Paper | `^5.15.5` | Existing UI library; no SDK-native module | Keep |
| Redux Toolkit / React Redux | `^2.15.0` / `^9.3.1` | Existing transient client state | Keep; no persistence authority duplication |
| TanStack Query / Axios | `^5.108.4` / `^1.21.1` | Existing server-state and HTTP shells; no backend in MVP | Keep; unused for local-only MVP flows |
| `expo-dev-client` | `~58.0.22` | SDK 58 development tooling for app-specific native builds; enabled by the existing `eas.json` development profile | Installed as dev-only native validation tooling; not a product runtime feature |
| `expo-file-system` | Not installed | SDK 58 supports current `File`/`Directory` API; downloads are P2 | Defer; avoid deprecated top-level methods that docs say throw at runtime |
| `expo-secure-store` | Not installed | Intended for secrets; local profiles contain no credentials | Do not add |
| `expo-notifications` | Not installed | Reminders are P2 | Defer |

## Expo Audio and background playback

- The checked-in `app.json` enables `enableBackgroundPlayback: true`, sets `enableBackgroundRecording: false`, `recordAudioAndroid: false`, and `microphonePermission: false`. Android app metadata uses the existing `assets/icon.png` and `assets/android-icon-foreground.png` assets.
- SDK 58 documents the plugin as adding Android `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PLAYBACK` permissions plus `AudioControlsService`, and the iOS `audio` background mode. App audio mode must also set `shouldPlayInBackground: true`.
- SDK 58 explicitly requires `setActiveForLockScreen(true, metadata)` on Android for sustained background playback; without it audio may stop after approximately three minutes. iOS supports background audio after session configuration; lock-screen controls remain an MVP parity requirement.
- The app only plays audio. SDK 58's `expo-audio` plugin defaults `recordAudioAndroid` to `true`; the checked-in config disables Android recording and iOS microphone permission. `POST_NOTIFICATIONS` is declared explicitly because SDK 58 documents notification permission as required for media controls and exposes `requestNotificationPermissionsAsync()`; denial leaves in-app playback usable and is surfaced in the player.
- Android `expo prebuild --platform android --no-install` succeeded and generated `AudioControlsService`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `POST_NOTIFICATIONS`, and no `RECORD_AUDIO`. This is config-generation evidence, not a compiled development build or device validation.
- Background audio config requires an app-specific native build to verify. Expo Go supports foreground/API smoke tests but does not prove this app's generated service, permissions, or background mode.
- In this environment, `gradlew :app:assembleDebug` cannot run because no JDK/`JAVA_HOME` is installed. iOS prebuild is unsupported on the Windows host. Device lock-screen/notification, interruption, headset-disconnect, and lifecycle behavior therefore remain unverified.
- `expo-audio` supports player volume from 0.0 to 1.0, but the Expo documentation does not promise a background-safe fade scheduler. A deadline-driven JS fade is therefore unverified while the OS suspends JS; test on physical Android/iOS devices and treat failure as a P0 blocker rather than claiming compatibility.

**Phase 3 implementation (2026-11-28):** The app uses SDK 58 `expo-audio ~58.0.12` with a single `createAudioPlayer` owner and explicit `release()`, not `react-native-track-player`. `expo-dev-client ~58.0.22` is installed for native validation. The service owns player lifetime and status; Redux carries the transient UI snapshot; SQLite retains meditation resume/completion data. Sleep position/timer snapshots remain Phase 4 work.

## Storage and lifecycle decisions

| Data | Authority | Rationale |
|---|---|---|
| Profiles, active owner/session, preferences, favorites, progress, history, recent plays, sleep snapshots, breathing completions | `expo-sqlite` | Structured queries, transaction-safe schema migration, and explicit owner scoping |
| Onboarding completion and temporary legacy preference source | AsyncStorage | Existing global onboarding behavior; retain legacy values until SQLite import succeeds |
| Playback UI snapshot | Redux Toolkit | Ephemeral UI state only; SQLite/service own durable data and native playback |
| P2 downloaded audio | `expo-file-system` if approved | File lifecycle/storage limits need a separate implementation decision; no dependency now |
| Credentials/secrets | None in this MVP | Profiles are convenience selectors, not authentication; no SecureStore requirement |

SQLite migration must detect the current unversioned database and migrate existing global favorites, progress, history, and course-progress rows to guest ownership transactionally. Do not drop unrecognized data or mark a schema version until migration succeeds. AsyncStorage preference import must be idempotent and retain the old value until confirmed.

## Official references

- [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
- [Expo SDK 58 Audio](https://docs.expo.dev/versions/v58.0.0/sdk/audio/)
- [Expo SDK 58 SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
- [Expo SDK 58 FileSystem](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)
- [Expo SDK 58 SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/)
