# Implementation Plan: Medito-Inspired Meditation MVP

**Branch**: `001-meditation-poc` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Existing POC source, [implementation audit](./implementation-audit.md), and updated master specification.

## Summary

Extend the existing Expo/React Native POC into the local-first MVP without replacing its feature architecture, four-tab navigation, theme, repositories, or data libraries. The application already has mock discovery, basic local audio, SQLite-backed favorites/progress/history, onboarding, and theme preferences. This plan focuses on the actual gaps: versioned profile ownership and guest-data migration, one audio owner that outlives player screens, background-safe Sleep playback/timing, richer local discovery, completed P1 progress/favorites, and a contained breathing module.

The approved local profile is a profile selector, not authentication. No backend, passwords, or credential storage are introduced. Existing `expo-audio`, `expo-sqlite`, and AsyncStorage dependencies are retained. The plan adds no audio, animation, or storage runtime dependency. A development build is required to validate the app-specific native audio configuration; Expo Go is limited to foreground/API smoke testing.

## Technical Context

**Language/Version**: Expo SDK 58 (`app.json` resolves `sdkVersion: 58.0.0`); React Native 0.88.1; React 19.3.0; strict TypeScript 6.0.3.

**Primary Dependencies**: Installed and SDK-compatible: `expo-audio ~58.0.12`, `expo-sqlite ~58.0.18`, AsyncStorage 2.2.0, React Navigation 7, React Native Paper 5, Redux Toolkit 2, TanStack Query 5, and Axios 1. `npx expo install --check` passes. No additional product runtime dependency is planned. Add `expo-dev-client` only as development tooling for app-specific native builds.

**Storage**: Preserve the existing SQLite database and AsyncStorage. Establish SQLite schema versioning with `PRAGMA user_version`; scope profiles, active session, favorites, playback progress, course progress, history, preferences, recent plays, and breathing completions by local owner. Keep first-run onboarding status in AsyncStorage. Never use browser `localStorage` for native app state.

**Audio**: Reuse SDK 58 `expo-audio`. Replace the screen-owned `useAudioPlayer` instance with a long-lived service using `createAudioPlayer`, a narrow adapter, and explicit release. Keep one active native player, one timer/deadline owner, and Redux as a UI snapshot rather than an audio or persistence authority.

**Testing**: Existing Jest setup and focused unit tests; add repository/migration/service tests and navigation integration coverage. Expo Go is sufficient for foreground behavior only. An app-specific development build and physical Android/iOS background smoke tests are required for background playback, interruptions, lock-screen controls, and Sleep timer/fade acceptance.

**Target Platform**: Android and iOS. The web target is not an MVP acceptance platform.

**Performance Goals**: Preserve current one-second interaction targets; local search/filter and progress remain responsive; timer calculations derive from elapsed time/deadline rather than counting interval ticks.

**Constraints**: Preserve current UI and architecture; local-only profiles; retain all legacy POC data as guest-owned; no auto-play after process restart; no unlicensed bundled content; no unapproved backend or unnecessary native module.

**Scope**: P0 profiles/guest, Sleep, shared playback/background/timer, and Discover/Search; P1 favorites, progress/history/streaks, and breathing. Reminders, downloads, and advanced profile work remain P2.

## Constitution Check

*Gate: checked before research and after design.*

| Principle | Plan compliance |
|---|---|
| Strict TypeScript and feature architecture | **PASS** — keep typed feature modules and separate UI, business logic, repositories, navigation, and services. |
| Clear state/data ownership | **PASS** — SQLite is durable authority; Redux contains only hydrated active-session/player UI state; no local/server query-cache duplication. |
| Calm, accessible, consistent UI | **PASS** — reuse Paper, existing tokens/components, and existing routes; honor reduced motion and accessible phase/timer cues. |
| Tested and efficient features | **PASS** — test migrations, owner isolation, timer/streak/phase logic, and platform lifecycle at their appropriate layers. |
| Privacy, scope, dependency discipline | **PASS** — no credentials/backend; preserve guest data; dependency check passes; no new product library is required. |

**Pre-design gate:** PASS. The specified local-only behavior fits the constitution and current architecture. Expo background audio is a required native capability and is verified in an app-specific development build, not inferred from Expo Go.

**Post-design gate:** PASS with a release validation gate: SDK 58 documents background playback and the required platform configuration, but device-level interruption, timer/fade, and lock-screen behavior still require Android/iOS development-build tests. If the selected Expo implementation fails these acceptance tests, stop and request an explicit architecture/scope decision rather than silently adding a native player dependency.

## Architecture Overview

