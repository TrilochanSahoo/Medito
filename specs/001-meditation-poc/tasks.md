# Tasks: Medito-Inspired Meditation MVP

**Input**: Design documents from `/specs/001-meditation-poc/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [implementation-audit.md](./implementation-audit.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/repository-contracts.md](./contracts/repository-contracts.md), [quickstart.md](./quickstart.md)

**Organization**: Tasks are grouped by user story so each increment can be implemented and validated independently.

**Priority**: P0 = required MVP scope, P1 = important MVP scope, P2 = deferred optional scope. Completed POC task statuses are preserved; MVP additions start at T110.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other tasks in the same phase.
- **[Story]**: US1 Discover, US2 audio controls/resume, US3 progress/history, US4 favorites, US5 courses, US6 local profile, US7 Sleep, US8 breathing.
- Every task includes an exact file path and, where relevant, dependencies.

## Phase 1: Project Foundation

**Purpose**: Create a runnable Expo project and approved development tooling.

- [x] T001 Create the Expo SDK 58 React Native TypeScript project in `package.json`, `app.json`, `app.config.ts`, `tsconfig.json`, and `App.tsx`; record React Native 0.81.5 and React 19.1.0 as the generated baseline.
- [x] T002 Complete the dependency compatibility gate before installing native packages: run `npx expo install --check`, verify Expo Go versus development-build behavior, and add React Navigation, React Native Paper, Redux Toolkit, TanStack Query, Axios, expo-audio, expo-sqlite, and AsyncStorage through approved install commands.
- [x] T003 [P] Create the feature-oriented source folders defined by `src/` in `specs/001-meditation-poc/plan.md`.
- [x] T004 Configure strict TypeScript in `tsconfig.json` with no `any`, path aliases, and React Native types.
- [x] T005 [P] Configure ESLint and Prettier for strict TypeScript in `.eslintrc.*`, `.prettierrc*`, and `package.json` scripts.
- [x] T006 [P] Configure Jest and React Native Testing Library in `jest.config.*`, `jest.setup.ts`, and `package.json` scripts.
- [ ] T007 [P] Configure environment-safe app configuration in `app.config.ts` and `src/app/bootstrap/environment.ts`.
- [x] T008 Verify Android and iOS startup in `src/app/App.tsx`; expected outcome: both targets launch without type or dependency errors. Depends on T001-T007.

**Checkpoint**: The repository is a runnable, typed, testable Expo POC shell.

## Phase 2: Foundational Infrastructure

**Purpose**: Shared contracts and infrastructure that block all user-story work.

- [x] T009 [P] Create domain types for `Meditation`, `Collection`, `Course`, and `CourseSession` in `src/types/content.ts` based on `data-model.md`; include required `id`, required `audioUri`, and `durationSeconds > 0`.
- [x] T010 [P] Create player/progress/favorite/preference types in `src/types/persistence.ts`; implement `positionSeconds between zero and duration`, `durationSeconds > 0`, and `Favorite.contentType` as `meditation | collection`.
- [x] T011 [P] Create typed repository interfaces in `src/repositories/interfaces/repositories.ts` matching `contracts/repository-contracts.md`.
- [x] T012 [P] Create the centralized HTTP client shell in `src/services/api/axios.ts` and `src/services/api/queryClient.ts`; no endpoints or remote data may be invented.
- [x] T013 [P] Create shared error types and safe repository translation in `src/services/error/AppError.ts` and `src/services/error/errorHelpers.ts`.
- [x] T014 [P] Create the SQLite/AsyncStorage abstraction and initialization in `src/services/storage/StorageAdapter.ts` and `src/services/storage/index.ts`; use SQLite for structured POC entities and AsyncStorage only for onboarding/theme/reminder/audio preferences.
- [x] T015 [P] Implement preference storage for onboarding/theme/reminder/audio preference fields in `src/repositories/local/LocalPreferenceRepository.ts` using AsyncStorage.
- [x] T016 Create the Redux Toolkit store and provider in `src/store/store.ts` and `src/app/providers/StoreProvider.tsx`; store only shared client state. Depends on T009-T010.
- [x] T017 Create application providers for Paper, Redux, navigation, TanStack Query, and safe areas in `src/app/providers/AppProviders.tsx`; no provider may duplicate persistent entity ownership. Depends on T012-T016.
- [x] T018 [P] Create test fixtures for one short meditation and a small mock catalog in `src/repositories/mock/fixtures.ts` (depends on T009-T010).
- [x] T019 Implement mock repository contracts in `src/repositories/mock/MockMeditationRepository.ts` and `src/repositories/mock/MockCourseRepository.ts`. Depends on T011 and T018.
- [x] T020 [P] Add unit tests for model validation and safe error mapping in `tests/unit/content-models.test.ts` and `tests/unit/error-helpers.test.ts`. Depends on T009-T013.

**Checkpoint**: Feature stories may begin after shared types, providers, repositories, and storage contracts exist.

## Phase 3: Design System

**Purpose**: Create the shared visual and accessibility primitives used by every feature.

- [x] T021 [P] Create design tokens for spacing, radius, elevation, colors, typography, and motion in `src/theme/tokens.ts`.
- [x] T022 Create light and dark compatible theme mappings in `src/theme/light.ts`, `src/theme/dark.ts`, and `src/theme/provider.tsx`. Depends on T021.
- [x] T023 [P] Create a reusable app bar in `src/components/navigation/AppHeader.tsx` with accessible title/back actions.
- [x] T024 [P] Create primary/secondary/icon reusable buttons in `src/components/feedback/AppButton.tsx` and `src/components/feedback/IconButton.tsx`.
- [x] T025 [P] Create meditation and collection cards in `src/components/cards/MeditationCard.tsx` and `src/components/cards/CollectionCard.tsx`.
- [x] T026 [P] Create loading, empty, and error views in `src/components/feedback/LoadingView.tsx`, `src/components/feedback/EmptyView.tsx`, and `src/components/feedback/ErrorView.tsx`.
- [ ] T027 [P] Create text input, dialog, and bottom-sheet primitives in `src/components/feedback/AppInput.tsx`, `src/components/sheets/AppBottomSheet.tsx`, and `src/components/feedback/AppDialog.tsx`.
- [ ] T028 [P] Add component tests for shared loading/empty/error behavior and accessible controls in `tests/unit/shared-components.test.tsx`. Depends on T023-T027.
- [ ] T029 Run theme/component validation in Android and iOS; expected outcome: shared screens support adequate contrast, touch targets, light presentation, and responsive text.

**Checkpoint**: Shared visual primitives are stable before feature-screen implementation.

## Phase 4: Navigation

**Purpose**: Implement the verified tab and stack navigation map.

- [x] T030 Create route name and parameter types in `src/navigation/types.ts` for tabs, detail, collection, course, progress, and modal player routes.
- [x] T031 [P] Create the four-tab MainTab navigator in `src/navigation/MainTabNavigator.tsx` for Home, Explore, Search, and Settings.
- [x] T032 Create the root stack and player modal in `src/navigation/RootNavigator.tsx`; configure typed Back and modal dismissal behavior. Depends on T030-T031.
- [ ] T033 [P] Create optional deep-link configuration in `src/navigation/linking.ts` only for already-registered route names.
- [ ] T034 Create typed navigation helpers/hooks in `src/navigation/navigationHooks.ts` and `src/navigation/index.ts`.
- [ ] T035 Add navigation integration tests in `tests/integration/navigation.test.tsx` for tab switching, detail push, player modal dismissal, and back behavior. Depends on T032-T034.

**Checkpoint**: Navigation shell is complete and all future screens attach through typed routes.

## Phase 5: US1 - Discover and Start Meditation (Priority P0) 🎯 MVP

**Goal**: A guest can browse mock content and open a meditation detail.

**Independent Test**: Launch with mock data, open Home or Explore, select a meditation, and see the detail/play action.

### Tests

- [ ] T036 [P] [US1] Add repository contract tests for mock catalog, collection lookup, and case-insensitive search in `tests/contract/meditation-repository.test.ts`. Contract methods are exact: `getMeditations`, `getMeditation`, `getCollections`, `getCollection`, `searchMeditations`.
- [ ] T037 [P] [US1] Add integration tests for Home -> detail and Explore/Search -> collection/detail in `tests/integration/discovery-to-detail.test.tsx`.

### Implementation

- [ ] T038 [US1] Implement meditation catalog hooks in `src/features/discovery/hooks/useMeditationCatalog.ts` and `src/features/discovery/hooks/useMeditationSearch.ts`. Depends on T019 and T034.
- [x] T039 [US1] Implement Home in `src/features/home/screens/HomeScreen.tsx` using mock welcome, consistency, featured, collection, and quick-link sections.
- [x] T040 [US1] Implement Home feature cards and sections in `src/features/home/components/` using shared cards and loading/empty/error components.
- [x] T041 [US1] Implement Explore in `src/features/discovery/screens/ExploreScreen.tsx` with a two-column collection layout.
- [x] T042 [US1] Implement Search in `src/features/discovery/screens/SearchScreen.tsx` with initial prompt, clearing, `Packs` and `Tracks` result groups, and no-result state.
- [x] T043 [US1] Implement collection details in `src/features/discovery/screens/CollectionDetailScreen.tsx` using typed `collectionId` navigation parameters.
- [x] T044 [US1] Implement meditation details in `src/features/discovery/screens/MeditationDetailScreen.tsx` with required title, description, artwork, duration, and optional narrator.
- [x] T045 [US1] Wire Home, Explore, Search, collection, and detail routes in `src/navigation/RootNavigator.tsx` and each feature screen. Depends on T030-T044.
- [ ] T046 [US1] Add loading, empty, missing-content, and audio-unavailable detail states in `src/features/discovery/screens/MeditationDetailScreen.tsx` and shared feedback components.

**Checkpoint**: US1 discovery and detail flow is complete and independently testable.

## Phase 6: US2 - Control and Resume Audio (Priority P0) 🎯 MVP

**Goal**: The user has one reliable full-screen player with seek, skip, pause/resume, completion, and saved position.

**Independent Test**: Start a short mock audio item, pause, seek, skip, close, reopen, resume, and start a second item without overlap.

### Tests

- [ ] T047 [P] [US2] Add seek/skip/snapshot unit tests in `tests/unit/player-controller.test.ts`; clamp position to `0` and `durationSeconds`, and preserve integer-second values.
- [ ] T048 [P] [US2] Add player lifecycle mock tests in `tests/unit/audio-service.test.ts` for load, play, pause, stop, seek, completion, interruption, and invalid source.
- [ ] T049 [P] [US2] Add integration tests for detail -> player -> close -> resume -> second item in `tests/integration/audio-player.test.tsx`.

### Implementation

- [ ] T050 [US2] Implement the typed native audio adapter contract in `src/services/audio/AudioPlaybackContract.ts` from `contracts/repository-contracts.md`.
- [ ] T051 [US2] Configure SDK 58 `expo-audio` in `src/services/audio/ExpoAudioAdapter.ts` and `app.json` with background playback enabled; verify Expo Go limitations and development-build/background behavior before implementation.
- [ ] T052 [US2] Implement the singleton `AudioPlaybackService` in `src/services/audio/AudioPlaybackService.ts`; exactly one native player instance owns load/play/pause/seek/skip/stop.
- [x] T053 [US2] Implement player Redux state in `src/features/player/store/playerSlice.ts` with status `idle | loading | ready | playing | paused | buffering | completed | error | interrupted`.
- [ ] T054 [US2] Implement the `useAudioPlayer` controller hook in `src/features/player/hooks/useAudioPlayer.ts`; UI must use this hook and never native player types.
- [x] T055 [US2] Implement the full-screen player screen in `src/features/player/screens/PlayerScreen.tsx` with artwork, title, position/duration, play/pause, and +/-15-second controls.
- [x] T056 [US2] Implement player speed/repeat/bottom-sheet controls in `src/features/player/components/SpeedSheet.tsx`, `RepeatSheet.tsx`, and `src/features/player/hooks/usePlayerOptions.ts`.
- [x] T057 [US2] Implement position persistence hooks/repository calls in `src/features/player/hooks/usePlaybackPersistence.ts`; persist bounded updates and pause/close/background snapshots.
- [x] T058 [US2] Implement exclusive playback replacement in `src/services/audio/AudioPlaybackService.ts`; starting a second item stops the first before load.
- [x] T059 [US2] Implement loading, audio error, interruption, and completion states in `src/features/player/screens/PlayerScreen.tsx` and `src/features/player/components/PlayerStatus.tsx`.
- [x] T060 [US2] Register the player modal in `src/navigation/RootNavigator.tsx` and wire detail/course/play entry points to `meditationId` plus optional `positionSeconds`.
- [ ] T061 [US2] Verify real-device Android/iOS background behavior and document POC lock-screen limitations in `specs/001-meditation-poc/research.md`.

**Checkpoint**: US2 is a single-instance, resumable, error-safe player and is independently testable.

## Phase 7: US3 - Track Local Progress (Priority P1)

**Goal**: Completing playback creates exactly one history entry and updates basic progress.

**Independent Test**: Complete a short test item, restart, open History/Progress, and verify one entry and duration.

### Tests

- [ ] T062 [P] [US3] Add unit tests for 100% completion and deduplication in `tests/unit/progress-repository.test.ts`; `positionSeconds` may range only from zero to duration.
- [ ] T063 [P] [US3] Add integration tests for player completion -> history/restart in `tests/integration/progress-completion.test.tsx`.

### Implementation

- [x] T064 [US3] Implement the local progress/history repository in `src/repositories/local/LocalProgressRepository.ts` using `expo-sqlite` for structured `SessionProgress` and `HistoryEntry` records, with `savePosition`, `complete(playbackId...)`, `getHistory`, and `getDailySummary`.
- [x] T065 [US3] Implement completion once in `src/features/player/services/CompletionCoordinator.ts`; completion requires position reaching duration and deduplicates `playbackId`.
- [x] T066 [US3] Implement a completion screen in `src/features/progress/screens/CompletionScreen.tsx` and route it after confirmed completion.
- [x] T067 [US3] Implement Progress/History UI in `src/features/progress/screens/ProgressScreen.tsx` and `src/features/progress/screens/HistoryScreen.tsx`.
- [ ] T068 [US3] Implement daily/total summary hooks in `src/features/progress/hooks/useProgress.ts`.
- [x] T069 [US3] Wire completion and progress routes in `src/navigation/RootNavigator.tsx` and Home consistency navigation.
- [ ] T070 [US3] Implement persistence failure fallback in `src/features/progress/hooks/useProgress.ts`; keep in-memory session usability and show a safe recoverable error.

**Checkpoint**: US3 creates exactly one completion entry and remains correct after restart.

## Phase 8: US4 - Save and Reopen Favorites (Priority P1)

**Goal**: A guest can save, retain, filter, open, and remove favorites locally.

**Independent Test**: Favorite a meditation, restart, find it under Favorites, open it, and remove it.

### Tests

- [ ] T071 [P] [US4] Add repository tests in `tests/unit/favorite-repository.test.ts` for add/remove, `contentType`, and persistence across repository initialization.
- [ ] T072 [P] [US4] Add integration tests in `tests/integration/favorites.test.tsx` for detail toggle, Favorites list, open, remove, and empty state.

### Implementation

- [x] T073 [US4] Implement local favorites repository in `src/repositories/local/LocalFavoriteRepository.ts` using `expo-sqlite` for structured `Favorite` records.
- [ ] T074 [US4] Implement `useFavorites` and `useFavoriteStatus` hooks in `src/features/favorites/hooks/useFavorites.ts`.
- [x] T075 [US4] Add favorite controls to `src/features/discovery/screens/MeditationDetailScreen.tsx` and collection/detail components.
- [ ] T076 [US4] Implement All/Tracks/Packs filtering in `src/features/favorites/screens/FavoritesScreen.tsx`.
- [x] T077 [US4] Add Favorites routes and Home entry in `src/navigation/RootNavigator.tsx` and `src/features/home/screens/HomeScreen.tsx`.

**Checkpoint**: US4 favorites survive restart and show verified-style empty/filter states.

## Phase 9: US5 - Explore Courses (Priority P1)

**Goal**: Users can browse a mock course, start ordered sessions, and resume course progress.

**Independent Test**: Open a mock course, start first/second ordered sessions, complete or pause, and verify resume state.

### Tests

- [ ] T078 [P] [US5] Add unit tests in `tests/unit/course-repository.test.ts` for positive session `order` and next-session/resume selection.
- [ ] T079 [P] [US5] Add integration tests in `tests/integration/course-flow.test.tsx` for course -> session -> player -> resume.

### Implementation

- [x] T080 [US5] Implement mock course fixture data in `src/repositories/mock/fixtures.ts` and course repository behavior in `src/repositories/mock/MockCourseRepository.ts`.
- [x] T081 [US5] Implement local course progress repository behavior in `src/repositories/local/LocalCourseProgressRepository.ts` using `expo-sqlite`.
- [ ] T082 [US5] Implement course hooks in `src/features/courses/hooks/useCourses.ts` and `useCourseProgress`.
- [x] T083 [US5] Implement course overview/session list UI in `src/features/courses/screens/CourseDetailScreen.tsx` and `src/features/courses/components/CourseSessionRow.tsx`.
- [x] T084 [US5] Wire course/session routes and player entry parameters in `src/navigation/RootNavigator.tsx`.
- [x] T085 [US5] Add course not-started/in-progress/completed and unavailable states in `src/features/courses/screens/CourseDetailScreen.tsx`.

**Checkpoint**: US5 provides ordered local course navigation and resumable sessions.

## Phase 10: Onboarding and Guest Preferences

**Purpose**: Preserve the guest-first POC onboarding and preferences; local profile/session behavior is added in MVP Extension Phase 1.

- [x] T086 [P] Implement onboarding screens in `src/features/onboarding/screens/WelcomeScreen.tsx`, `IntroScreen.tsx`, and `OnboardingCompleteScreen.tsx`.
- [x] T087 [P] Implement onboarding persistence/hooks in `src/features/onboarding/hooks/useOnboarding.ts` and `LocalPreferenceRepository.ts`.
- [x] T088 Create guest root gating in `src/navigation/RootNavigator.tsx` so onboarding runs until completed/skipped, then Home. Depends on T086-T087.
- [x] T089 [P] Implement Settings UI in `src/features/settings/screens/SettingsScreen.tsx` for theme, app info, and approved preferences only.
- [x] T090 [P] Implement theme preference in `src/features/settings/hooks/useThemePreference.ts` and update `src/theme/provider.tsx`.
- [ ] T091 [P] Add onboarding/settings integration tests in `tests/integration/onboarding-settings.test.tsx` for skip, completion persistence, and restart.

**Checkpoint**: Guest-first onboarding and settings persist locally.

## Phase 11: Deferred P2 Optional Features

**Purpose**: Implement optional features only after core P0/P1 acceptance and explicit compatibility checks.

- [ ] T094 [P] Implement notification permission/scheduling service in `src/services/notifications/ReminderService.ts` after Expo-compatible SDK verification.
- [ ] T095 Implement reminder enable/disable/time UI in `src/features/reminders/screens/ReminderSettingsScreen.tsx`; denied permission keeps reminder disabled with explanation.
- [ ] T096 [P] Implement download/storage contract in `src/services/storage/DownloadStorage.ts` only if offline playback is approved.
- [ ] T097 Implement downloads UI and delete/offline states in `src/features/downloads/screens/DownloadsScreen.tsx`.
- [ ] T098 Add optional-feature contract/permission tests in `tests/integration/optional-features.test.tsx`; denied permission and storage failure must remain recoverable.

Breathing is P1 MVP scope and is planned in MVP Extension Phase 8 below (the earlier optional placeholders T092-T093 are retired). Local profile/session work is not backend authentication; no passwords or credentials are stored.

**Checkpoint**: Optional features do not block or alter the core POC.

## Phase 12: Quality and Cross-Cutting Validation

**Purpose**: Validate accessibility, performance, platform behavior, and the complete POC journey.

- [ ] T100 [P] Add API/storage repository contract test harnesses in `tests/contract/` for every repository interface.
- [ ] T101 [P] Add player interruption and background lifecycle smoke tests in `tests/integration/audio-platform.test.ts`.
- [ ] T102 [P] Add accessibility validation tests for labels, roles, contrast, and touch targets in `tests/unit/accessibility.test.tsx`.
- [ ] T103 [P] Add list/image rendering performance checks in `tests/integration/performance.test.tsx` for mock catalog scrolling and startup.
- [ ] T104 Add Android Maestro flow for Discover -> detail -> player -> completion -> Progress in `research/maestro/flows/mvp-discover-progress.yaml`; cover search, category/duration filters, recent plays, and completed history.
- [ ] T105 Add Android Maestro flow for Favorites and course progress in `research/maestro/flows/mvp-favorites-course.yaml`; cover collection/track filters, removal, empty state, and owner persistence.
- [ ] T106 Execute the updated quickstart validation in `specs/001-meditation-poc/quickstart.md` on an Android development build; Expo Go is foreground-only evidence.
- [ ] T107 Execute iOS development-build device smoke validation for navigation, background audio, lock-screen controls, interruptions, timer/fade, persistence, and completion.
- [ ] T108 Run `npx expo install --check`, lint, type-check, unit tests, integration tests, and Android build checks from `package.json`; resolve only task-related failures.
- [ ] T109 Complete final MVP scope review against `specs/001-meditation-poc/spec.md`; document remaining P2 items and platform limitations in `specs/001-meditation-poc/plan.md`.

**Checkpoint**: Existing POC journeys and selected cross-cutting checks are validated; MVP extensions are tracked below.

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 setup: no dependencies.
- Phase 2 foundation: depends on Phase 1.
- Phases 3-4 design/navigation: depend on Phase 2 and may proceed in parallel after shared providers exist.
- Phase 5 US1 discovery: depends on Phases 2-4.
- Phase 6 US2 player: depends on Phase 2 and navigation; it should precede US3.
- Phase 7 US3 progress: depends on US2 completion events.
- Phases 8-9 US4/US5: depend on foundation/navigation; US5 also depends on mock course repository and player entry.
- Phase 10 onboarding/settings: depends on foundation and navigation.
- Phase 11 optional: depends on core P0/P1 acceptance and explicit approval.
- Phase 12 quality: depends on all selected P0/P1 stories.

### User Story Dependencies

- **US1**: Discovery/detail foundation; no dependency on US2 beyond the Play route being present.
- **US2**: Requires US1 detail route and foundational player contracts; no dependency on progress UI.
- **US3**: Requires US2 completion events and local storage.
- **US4**: Requires US1 detail and local storage; independent of US2/US3.
- **US5**: Requires US1 catalog patterns and US2 player route; course progress integrates US3.

## Parallel Opportunities

- Phase 1 T003-T007 can run in separate files after T001 dependency decisions are stable.
- Phase 2 T009-T015 can run in parallel once domain names are fixed.
- Phase 3 shared components T023-T027 can run in parallel after T021-T022.
- Phase 4 navigation T031/T033/T034 can run in parallel after route names in T030.
- US1 catalog hooks, detail UI, and search UI should use stable repository contracts first; T038-T044 are separate feature files.
- US2 player contract and UI types T050/T053/T055 can be created in parallel after T047-T049; native adapter T051 precedes T052.
- US3 progress repository and UI T064/T067 can proceed in parallel after completion event contract T065 is stable.
- US4 favorites repository and Favorites UI T073/T076 can proceed in parallel after T071/T074.
- US5 course repository and UI T080/T083 can proceed in parallel after entity contracts T078/T082.

## Parallel Example: Core MVP

```text
After T019/T030/T032 stabilize:
- T039 Home screen
- T041 Explore screen
- T042 Search screen
- T050 Player contract
- T053 Player state
- T064 Progress repository