```mermaid
flowchart LR
  UI[Screens and components] --> Hooks[Feature hooks]
  Hooks --> State[Redux snapshot / component state]
  Hooks --> Repos[Owner-aware repository interfaces]
  Hooks --> PlayerController[Player controller]
  PlayerController --> PlayerService[AudioPlaybackService]
  PlayerService --> ExpoAudio[expo-audio adapter]
  PlayerService --> Repos
  Repos --> Mock[Mock repositories]
  Repos --> SQLite[SQLite local repositories]
  Repos --> AsyncStorage[Global onboarding only]
  Hooks --> Query[TanStack Query optional future]
  Repos -. future .-> API[Axios API repositories]
  UI --> Navigation[React Navigation]
```

### Responsibility Boundaries

- **Screens**: Compose feature components and route parameters; do not implement persistence or player lifecycle.
- **Components**: Present state and emit typed interactions; shared components remain domain-light.
- **Hooks**: Coordinate state, repositories, navigation intent, and loading/error transformations.
- **Services**: Manage cross-feature infrastructure such as audio, storage, API configuration, notifications, and app configuration.
- **Repositories**: Provide content/favorites/history/preferences interfaces; mock and local implementations are replaceable.
- **Store**: Holds the hydrated active owner and short-lived player snapshot. Persisted profile and user data remain repository-owned.
- **TanStack Query**: Reserved for real server state, caching, and synchronization; mock/local repositories do not need to be forced into a query cache.

## Project Folder Structure

```text
.
├── app.json
├── app.config.ts
├── package.json
├── tsconfig.json
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── providers/
│   │   └── bootstrap/
│   ├── assets/
│   │   ├── images/
│   │   └── audio/
│   ├── components/
│   │   ├── feedback/
│   │   ├── cards/
│   │   ├── lists/
│   │   ├── navigation/
│   │   └── sheets/
│   ├── constants/
│   ├── hooks/
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   ├── types.ts
│   │   └── linking.ts
│   ├── features/
│   │   ├── foundation/
│   │   ├── discovery/
│   │   ├── player/
│   │   ├── profile/
│   │   ├── sleep/
│   │   ├── home/
│   │   ├── courses/
│   │   ├── progress/
│   │   ├── favorites/
│   │   ├── onboarding/
│   │   ├── settings/
│   │   ├── breathing/
│   │   ├── reminders/
│   │   └── downloads/
│   ├── services/
│   │   ├── api/
│   │   ├── audio/
│   │   ├── storage/
│   │   ├── notifications/
│   │   └── error/
│   ├── repositories/
│   │   ├── interfaces/
│   │   ├── mock/
│   │   └── local/
│   ├── store/
│   │   └── store.ts
│   ├── theme/
│   │   ├── tokens.ts
│   │   ├── light.ts
│   │   ├── dark.ts
│   │   └── provider.tsx
│   ├── types/
│   └── utils/
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

### Feature Module Shape

```text
features/<feature>/
├── screens/
├── components/
├── hooks/
├── services/
├── repositories/
├── types/
├── store/
└── __tests__/
```

Only create the folders/files needed for the active feature. Shared behavior moves to `src/components`, `src/hooks`, or `src/services` only after two features actually need it.

## Feature Implementation Architecture

| Feature | Reuse / smallest delta | Main new or extended responsibilities | Dependency/order |
|---|---|---|---|
| Foundation/storage | Keep providers, repositories, `getDatabase()`, AsyncStorage onboarding | Versioned schema migration, owner/session resolution, per-owner preference access | First; blocks profile-scoped persistence |
| Local profile | Keep four-tab shell and onboarding | Profile selector/create/edit/logout routes, local profile/session repositories and session slice | After storage migration |
| Audio/player | Keep player slice and screen UI; replace screen-owned player hook as native owner | Expo adapter, long-lived playback service, interruption/remote-control handling, resume snapshots | After foundation; blocks Sleep |
| Discover/Search | Extend mock catalog/repository and current Explore/Search routes | Category + duration filters, local recent-play tracking and empty/error states | Can proceed alongside profile/audio after contracts |
| Sleep | Reuse shared catalog, Favorite, player, and player route | Sleep content categories, loops, timer/fade controls and licensed assets | After audio; P0 |
| Favorites | Keep SQLite repository and route | Owner-aware queries, All/Tracks/Packs, collection/removal/unavailable states and refresh | After owner/session API |
| Progress/history | Keep completion coordinator, repository, and screens | Owner-aware history, activity date, aggregates and streak calculation | After owner/session API; completion semantics fixed in spec |
| Courses | Keep mock/local repositories and routes | Scope existing progress by owner; connect screen to repository | After storage migration; preserve current behavior |
| Breathing | New focused feature module; reuse theme and Paper | Pure phase/timing engine, accessible animation, local completion persistence | P1; no new animation dependency |
| P2 reminders/downloads | Keep current boundaries | No implementation in this MVP plan | Deferred |

### Independent and Dependent Work

After the migration/session contract is stable, local discovery/filter behavior and profile UI can proceed in parallel with audio service extraction. The Sleep player depends on the shared audio owner, background configuration, timer behavior, and licensed assets. Favorites, progress, course progress, preferences, and recent plays depend on the owner-aware repository contract. Breathing depends only on foundation, its own pure timing engine, and local persistence.

Core dependencies:

`Existing POC -> schema/guest migration + session contract -> shared audio owner -> Sleep/timer`

Independent P0 branch after catalog contracts:

`Existing Search/Explore -> category/duration filters + RecentPlay`

P1 branch:

`Owner-aware repositories -> Favorites + Progress/History/Streaks + Course compatibility`

`Foundation -> Breathing timing engine -> Breathing screen and completion`

## Audio Playback Architecture

### Library Decision

Keep the installed Expo SDK 58 `expo-audio ~58.0.12`; `npx expo install --check` passes and the installed module version matches `package-lock.json`. The SDK 58 documentation supports Android/iOS background playback through its config plugin, audio-mode configuration, and lock-screen activation. Do not add `expo-av`, `react-native-track-player`, or a custom native audio module unless real-device acceptance tests fail and the user approves that scope change.

Expo Go includes `expo-audio` and is suitable for foreground API smoke tests. It does not contain this app's generated native configuration. An app-specific development build is required to validate the plugin's Android media foreground service and iOS background audio mode. Add `expo-dev-client` as development-only tooling when creating that build; it is not a product runtime feature dependency.

The existing resolved Android config currently includes `RECORD_AUDIO` because the plugin defaults `recordAudioAndroid` to true. This app only plays audio. The implementation should set `recordAudioAndroid: false` and `microphonePermission: false`, retain the playback permissions/service, and verify the generated manifest no longer requests microphone access.

### Service

One app-lifetime `AudioPlaybackService` owns the sole native player for meditation and Sleep. `PlayerScreen` currently constructs `useAudioPlayer`; that hook automatically releases its player when the component unmounts and therefore is not the owner for a background session that must outlive a route. Use Expo's `createAudioPlayer` from the service/adapter, publish a normalized snapshot, and explicitly release the player when it is replaced or the service is disposed. Screens use a controller hook and never own native audio objects.

```mermaid
sequenceDiagram
  participant UI as Screen
  participant Hook as Player controller
  participant Audio as AudioPlaybackService
  participant Native as expo-audio player
  participant Repo as Local repositories

  UI->>Hook: play(contentId, ownerId)
  Hook->>Repo: load content and resume position
  Hook->>Audio: load/play(content, resume)
  Audio->>Native: replace source, activate controls, play
  Native-->>Audio: status, position, interruption, completion
  Audio-->>Hook: normalized snapshot
  Hook-->>UI: render state
  Audio->>Repo: persist bounded position/recent start/completion
```

All completion/progress writes use the owner captured when playback starts. Logging out or switching owner stops playback, saves the final position under the original owner, clears lock-screen state, then changes the active session. A screen unmount does not stop approved background playback.

### State

Keep the existing Redux Toolkit `playerSlice` for transient snapshots: active content ID/type, owner ID, status, position, duration, error, speed/repeat, timer state, and fade state. The audio service/native player owns actual playback; SQLite owns durable resume/timer snapshots. Redux is hydrated from those sources and is never the durable authority.

Normalized status includes `idle`, `loading`, `ready`, `playing`, `paused`, `buffering`, `completed`, `error`, `interrupted`, `timer-active`, `fading`, and `stopped`.

### Lifecycle

1. Configure the audio mode once with `playsInSilentMode`, `shouldPlayInBackground: true`, and `interruptionMode: 'doNotMix'`.
2. Before a new item, stop/replace the previous source; load metadata and the owner-scoped resume position.
3. Before background Sleep playback, activate lock-screen/media controls with item metadata. SDK 58 requires this on Android for sustained background playback (otherwise playback may stop after about three minutes); it is optional on iOS but required for parity of controls.
4. Publish native status updates and persist positions at bounded intervals and on pause, interruption, background transition, owner switch, and close. Record recent-play on explicit playback start, not on each status update.
5. Record a meditation completion once at 100% of selected duration, deduplicated by playback ID. A Sleep timer stop or incomplete meditation is not a completion.
6. On app restart, restore a snapshot as paused/stopped UI only. Never invoke `play()` automatically.
7. Release/reuse player resources deterministically and remove media controls when playback is stopped or replaced.

### Platform Behavior

- Android: the plugin adds `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, and `AudioControlsService`; activate lock-screen controls to keep long background playback alive. The service and generated manifest must be inspected in a development build.
- Android media playback notification permission, if requested by the SDK 58 media-controls API, is needed only for playback controls and is distinct from P2 reminder scheduling. If declined, keep in-app playback usable and disclose unavailable notification controls.
- iOS: the plugin adds the `audio` background mode; configure the audio session and verify lock screen/Control Center, phone-call interruptions, and route changes in a development build and on a physical device.
- Expo Go is not sufficient for verifying app-specific plugin settings, generated Android service/permissions, or app background mode.
- Audio focus/interruption status and `AppState` transitions are reconciled by the service. An OS interruption pauses playback and the Sleep countdown; resuming playback resumes the remaining timer. Do not pause audio merely because the app entered background.
- Force-stop/process death is not promised to preserve active audio. Persist enough state to show remaining/expired timer and resume position on the next launch, but require an explicit user action before playback restarts.