Keep T052, T060, and T069 as integration tasks because they modify shared navigation/services.
```

## Implementation Strategy

### Original POC Delivery Scope (retained for traceability)

The original POC target was Phases 1-4, US1 (Phase 5), US2 (Phase 6), and US3 (Phase 7), demonstrating Home/Explore -> detail -> player -> completion -> Progress. The expanded MVP delivery order is in the extension section below.

### Incremental Delivery

1. Foundation and shared design/navigation.
2. US1 discovery/detail MVP slice.
3. US2 audio MVP slice.
4. US3 progress MVP slice.
5. US4 favorites and US5 courses.
6. Guest onboarding/settings.
7. Optional features and final validation.

### Parallel Team Strategy

- Team A: foundation, design, navigation.
- Team B: discovery/detail and mock catalog.
- Team C: audio adapter/service/player.
- Team D: persistence/progress/favorites.
Integration owners should merge navigation and service registration after contracts stabilize.

## Missing Decisions / Blockers

- The current verified baseline is Expo SDK 58 / React Native 0.88.1 / React 19.3.0 / TypeScript 6.0.3. T002 records the earlier POC setup; rerun the compatibility check in T108.
- Storage is resolved: SQLite owns structured and profile-scoped records; AsyncStorage retains global onboarding and supports idempotent legacy preference import.
- Background/lock-screen behavior requires real Android/iOS verification in T061 and T101.
- Local profiles, guest mode, Sleep, Discover extensions, and breathing are included in the expanded MVP below. Backend authentication, downloads, and reminders remain deferred.
- The implementation audit found source/task drift, including a screen-owned audio player despite checked service tasks. Preserve historical checked statuses, but use the corrective MVP tasks below as the execution authority for the missing services.

## Notes

- Every implementation task has an exact path or explicitly shared path.
- No task invents API endpoints or protected reference assets.
- Optional P2 tasks must not delay P0/P1 core validation.
- Run tests after each story checkpoint and rerun quickstart validation before MVP delivery.

---

# MVP Extension Tasks

The POC checklist above remains the implementation baseline; completed statuses are preserved. These nine extension phases add only missing or extended functionality, follow the updated specification and plan, and reference existing task IDs where they extend POC work.

## MVP Extension Phase 1: Local Login, Guest Mode, and Profile (Priority P0; US6)

**Goal**: A user can continue as guest, create/select/edit a local profile, persist preferences, and log out without credentials or data loss.

**Independent Test**: Create a profile, edit its display name and preference, restart and select it, log out, continue as guest, and verify guest/profile records remain isolated.

- [x] T110 [US6] Add transactional SQLite schema versioning and migrate existing favorites, progress, history, and course-progress rows to owner `guest` without dropping unrecognized data in `src/services/storage/migrations.ts` and `src/services/storage/index.ts`; implement the owner-scoped structures defined in `data-model.md` and set `PRAGMA user_version` only after successful migration. Depends on T014.
- [ ] T111 [P] [US6] Add migration tests for an unversioned POC database, guest-owned legacy records, rollback, and idempotent retry in `tests/integration/storage-migration.test.ts`; use `data-model.md` as the migration contract.
- [x] T112 [US6] Implement local profile creation/list/update with trimmed non-empty display names and generated local IDs in `src/repositories/local/LocalProfileRepository.ts`; do not add credentials. Depends on T110.
- [x] T113 [US6] Implement persisted active local session selection, guest continuation, and logout-to-null behavior in `src/repositories/local/LocalSessionRepository.ts`. Depends on T110 and T112.
- [x] T114 [US6] Extend profile preferences and idempotently import legacy theme/audio settings to guest while keeping onboarding global in `src/repositories/local/LocalPreferenceRepository.ts`; retain the legacy value until import succeeds. Depends on T110.
- [x] T115 [US6] Hydrate the active owner and session loading/error state through `src/features/profile/store/sessionSlice.ts` and `src/services/sessionBootstrap.ts`; storage failures must not silently become guest mode. Depends on T113.
- [x] T116 [US6] Implement the local profile selector/login-entry screen with Continue as Guest, saved profiles, loading, empty, and recoverable error states in `src/features/profile/screens/ProfileEntryScreen.tsx`; do not request or store a password. Depends on T112-T115.
- [x] T117 [US6] Implement create-profile and edit-display-name interactions with validation and accessible feedback in `src/features/profile/screens/CreateProfileScreen.tsx` and `src/features/profile/screens/EditProfileScreen.tsx`. Depends on T112.
- [x] T118 [US6] Implement profile settings, persisted preferences, and logout confirmation in `src/features/profile/screens/ProfileSettingsScreen.tsx`; preserve the local profile and its records after logout. Depends on T113 and T114.
- [x] T119 [US6] Add typed profile routes and root session gating in `src/navigation/types.ts` and `src/navigation/RootNavigator.tsx`; retain existing onboarding behavior and require explicit guest/profile selection after logout. Depends on T115-T118 and existing T030/T032.
- [ ] T120 [US6] Add profile/session integration tests for guest continuation, profile creation/selection/edit, restart restoration, logout, and owner isolation in `tests/integration/profile-session.test.tsx`.

**Checkpoint**: Guest and profile sessions persist across restart, remain isolated, and never rely on backend authentication.

**Phase 1 implementation note (2026-11-28)**: Implementation tasks T110 and T112-T119 are complete. T111 and T120 remain unchecked because the implementation prompt explicitly prohibits adding or modifying test cases; database migration retry/rollback and profile-flow isolation therefore still require later manual/device validation.

## MVP Extension Phase 2: Sleep Library and Sleep Content (Priority P0; US7)

**Goal**: Sleep categories contain correctly typed, playable sleep meditations, music, and ambient sounds with verified asset rights.

**Independent Test**: Open Sleep, browse each available category, inspect content details, and verify unavailable or unlicensed assets are not presented as playable.

- [ ] T121 [P] [US7] Verify the source, creator, exact license/version, attribution, retrieval date, and app redistribution rights for each bundled Sleep asset; add playable licensed entries for rain, ocean, forest, wind, white noise, Sleep music, and Sleep meditation in `src/assets/ASSET_MANIFEST.md`, and exclude any unverified file.
- [x] T122 [US7] Extend content types and repository contracts for Sleep categories and playable kinds `sleep_meditation`, `sleep_music`, and `ambient_sound`, including source and loop metadata, in `src/types/content.ts` and `src/repositories/interfaces/repositories.ts`. Depends on T009 and T011.
- [x] T123 [US7] Add categorized Sleep fixtures that reference only verified manifest assets in `src/repositories/mock/fixtures.ts`. Depends on T121 and T122. (Entries without cleared audio remain explicitly unavailable.)
- [x] T124 [US7] Implement mock Sleep category/content lookup with explicit unavailable-content results in `src/repositories/mock/MockSleepRepository.ts`; keep the local mock repository as the MVP source. Depends on T123.
- [x] T125 [US7] Implement the Sleep library and category screens using existing cards, theme tokens, and feedback components in `src/features/sleep/screens/SleepLibraryScreen.tsx` and `src/features/sleep/screens/SleepCategoryScreen.tsx`. Depends on T124.
- [x] T126 [US7] Implement Sleep content details with content type, duration, artwork, play action, unavailable state, and accessible labels in `src/features/sleep/screens/SleepDetailScreen.tsx`. Depends on T124. (Play is intentionally disabled until the audio phase.)
- [x] T127 [US7] Register typed Sleep library/category/detail routes and a Home entry without adding a new tab or redesigning navigation in `src/navigation/types.ts`, `src/navigation/RootNavigator.tsx`, and `src/features/home/screens/HomeScreen.tsx`. Depends on T125-T126 and existing T030/T032.
- [ ] T128 [P] [US7] Add catalog tests for Sleep category/content mapping, content kinds, missing assets, and empty categories in `tests/unit/sleep-catalog.test.ts`; use the licensed asset manifest as fixture authority. Depends on T124.

**Checkpoint**: Sleep categories and details are browsable, with unsupported audio shown as unavailable. Required licensed sources for all categories and catalog tests remain outstanding; Phase 3 playback has not started.

**Phase 2 implementation note (2026-11-28)**: T122-T127 are complete. T121 remains unchecked because the current bundled audio does not include individually verified sources for all required Sleep types; the uncertain Google rain asset is excluded and missing sources are marked unavailable. T128 remains unchecked under the prompt's no-tests restriction. Sleep browsing uses local mock fixtures, the existing theme and local Unsplash artwork. Playback controls are disabled pending Phase 3.

## MVP Extension Phase 3: Sleep Audio Engine and Background Playback (Priority P0; US2/US7)

**Goal**: Meditation and Sleep use one service-owned native player that survives player-screen unmount and exposes supported background controls.

**Independent Test**: Start meditation and Sleep audio, pause/seek/resume, background the app, use lock-screen controls where supported, interrupt playback, and verify a second item replaces the first without overlap.

- [x] T129 [P] [US7] Add the SDK-compatible `expo-dev-client` as development-only tooling for app-specific native validation in `package.json` and `package-lock.json`; do not add it as a product runtime feature.
- [ ] T130 [P] [US7] Configure the `expo-audio` plugin in `app.json` for background playback and explicitly set `recordAudioAndroid: false`, `microphonePermission: false`, and `enableBackgroundRecording: false`; retain playback service configuration and verify the generated Android/iOS permissions in an app-specific development build. Depends on SDK 58 compatibility evidence in `dependency-compatibility.md`.
- [x] T131 [US2] Reconcile pending T052/T054 and the historically checked T058 against the audit: implement the actual single-owner `AudioPlaybackService` and typed `ExpoAudioAdapter` in `src/services/audio/AudioPlaybackService.ts` and `src/services/audio/ExpoAudioAdapter.ts`, using installed SDK 58 `expo-audio` APIs and explicit player release. Depends on T129-T130.
- [x] T132 [US2] Route existing meditation and Sleep player controls through `src/features/player/hooks/useAudioPlayer.ts` and `src/features/player/screens/PlayerScreen.tsx`; preserve seek, supported volume, speed, repeat/ambient looping, resume snapshots, status, and exclusive replacement without screen-owned native player instances. Depends on T131 and existing T053-T060.
- [ ] T133 [US7] Add supported lock-screen metadata, remote play/pause/seek handling, and background playback activation to `src/services/audio/ExpoAudioAdapter.ts` and `src/services/audio/AudioPlaybackService.ts`; handle the SDK 58 Android media-notification permission path where required and recover cleanly when declined. Depends on T131.
- [ ] T134 [US7] Handle audio interruptions, headphone disconnect, foreground/background reconciliation, and Android playback lifecycle in `src/services/audio/AudioPlaybackService.ts`; expose recoverable interrupted/error state through the existing player hook and screen. Depends on T131-T133.
- [ ] T135 [US6] Stop and flush playback under its captured owner before profile switch/logout, and reject stale-owner persistence writes in `src/features/profile/hooks/useProfileSession.ts` and `src/services/audio/AudioPlaybackService.ts`. Depends on T113 and T131.

**Checkpoint**: One player instance supports meditation and Sleep; background claims remain gated on development-build device evidence, not Expo Go.

**Phase 3 implementation note (2026-11-28)**: T129, T131, and T132 are complete in source. The selected runtime is the existing SDK 58 `expo-audio ~58.0.12`; `expo-dev-client ~58.0.22` is installed for validation. The first native prebuild exposed an invalid `app.json` icon path (`assets/app-icon.png`); it now points to the existing `assets/icon.png` and `assets/android-icon-foreground.png`. Android prebuild and the Android JS export pass. Android generated configuration includes the media service/permissions, notification permission, and no microphone recording permission. T130 and T133-T134 remain unchecked because a compiled development build and physical-device background/notification/lock-screen verification have not run. T135's captured-owner stop/flush is implemented for meditation positions; durable Sleep resume/timer snapshots remain Phase 4 work, so T135 stays open. The Phase 3 prompt prohibits tests; none were added or run. The local Gradle build could not run because this Windows environment has no JDK/`JAVA_HOME`; iOS prebuild requires macOS/Linux.

## MVP Extension Phase 4: Sleep Timer, Fade-Out, and Lifecycle Handling (Priority P0; US7)

**Goal**: Preset/custom timers use deadlines, survive supported backgrounding, fade over 30 seconds, and stop without falsely completing a session.

**Independent Test**: Exercise 15/30/45/60-minute and valid custom timers; pause/resume/cancel, background and return, then verify the fade and stop behavior plus no-completion history.

- [ ] T136 [US7] Implement a deadline-based Sleep timer state machine with idle/running/paused/fading/stopped transitions in `src/services/audio/SleepTimerController.ts`; derive remaining time from a clock, not interval tick counts, return to idle on cancel, and define custom duration as 1-180 whole minutes. Depends on T131.
- [ ] T137 [US7] Implement owner-scoped Sleep playback snapshot persistence for content, position, state, timer duration, remaining duration/deadline, and update time in `src/repositories/local/LocalSleepPlaybackRepository.ts`; never auto-start restored playback. Depends on T110 and T136.
- [ ] T138 [US7] Connect timer expiry to the audio service for a linear 30-second fade and stop; paused playback stops immediately, timer stops never emit meditation completion, and timer pause/resume follows playback state in `src/services/audio/AudioPlaybackService.ts`. Depends on T136-T137.
- [ ] T139 [US7] Add accessible timer controls for 15, 30, 45, 60 minutes and validated custom duration in `src/features/player/components/SleepTimerSheet.tsx` and `src/features/player/screens/PlayerScreen.tsx`; show remaining time and timer state. Depends on T138.
- [ ] T140 [US7] Reconcile persisted timer deadlines and native player state on app foreground/process restoration in `src/services/audio/AudioPlaybackService.ts` and `src/features/player/hooks/useAudioPlayer.ts`; expired/restored snapshots remain stopped or paused and never autoplay. Depends on T137-T139.
- [ ] T141 [P] [US7] Add deterministic timer/fade tests with an injected clock for deadline accuracy, pause/resume/cancel, expiry, 30-second volume ramp, and immediate stop when already paused in `tests/unit/sleep-timer.test.ts`. Depends on T136-T138.

**Checkpoint**: Timer expiry fades and stops reliably on supported builds, while process restart never unexpectedly starts audio.

## MVP Extension Phase 5: Discover, Search, and Filtering (Priority P0; US1)

**Goal**: Existing Discover/Search supports categories, combined duration filters, clear/reset, and truthful loading/empty/error states.

**Independent Test**: Search by text, combine and clear category/duration filters, test exact duration boundaries, and verify no-results and empty-catalog states.

- [ ] T142 [US1] Extend the existing catalog hooks from T038 and mock repository with category and duration-bucket filtering in `src/repositories/interfaces/repositories.ts`, `src/repositories/mock/MockMeditationRepository.ts`, and `src/features/discovery/hooks/useMeditationCatalog.ts`; combine filters locally without adding a backend.
- [ ] T143 [US1] Extend the existing Explore/Search screens with accessible category and duration controls, active-filter clearing, and loading/empty/no-results/error states in `src/features/discovery/screens/ExploreScreen.tsx` and `src/features/discovery/screens/SearchScreen.tsx`; preserve current search behavior and visual style. Depends on T142.
- [ ] T144 [P] [US1] Add unit tests for query normalization, category/duration combinations, exact 10- and 20-minute boundaries, and clearing filters in `tests/unit/discovery-filters.test.ts`.
- [ ] T145 [US1] Add Search/Explore integration tests for filter interactions, empty catalog, no results, loading, and recoverable errors in `tests/integration/discovery-search.test.tsx`.

**Checkpoint**: Discovery filters compose correctly with existing local text search and provide accessible empty and failure states.

## MVP Extension Phase 6: Favorites and Recently Played (Priority P1 Favorites; P0 Recently Played; US4/US1)

**Goal**: Favorites support tracks and collections per owner; recently played shows the ten latest distinct explicit starts.

**Independent Test**: Favorite a track and collection, restart, filter/open/remove them, then play repeated items and verify recent ordering, uniqueness, and owner isolation.

- [ ] T146 [US4] Extend the existing T073 local favorite repository to use explicit `ownerId` and retain the composite content identity for meditation/collection records in `src/repositories/local/LocalFavoriteRepository.ts` and `src/repositories/interfaces/repositories.ts`; do not delete references to unavailable content. Depends on T110.
- [ ] T147 [US4] Extend T074/T076 Favorites hooks and screen with accessible All/Tracks/Packs filters, collection cards, remove/open actions, focus refresh, and loading/empty/error states in `src/features/favorites/hooks/useFavorites.ts` and `src/features/favorites/screens/FavoritesScreen.tsx`. Depends on T146.
- [ ] T148 [US4] Complete collection favorite toggles and graceful unavailable-content removal in `src/features/discovery/screens/CollectionDetailScreen.tsx` and `src/features/favorites/screens/FavoritesScreen.tsx`. Depends on T146-T147.
- [ ] T149 [US1] Implement owner-scoped recent-play recording at explicit playback start, updating repeats and retaining at most ten distinct items in `src/repositories/local/LocalRecentPlayRepository.ts` and `src/repositories/interfaces/repositories.ts`; do not write on player-status polling. Depends on T110 and T131.
- [ ] T150 [US1] Add a Recently Played section/list to existing Home and Discover surfaces using the recent-play repository and shared cards in `src/features/home/screens/HomeScreen.tsx` and `src/features/discovery/screens/SearchScreen.tsx`. Depends on T149.
- [ ] T151 [P] [US4] Add favorite repository/UI tests for add/remove, owner isolation, All/Tracks/Packs, refocus refresh, unavailable content, and persisted empty states in `tests/unit/favorite-repository.test.ts` and `tests/integration/favorites.test.tsx`.
- [ ] T152 [P] [US1] Add recent-play repository tests for explicit-start recording, ten-item limit, repeated-item update ordering, owner isolation, and no status-poll reordering in `tests/unit/recent-play-repository.test.ts`.

**Checkpoint**: Favorites and recent plays survive restart, remain owner-scoped, and handle deleted content without crashing.

## MVP Extension Phase 7: Progress, History, and Streaks (Priority P1; US3)

**Goal**: Progress is derived from completed meditation practice, with correct lifetime totals, device-local activity dates, streaks, and resumable incomplete sessions.

**Independent Test**: Complete the same meditation twice, stop another before completion, then verify both completions count separately, the activity date counts once toward streak, and incomplete playback earns no credit.

- [ ] T153 [US3] Extend the existing T064 progress repository with explicit owner-scoped reads/writes and transactionally idempotent completion by playback ID in `src/repositories/local/LocalProgressRepository.ts` and `src/repositories/interfaces/repositories.ts`; preserve incomplete positions. Depends on T110.
- [ ] T154 [US3] Implement total duration, daily activity, history grouping, and streak calculation in `src/features/progress/services/progressSummary.ts` and `src/features/progress/hooks/useProgress.ts`; use distinct device-local completion dates, count backward from today or yesterday, and return zero otherwise. Depends on T153.
- [ ] T155 [US3] Extend the existing Progress/History screens with accessible lifetime-duration, daily-activity, streak, and date-based history summaries plus loading/empty/error states in `src/features/progress/screens/ProgressScreen.tsx` and `src/features/progress/screens/HistoryScreen.tsx`. Depends on T154.
- [ ] T156 [US3] Reconcile the historically checked T065 completion-coordinator task with the audited source: ensure only 100%-complete meditation and Sleep meditation create one completion; incomplete, Sleep music, ambient audio, and timer-stopped playback never earn meditation credit in `src/features/player/services/CompletionCoordinator.ts` and `src/services/audio/AudioPlaybackService.ts`. Depends on T131 and T153.
- [ ] T157 [P] [US3] Add tests for duplicate playback IDs, repeated distinct completions, incomplete/timer-stopped sessions, lifetime totals, local activity dates, today/yesterday streak rules, and date boundaries in `tests/unit/progress-summary.test.ts` and `tests/integration/progress-history.test.tsx`.
- [ ] T158 [US5] Scope existing course progress to explicit owners and connect the repository to course hooks without changing ordered-session behavior in `src/repositories/local/LocalCourseProgressRepository.ts` and `src/features/courses/hooks/useCourses.ts`; migrate legacy rows to guest. Depends on T110 and existing T081/T082.

**Checkpoint**: Repeated completed sessions count independently, streak days count once per local date, and incomplete sessions remain resumable without progress credit.

## MVP Extension Phase 8: Breathing Exercises (Priority P1; US8)

**Goal**: Guided Box and Relax breathing sessions have configurable duration, phase cues, animation, pause/resume/stop, and separate completion records.

**Independent Test**: Complete a short session, pause/resume another within a phase, stop a third early, and verify only the completed session is recorded without changing meditation history.

- [ ] T159 [US8] Replace retired optional placeholder T092 with a pure elapsed-time breathing engine and typed Box/Relax patterns in `src/features/breathing/services/BreathingEngine.ts` and `src/features/breathing/types.ts`; Box is 4s inhale/4s hold/4s exhale/4s post-exhale hold and Relax is 4s inhale/2s hold/6s exhale/no post-exhale hold. Support 1/3/5/10-minute presets and custom 1-30 whole-minute duration. Depends on T010.
- [ ] T160 [P] [US8] Add deterministic engine tests for inhale/hold/exhale order, phase duration, configured session duration, pause/resume without drift, and early stop in `tests/unit/breathing-engine.test.ts`.
- [ ] T161 [US8] Implement the breathing timer hook with monotonic elapsed-time calculations, start/pause/resume/stop, and background pause behavior in `src/features/breathing/hooks/useBreathingTimer.ts`. Depends on T159.
- [ ] T162 [US8] Replace retired optional placeholder T093 with an animated breathing circle, phase text cues, duration and pattern controls, reduced-motion support, accessible pause/resume/stop, and no medical claims in `src/features/breathing/screens/BreathingScreen.tsx` and `src/features/breathing/components/`.
- [ ] T163 [US8] Persist only fully completed breathing sessions separately from meditation history and totals in `src/repositories/local/LocalBreathingRepository.ts`; scope rows by active owner and persist selected pattern/duration preferences through `src/repositories/local/LocalPreferenceRepository.ts`. Depends on T110 and T159.
- [ ] T164 [US8] Register typed breathing navigation and an entry point using existing navigation and Home patterns in `src/navigation/types.ts`, `src/navigation/RootNavigator.tsx`, and `src/features/home/screens/HomeScreen.tsx`; return to the originating route after a session. Depends on T162.
- [ ] T165 [US8] Add breathing screen integration tests for pattern selection, accessible phase cues, pause/resume, completion, early stop, and owner-scoped persistence in `tests/integration/breathing-session.test.tsx`.

**Checkpoint**: Breathing timing is independent of audio, early stops do not create completions, and reduced-motion/accessibility behavior is supported.

## MVP Extension Phase 9: Integration, Regression, and Quality Validation (Priority P0/P1)

**Purpose**: Prove the new journeys work together, preserve POC behavior, and validate native audio/asset claims on supported devices.

**Independent Test**: Run all Maestro flows on an Android development build, complete the updated quickstart on Android/iOS development builds, and pass repository checks without regressions.

- [ ] T166 [P] Add a Maestro end-to-end flow for profile creation/edit, restart selection, guest continuation, logout, and owner isolation in `research/maestro/flows/mvp-profile.yaml`.
- [ ] T167 [P] Add a Maestro end-to-end flow for Sleep categories, playback controls, a 1-minute custom timer, expiry state, and no completion credit in `research/maestro/flows/mvp-sleep.yaml`.
- [ ] T168 [P] Add a Maestro end-to-end flow for breathing pattern selection, pause/resume, full completion, and early stop in `research/maestro/flows/mvp-breathing.yaml`.
- [ ] T169 Verify Maestro CLI/device prerequisites, execute T104/T105 and T166-T168, and record flow commands, preconditions, and outcomes in `research/maestro/README.md`; surface any unavailable flow or device instead of reporting a false pass.
- [ ] T170 Execute background/locked playback, lock-screen controls, interruptions, timer pause/resume, fade, and process-restoration checks on Android and iOS development builds; record device/build results and limitations in `specs/001-meditation-poc/quickstart.md`. Expo Go and simulator-only results do not satisfy this task.
- [ ] T171 Run the full validation commands from `package.json` and the updated quickstart; review accessibility, owner isolation, migration rollback, asset licenses, and POC regression results, then record remaining P2/platform limitations in `specs/001-meditation-poc/plan.md`.

### Dependencies and Execution Order

- **MVP Phase 1 (US6)**: Depends on the existing SQLite/storage foundation T014 and navigation types T030/T032. It establishes profile ownership and guest migration.
- **MVP Phase 2 (US7)**: Depends on existing content/repository contracts T009/T011 and verified asset rights; it can start after Phase 1's schema is stable.
- **MVP Phase 3 (US2/US7)**: Depends on Phase 2 content kinds and Phase 1 owner/session behavior; it completes and verifies the audio service missing from the audited source despite historical task T058 being checked.
- **MVP Phase 4 (US7)**: Depends on the single audio owner in Phase 3 and the owner-scoped snapshot schema from Phase 1.
- **MVP Phase 5 (US1)**: Depends on existing discovery hooks T038 and catalog types; it can proceed in parallel with Phases 3-4 after contracts stabilize.
- **MVP Phase 6 (US4/US1)**: Depends on Phase 1 owner migration and Phase 3 explicit playback-start events.
- **MVP Phase 7 (US3/US5)**: Depends on Phase 1 ownership and Phase 3 completion events; it extends existing T064/T065/T081/T082 work.
- **MVP Phase 8 (US8)**: Depends on owner-scoped storage from Phase 1; independent of audio, Sleep, and Discover implementation.
- **MVP Phase 9**: Depends on selected P0/P1 phases; native background acceptance requires app-specific development builds.

### Parallel Opportunities

- T111 migration tests can be authored alongside T110 against `data-model.md`; T121 asset verification can proceed independently of schema work.
- In Phase 2, T125 and T126 are separate screens once T124's repository contract is stable.
- In Phase 3, T129 and T130 can run in parallel; service tests/adapter work can be developed separately once the existing audio contract is agreed.
- In Phase 5, T144 unit tests can run alongside T142/T143; integration tests follow the screen wiring.
- In Phase 6, favorite work (T146-T148) can proceed independently from recent-play work (T149-T150); T151/T152 target separate test files.
- In Phase 8, T160 engine tests can be authored alongside T159; the breathing module does not block audio or Sleep.
- In Phase 9, T166-T168 edit separate Maestro flows and can be authored in parallel after their feature screens/routes stabilize.

### Suggested Delivery Strategy

1. Deliver the P0 slice first: MVP Phases 1-5 plus Phase 6 Recently Played (US1): local profile/guest, licensed Sleep content, shared/background audio, timer/fade, Discover/Search, and recent plays.
2. Complete P1 Favorites in Phase 6 and Phases 7-8 (Progress/history/streaks and Breathing) without delaying P0 native-device acceptance.
3. Finish with Phase 9 integration, Android/iOS development-build validation, accessibility, and license review.
4. Keep reminders and offline downloads (existing T094-T098) deferred P2; do not add backend authentication, passwords, or a new navigation tab.

### Risks and Stop Conditions

- JavaScript deadlines/fades can drift while an OS suspends the app. If real-device tests fail the timer/fade acceptance criteria, stop and request a product/architecture decision rather than claiming success from Expo Go or unit tests.
- No Sleep asset may be bundled until its individual license and redistribution rights are recorded in `src/assets/ASSET_MANIFEST.md`; the current rain asset remains excluded until verified.
- Legacy database migration must fail safely on unknown schemas and preserve the original database for recovery.
- Logout/profile switching must stop and flush audio under the previous owner before switching; never merge guest and profile records implicitly.
- Streak history is based on device-local dates; timezone history before migration cannot be reconstructed, so the migration uses the current device timezone as specified in `data-model.md`.