### Sleep Timer and Fade

- Timer state lives with the audio owner, not a screen effect. Store an absolute deadline while running and remaining duration while paused; derive remaining time from elapsed time so a delayed JS tick does not accumulate drift.
- Pausing, an interruption, or a user pause freezes remaining time. Resuming playback starts a new deadline. Cancel clears timer state without affecting playback.
- At expiry, ramp the player's supported volume from its current value to zero over the specified 30 seconds, then stop/release the source and persist `stopped`. Paused playback stops immediately at expiry.
- While backgrounded, verify both countdown and fade on device. Expo Audio exposes player volume but no sample-accurate background fade scheduler; the planned ramp is application-managed and its scheduling accuracy is a release risk. If the OS suspends JS and misses the expiry/fade acceptance threshold, do not claim compliance or add another audio package without approval.
- On foreground return, reconcile against deadline and native playback status immediately. If the deadline passed, stop without playing further; if still active, restore remaining time and controls.

### POC vs MVP

Keep the existing player controls, speed/repeat where supported, completion routing, and position persistence. Extend this same player with sleep content, supported volume, active lock-screen controls, deadline-based timer/fade, interruption handling, app-state reconciliation, and explicit paused restoration.

Queueing, rich ambient mixing, downloads, background recording, and custom native audio processing remain out of scope.

## Data and Persistence Architecture

### Storage Decisions

Keep the existing `meditation-poc.db` and `getDatabase()` entry point. The current schema uses `CREATE TABLE IF NOT EXISTS` but does not set `PRAGMA user_version`; it must be treated as an unversioned legacy schema, not assumed empty. Introduce the first versioned schema and a transaction-safe migration before profile selection ships.

Use SQLite as the authority for structured and owner-scoped records:

- `local_profiles` and a singleton active-session record (`owner_id` is a profile ID, the reserved `guest` ID, or null after logout).
- Favorites, playback progress, history, course progress, profile preferences, recent plays, breathing completions, and the restorable Sleep playback/timer snapshot.
- Every user-owned query/write receives the active owner ID explicitly. Do not silently use a stale owner captured by a screen or hook.
- Use composite owner keys so two profiles can save the same track independently. Keep unavailable favorite references so the UI can announce and remove them.
- Persist a maximum of ten distinct recent-play content references per owner; update on a user-started play.
- Derive lifetime/daily totals and streak from history, rather than storing duplicate aggregates. Store `activity_date` as the device-local calendar date at completion, alongside the UTC timestamp.

Keep only global onboarding completion in AsyncStorage. Migrate the current AsyncStorage theme/audio preferences to the `guest` owner's SQLite preferences record idempotently; keep the old value until SQLite migration/import succeeds. Profile selection never requests or stores a password, PIN, email, or credential.

### Migration Strategy

1. On open, read `PRAGMA user_version` and inspect `sqlite_master` plus `PRAGMA table_info` for each known POC table. Version 0 with none of the known tables is a clean install; version 0 with recognized legacy tables is the current unversioned POC and must be preserved. Missing tables may be created empty; unexpected columns/schema shape must fail safely without dropping data.
2. In one native SQLite transaction, create the owner-aware schema and copy every legacy row to owner `guest`. Map existing meditation progress to content type `meditation`; preserve IDs, positions, durations, completion timestamps, source IDs, course state, and favorite timestamps.
3. Populate history `activity_date` by interpreting each legacy `completed_at` timestamp in the device's current local timezone. The former POC stored UTC timestamps only, so historical timezone changes cannot be reconstructed; document this as a one-time migration limitation.
4. Insert the active session as null (so first use selects/creates a local profile or continues as guest). Do not merge guest content into a new profile.
5. Commit `PRAGMA user_version = 1` with the schema/data migration. Any failure rolls back the SQLite migration and surfaces a recoverable initialization error; retry must be idempotent and leave the v0 database intact.
6. Import existing guest theme/audio preferences idempotently after SQLite migration. Preserve the legacy AsyncStorage value until the import is confirmed; onboarding remains global and available after logout.

Use SDK 58 `expo-sqlite` parameter binding for all dynamic/user data. `withExclusiveTransactionAsync` is available on Android/iOS and isolates the migration queries; the MVP does not target its unsupported web transaction behavior. Do not adopt browser `localStorage`, add SQLCipher, or introduce a second persistence library.

### Repository Interfaces and Ownership

```mermaid
classDiagram
  class LocalSessionRepository {
    +getActiveOwnerId()
    +selectProfile(profileId)
    +continueAsGuest()
    +logout()
  }
  class ProfileRepository {
    +getProfiles()
    +create(displayName)
    +updateDisplayName(profileId, name)
  }
  class DiscoverRepository {
    +search(query, filters)
    +getRecentlyPlayed(ownerId)
    +recordStarted(ownerId, content)
  }
  class FavoritesRepository {
    +getFavorites(ownerId, filter)
    +setFavorite(ownerId, favorite, saved)
  }
  class ProgressRepository {
    +getPosition(ownerId, content)
    +savePosition(ownerId, content, position)
    +complete(ownerId, playbackId, content, duration)
    +getHistory(ownerId, dateRange)
    +getProgressSummary(ownerId, localDate)
  }
```

Extend the existing local/mock repositories; screens and hooks receive repository interfaces. TanStack Query remains reserved for future server data. Redux Toolkit holds only hydrated active-session/player UI state, not a second copy of profile-scoped persistence. All profile/guest reads and writes are scoped by the current owner. Course progress uses the same owner policy as history and favorites.

## Navigation Architecture

```mermaid
flowchart TD
  Root[Root/session gate] --> Entry[Profile selector / guest]
  Entry --> Tabs[Existing Main Tabs]
  Tabs --> Home
  Tabs --> Explore
  Tabs --> Search
  Tabs --> Settings
  Settings --> Profile[Profile / settings]
  Home --> Sleep[Sleep library / category]
  Explore --> Sleep
  Home --> Breathing
  Explore --> Detail[Content detail]
  Search --> Detail
  Sleep --> Player[Shared player modal]
  Detail --> Player
  Home --> Favorites
  Home --> Progress[Progress / history]
  Player --> Completion
```

### Routes

Keep the current four tabs and typed stack. Add only: local profile selector/create/profile-settings routes; Sleep library/category/detail routes; and the breathing screen. Extend the shared player route to accept typed content ID/type and owner/session context. Continue using existing Favorites, Progress/History, and course routes. Do not add a Discover tab or a separate Sleep player.

The root session gate restores persisted onboarding and local session state; if no local session is selected, route to profile selection with Create Profile and Continue as Guest. Logout sets the active session to null and returns to that gate. Profile creation/editing and preference settings do not introduce a password screen. New screens return to their invoking stack. A profile switch stops/flushes current playback before changing owner.

## State Management

| State | Owner |
|---|---|
| Active profile/guest selection | SQLite `LocalSessionRepository` is durable authority; hydrate a small Redux session slice for navigation/UI |
| Profile records and per-profile preferences | SQLite/profile repositories; onboarding completion remains in AsyncStorage |
| Player status/position/timer/fade UI snapshot | One `AudioPlaybackService` + Redux snapshot; SQLite stores bounded resume/timer snapshots |
| Favorites, progress, course state, recent plays, breathing completions | SQLite repositories scoped by explicit owner ID |
| Catalog/search/filter state | Existing local/mock catalog repository and feature hooks; filter form state in screens |
| Remote server data | TanStack Query only if a future API contract is approved |

No persisted entity has two authoritative stores. No credentials are persisted. Changing the active owner invalidates owner-scoped screen data and stops playback tied to the previous owner.

## Error and Loading Strategy

- Shared `AppError` type exposes `kind`, safe message, retryability, and optional technical code.
- Repositories translate storage/network/native exceptions at their boundary.
- Screens consume a shared `LoadingView`, `EmptyView`, and `ErrorView`.
- Audio loading/errors never leave stale `playing` state.
- Missing preferences may use explicit defaults; malformed preferences, database migration failures, and read/write errors are surfaced as recoverable errors rather than silently converted to default state.
- Startup/session-gate errors never masquerade as first launch or silently reset the active user. Storage failure may keep the app usable in memory only when the screen can clearly disclose that changes are not persisted.
- Network/server states remain deferred until a backend contract exists.

## Testing Strategy

### Unit

- Search normalization, category/duration combination, exact duration boundaries, recent-play uniqueness/limit.
- Profile display-name validation, guest/profile switching, owner-scoped repository inputs.
- SQLite migration mapping/rollback and legacy preference import idempotency.
- Playback completion at exactly 100%, duplicate playback-ID behavior, local activity-date and streak edge cases.
- Sleep timer deadline/pause/resume/cancel/expiry and 30-second volume ramp using an injected clock.
- Audio-service state transitions, exclusive replacement, interruptions, stale owner rejection, no autoplay after restore.
- Breathing phase order/durations, pause/resume, early stop, and exactly-once completion using an injected monotonic clock.

### Component

- Profile selection/create/edit/logout and storage/loading/error states.
- Sleep category, player timer controls, accessible remaining-time/fade status.
- Search filters/recent list and no-results/empty states.
- Favorite state/filter/unavailable-item removal; Progress daily/history/streak states.
- Breathing phase cue and reduced-motion/paused states.

### Integration

- Migrate the current unversioned POC database and AsyncStorage preferences; assert every existing favorite, position, history entry, course row, and theme/audio preference is retained under guest.
- Repeat migration after simulated interruption/failure; assert transaction rollback and idempotent retry.
- Create/select two profiles and a guest; assert preferences/favorites/history/progress never cross owners and logout preserves records.
- Search -> detail -> shared player -> recent-play ordering; combine and clear categories/duration filters.
- Sleep playback -> pause/resume/background -> timer/fade/stop; assert one audio instance and no completion credit for timer stop.
- Profile-owned completed/incomplete/repeated meditations -> daily, lifetime, date activity, and streak summaries.
- Favorite tracks/collections, remove unavailable content, and verify persisted filters across screen refocus/restart.
- Breathing completion/pause/resume/early stop; verify records stay separate from meditation history.

### Navigation

- Test onboarding -> local session gate -> guest/profile -> existing four tabs; logout returns to entry without deleting data.
- Test Sleep/detail -> shared player -> return to invoking category, player modal lifecycle, Breathing caller return, and typed IDs.

### Audio

- Unit/integration tests use a mock `AudioPlaybackContract`; assert only one native adapter/player is created and remote controls call the service.
- Foreground API smoke tests may use Expo Go, but Expo Go results do not count as background proof.
- Use an app-specific SDK 58 development build on physical Android and iOS devices for background/locked playback, lock-screen/notification controls, phone-call/audio-focus interruptions, headphone disconnect, pause/resume, volume changes, timer expiry/fade, and app foreground reconciliation.
- Measure timer drift and fade on device; test process termination separately and verify the app presents a paused/expired snapshot without autoplay.
- Do not claim platform capability solely from REA research, Expo Go, simulator behavior, or unit tests.

### End-to-End

Use the existing test tooling and adapt only the critical Android flows to current route identifiers: local profile/guest selection; Discover -> player; Sleep -> timer -> stopped; Favorites; Progress; and breathing completion. Keep iOS native lifecycle checks as explicit physical-device smoke tests where automated tooling cannot control lock-screen/system interruptions.

## Implementation Sequence

### Phase 0 - Baseline and Compatibility Gate

1. Reconcile plan with current source, SDK 58 and the updated spec; retain existing POC flows and packages.
2. Keep `npx expo install --check` green; inspect `npx expo config --type public` and generated native config.
3. Configure and install an app-specific development build. Keep Expo Go for foreground-only smoke tests.
4. Remove unneeded recording/microphone permissions from the playback-only audio plugin config and verify the generated manifest.
5. Verify the exact supported Android/iOS test matrix and lock-screen/media controls before claiming background support.

### Phase 1 - Data Ownership and Local Session (P0)

6. Add the first versioned SQLite schema and transactional migration from the current unversioned tables; map all legacy rows to guest.
7. Migrate legacy AsyncStorage theme/audio settings idempotently; keep onboarding global and retain the old values until successful import.
8. Add local profile/session repositories and hydrate a small active-owner slice. No authentication or password storage.
9. Add profile selector, create/edit, guest continuation, profile settings, logout, and root-session gating. Test guest/profile isolation and rollback before continuing.

### Phase 2 - Shared Playback Owner (P0)

10. Refactor native player ownership from `PlayerScreen` to one `AudioPlaybackService` using `expo-audio` `createAudioPlayer`; connect existing screen controls through the service hook.
11. Preserve one-player exclusivity, resume snapshots, completion deduplication, and current speed/repeat behavior; add app-state/interruption/remote-control handling.
12. Validate foreground, background, lock-screen, interruption, route changes, and owner-switch stop/flush on development builds.

### Phase 3 - Sleep and Background Timer (P0)

13. Extend the existing catalog/content types for sleep meditation, music, ambient categories, loop behavior, source, and attribution.
14. Verify and record rights for each bundled asset before adding it. Acquire at least one playable licensed item for every required ambient category; exclude the existing rain file until its distribution rights are verified.
15. Add Sleep library/category/detail routes using existing design components and the common player.
16. Add owner-scoped timer deadline/pause/resume/cancel/restore state and a 30-second volume ramp in the audio service.
17. Complete physical Android/iOS timer/background/fade acceptance tests before marking P0 complete. If the Expo timer is suspended or drifts beyond criteria, stop and request a product/architecture decision.

### Phase 4 - Discover and Search (P0; parallel after repository contracts)

18. Extend local catalog queries for categories and defined duration buckets; combine, clear, and expose empty/error states in existing Explore/Search routes.
19. Record and display the ten most recently started distinct content items per owner; update only on explicit start.

### Phase 5 - Favorites and Progress (P1)

20. Extend favorite repository/UI for owner scoping, collections, All/Tracks/Packs, screen-focus refresh, and unavailable-item removal.
21. Extend progress/history for owner scoping, date-local activity, completed-only records, aggregate duration, and defined streak calculation.
22. Scope existing course progress by owner without changing course behavior; test migrated guest values.

### Phase 6 - Breathing (P1)

23. Add a pure elapsed-time phase engine for Box and Relax patterns; use React Native's built-in `Animated` for the circle, not a new animation package.
24. Add configurable duration, accessible text/phase cues, pause/resume/stop, and separate local completion records. Pause and preserve the session when the app is backgrounded; do not record early stops.

### Phase 7 - Release Validation

25. Complete the updated [quickstart.md](./quickstart.md), migration/repository/unit/integration tests, Android/iOS development-build smoke matrix, license audit, and accessibility review.
26. Run `npm run typecheck`, `npm test -- --runInBand`, and `npm run lint`; reconcile `tasks.md` with the actual source tree in the subsequent tasks phase before implementation is executed.

**P0 acceptance gate:** local profile/guest persistence and data migration pass; Discover filters/recent plays work; all required Sleep categories have licensed playable items; one shared player supports background playback on the supported Android/iOS builds; timer pause/resume/fade/stop and no-autoplay restoration pass real-device tests.

**P1 acceptance gate:** per-owner favorites, completed-only progress/history/streaks, and standalone breathing pass their defined unit/integration acceptance tests without affecting P0 behavior.

## Technical Decisions

### Expo/React Native

- **Decision:** Keep the existing Expo SDK 58 managed/CNG project and Expo Go foreground workflow.
- **Reason:** The package baseline is installed and `npx expo install --check` passes; no workflow migration is needed.
- **Development validation:** App-specific development builds are required for plugin-generated background audio capabilities and device-level proof. Use `expo-dev-client` only as development tooling.
- **Target:** Android and iOS. Web remains outside the MVP support and persistence contract.

### React Native Paper

- **Decision:** Keep current Paper provider, theme tokens, cards, and feedback components.
- **Reason:** Matches the existing visual system and constitution.
- **Change boundary:** Add only screens/controls required by the spec; no new tab or redesign.

### Redux Toolkit

- **Decision:** Keep Redux Toolkit for the active session and the player UI snapshot.
- **Reason:** These states are shared across navigation and need immediate updates.
- **Authority:** SQLite session/profile/player snapshots remain durable authority; the Redux slice is hydrated and never becomes a second persisted-entity store.
- **No expansion:** Do not move local catalogs, favorites, progress, or profile preferences into global Redux state.

### TanStack Query and Axios

- **Decision:** Keep the existing providers/configuration, but do not route local mock/SQLite data through them.
- **Reason:** No approved backend or remote API contract exists.
- **Future:** Use centralized Axios and TanStack Query only after a separately approved remote-data scope.

### Local Persistence

- **Decision:** Keep installed `expo-sqlite ~58.0.18` for structured records and AsyncStorage for global onboarding only; move theme/audio preferences into owner-scoped SQLite rows.
- **Reason:** Profile isolation and activity queries require structured owner keys; existing storage can be extended without a new library.
- **Migration:** Establish `PRAGMA user_version`, detect the current unversioned schema, and preserve its rows under guest inside a tested transaction.
- **Privacy:** Profile selection is not a security boundary. Do not introduce passwords, tokens, SecureStore, SQLCipher, or browser `localStorage`.

### Audio

- **Decision:** Reuse installed `expo-audio ~58.0.12`; no second runtime audio library.
- **Reason:** SDK 58 supports background playback, native media controls, volume, and long-lived player creation. It is already used by the POC and passes Expo's dependency check.
- **Ownership:** `AudioPlaybackService` uses `createAudioPlayer` and explicitly releases/replaces the native instance; screen hooks only subscribe/control.
- **Background:** Set app audio mode and plugin configuration; activate lock-screen controls on Android for sustained playback and verify generated iOS background audio mode. Use a development build.
- **Fade trade-off:** A 30-second fade is controlled by JS volume updates; no native sample-accurate fade scheduler is assumed. Physical-device timer drift is a release gate.
- **Alternatives rejected:** `expo-av` (not the installed SDK 58 path), `react-native-track-player` (adds native integration without demonstrated unmet capability), custom native code/audio API (unnecessary unless the acceptance spike proves Expo Audio insufficient).

### Breathing Animation and Assets

- **Decision:** Use built-in React Native `Animated` and a pure timing engine; do not add Reanimated or a timer package.
- **Decision:** Keep bundled content in the current `src/assets/` layout and extend `src/assets/ASSET_MANIFEST.md` with individual rights/attribution evidence.
- **Release rule:** Do not bundle the existing rain audio until its redistribution terms are verified; no category uses a substitute that misrepresents the asset.

## Risks and Assumptions

- **SDK/dependency baseline:** Expo SDK 58.0.0 resolves from app config; installed Expo package versions pass `npx expo install --check`. Re-run the check after any SDK/package change.
- **Expo Go vs development build:** Expo Go supports foreground smoke tests, but the app-specific plugin settings and actual background playback require an app-specific development build. Expo Go results cannot satisfy P0 background acceptance.
- **Android background lifecycle:** SDK 58 requires active lock-screen/media controls for sustained Android playback (otherwise it may stop after about three minutes). The plugin adds a playback foreground service; verify it in the generated build.
- **Unnecessary microphone permission:** the current resolved app config includes `RECORD_AUDIO` from the plugin default although this app only plays audio. Disable microphone permission in the planned config and verify; do not request recording capability.
- **Timer/fade scheduling:** Expo Audio exposes volume, but no sample-accurate background fade scheduler is assumed. The JS-managed deadline/ramp must meet measured Android/iOS device criteria. If OS suspension breaks timer/fade behavior, the P0 release gate fails; request a decision before adding native audio dependencies.
- **Process death:** background audio/timer state may not survive force-stop or OS termination. Restore a paused/expired snapshot and never autoplay; do not claim audio continues after termination.
- **Legacy migration:** current tables are unversioned, globally keyed, and have no owner. SQLite transaction and idempotent AsyncStorage import tests must prove data retention and profile separation before users can create profiles.
- **Activity dates:** legacy completions store UTC timestamps only. Their historical timezone cannot be recovered; migration derives local activity date using the device timezone at migration.
- **Asset sufficiency/rights:** the current catalog has four mock tracks; only the jungle file is mapped as valid audio. The rain source's redistribution rights are not yet explicit. The required licensed music and ambient category set is a content/release dependency.
- **Profile privacy:** a local profile selector is not authentication or a device data-protection boundary.
- **Task checklist drift:** `tasks.md` still contains POC/SDK 54 priorities and checkmarks that the audit found inconsistent with source. Keep it unchanged in this planning step; reconcile it against this plan before implementation execution.
- **Explicitly deferred:** no backend, real authentication, downloads, reminders, browser persistence, protected REA/Medito assets, or new primary tab.

## Project Structure

### Documentation

```text
specs/001-meditation-poc/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── repository-contracts.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Structure

Retain the existing `src/` layout and extend only these areas:

- `src/services/storage/`: versioned initialization/migration.
- `src/services/audio/`: Expo adapter, app-lifetime playback service, timer/deadline logic.
- `src/repositories/local/`: profile/session repositories and owner-aware extensions to existing favorite/progress/course/preferences repositories.
- `src/features/profile/`, `src/features/sleep/`, and `src/features/breathing/`: focused new UI modules.
- `src/features/discovery/`, `src/features/player/`, `src/features/favorites/`, `src/features/progress/`, and `src/navigation/`: extend existing screens/hooks/routes.
- `src/assets/ASSET_MANIFEST.md`: per-file source, license, permitted use, and attribution records.

No separate player, discovery catalog, persistence system, or primary navigation shell is introduced.

**Structure Decision:** One existing Expo mobile project with its current feature modules, typed navigation, repositories, Redux state, SQLite/AsyncStorage boundary, and theme. The only required structural seam is an app-lifetime audio owner plus versioned data/identity ownership.

## Complexity Tracking

No constitution violations or unjustified complexity are identified. `expo-dev-client` is development-only and justified by the required app-specific native validation.
