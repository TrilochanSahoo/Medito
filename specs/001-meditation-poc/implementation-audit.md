# Implementation Audit: POC to MVP

**Scope:** Read-only audit of the existing app and its POC specification, plan, task list, constitution, and REA research artifacts. No application behavior has been changed.

**Validation performed:** `npm run typecheck` passes. The focused `tests/unit/player.test.ts` suite passes (2 tests). These checks do not exercise native audio, navigation flows, SQLite persistence across reinstalls, or background behavior on Android/iOS.

## Executive summary

The current app is a small, guest-first React Native/Expo POC with working mock discovery, a local audio playback path, SQLite-backed favorites and progress/history, persisted onboarding/theme preferences, and a typed tab/stack navigation structure. It is not yet a functional sleep, profile, or breathing MVP.

The architecture can support the requested scope without a redesign. The two genuine structural gaps are (1) player lifecycle is owned by `PlayerScreen` rather than the audio service/controller described by the plan, and (2) SQLite initialization has no versioned migration path or profile ownership. A unified audio owner and a safe additive migration are important before layering sleep timers, fade-out, and profile-scoped data onto the current implementation.

The POC specification is still marked Draft and explicitly defers authentication and optional breathing. The existing task checklist also does not consistently match the source tree: several checked tasks point to files/components that are absent, while important audio implementation and validation tasks remain unchecked. Treat source behavior as the implementation baseline; reconcile the checklist as part of MVP planning.

## 1. Existing feature status

| Area | Status | What is present | What is missing or incomplete |
|---|---|---|---|
| App shell and primary navigation | **Implemented, limited scope** | Four persistent tabs (Home, Explore, Search, Settings), typed stack routes, full-screen player route, onboarding gate. | MVP routes for local profile/session, sleep-specific surfaces, and breathing are not registered. Navigation integration tests are absent. |
| Theme and shared design | **Reusable foundation; partial consistency** | Light/dark/system tokens and Paper theme provider; shared meditation/collection cards and loading/empty/error views. | Most screens use inline styles and React Native primitives; only limited UI uses Paper components. No shared app bar, input, or sheet primitives are present. |
| Home | **Implemented POC screen** | Mock greeting, progress entry, Welcome card, collection cards, featured tracks, Favorites/Courses links. | No real recent/continue-listening surface; no Sleep or Breathing MVP entry; mock catalog is very small. |
| Explore and Search | **Implemented basic business logic** | Static collection grid; local case-insensitive search across title/description/narrator with pack and track groups and empty states. | No category facets, duration filters, or recently-played ranking. No loading/error handling in Search. No dynamic catalog. |
| Meditation details and collections | **Implemented, narrow content model** | Mock detail/collection lookup, Play and track favorite toggle, basic missing/error state on track detail. | No sleep category/detail model or collection favorite control. Collection lookup lacks a visible error path. |
| Audio playback | **Functional local path; incomplete lifecycle/service** | `expo-audio` player hook, play/pause, seek, ±15 seconds, speed, repeat, completion routing, local test asset. | Player is created in the screen; no singleton service/adapter/controller, no shared background-sound mixer, no sleep timer/fade, and no comprehensive audio error/interruption handling. All fixture tracks map to the same audio asset. |
| Resume and background playback | **Partial; background configured, app behavior unverified** | Position is read and written in SQLite by meditation ID; playback mode and Expo plugin enable background playback; lock-screen metadata is activated when starting playback. | No persisted active session or app-level “resume player” entry. Resume depends on reopening the same meditation. The current POC has no real-device evidence or lifecycle tests proving background playback, interruptions, or process-death recovery. |
| Favorites | **Working persistence; partial UI** | Add/remove a meditation favorite from its detail; SQLite repository stores `contentId`, type, and timestamp. | Favorites screen only renders meditation tracks; no All/Tracks/Packs filters, collection cards, list removal, or focus refresh. Existing hook is not used by the screen. |
| Progress and History | **Working core persistence; partial product feature** | SQLite stores playback position and completion history. Natural completion creates a history entry; screen shows today’s count/duration and history. | No lifetime total, daily-activity calendar, or streak calculation. The “Total” card currently shows today’s minutes. Persistence failures are not surfaced in progress UI. |
| Courses | **UI and storage building blocks; incomplete flow** | Mock ordered course and SQLite course-progress repository exist; detail screen lists sessions. | Screen does not read/write course progress or expose resume/completed state; mock repository always returns no completions. |
| Onboarding and Settings | **Partial** | Two-page onboarding with skip/complete persisted in AsyncStorage; theme selection persists. | No profile/login/session/logout. Settings’ reminder/audio/app-info rows are static, non-interactive placeholders. |
| Sleep | **Not implemented as a feature** | A static “Sleep” collection and sleep category IDs exist in fixtures; some REA screen research exists. | No sleep library/ambient categories, sleep-specific sessions, sleep screen/routes, timer, or fade-out. The reference screenshots describe the reference app, not these POC screens. |
| Breathing | **Not implemented** | No breathing module, timer, animation, or route. | Entire requested breathing flow remains to be built. |
| Tests | **Sparse** | Five unit test files exist; type-check and focused player-helper tests pass. | No native audio, persistence, favorites/progress, auth, navigation, sleep, or breathing integration coverage; no real-device background validation. |

### Business logic and local persistence

- **Working local persistence:** theme/onboarding preferences use AsyncStorage; favorites, playback position, completion history, and course progress use Expo SQLite.
- **Working business logic:** mock text search; favorite insert/delete and lookup; playback seeking clamp; same-content saved-position lookup; completion history insertion; daily summary aggregation.
- **Partial/non-integrated business logic:** course progress repository is not connected to the course screen. The progress hook returns daily summary/history but does not calculate the requested streak or lifetime aggregates.
- **Not present:** local profile records, active local session, logout behavior, recent-play tracking, sleep timer state, sleep catalog filtering, breathing phase/timer logic, duration filtering.

## 2. Audio assessment

`PlayerScreen` loads a local fixture item, creates an `expo-audio` player, sets audio mode with background playback enabled, persists position while the player status updates, restores the stored position when the same item is reopened, and routes on `didJustFinish`. Thus, a **basic in-app playback path exists**; source inspection and the two helper tests do not establish that playback behaves correctly on supported devices.

Background playback is **configured** in both `app.json` (`enableBackgroundPlayback`) and `setAudioModeAsync`. The player also enables lock-screen metadata on play. However, the POC has no evidence of real-device verification. The REA player research reports background playback for the **researched reference app**; it is not evidence that the current POC has passed that test.

Playback resume is **per meditation and position only**: the position is saved in SQLite and restored when that same item is reopened. The active item/status is not durably restored as an app-level session, and no persisted resume affordance is implemented.

Material limitations for Sleep:

- The native player lifecycle is coupled to a screen rather than the planned single owner/service.
- No timer, completion fade, or background-safe timer behavior exists.
- There is no Sleep ambient-sound mixing/loop model. `localAudio` maps only the jungle fixture; other mock tracks reuse it.
- The Expo SDK/package baseline is SDK 58 in `package.json`, while the plan/task references still discuss SDK 54. Re-check the installed SDK 58 audio behavior and platform configuration before relying on timer/fade/background behavior.

## 3. Reusable components, services, and architecture

**Keep and reuse**

- `RootNavigator` and typed route parameter lists; keep the existing four-tab shell.
- Existing theme provider, tokens, light/dark mappings, and React Native Paper provider.
- `MeditationCard`, `CollectionCard`, `LoadingView`, `EmptyView`, and `ErrorView`.
- Existing repository interfaces and mock/local implementations for catalog, favorites, progress, preferences, and course progress.
- SQLite initialization/repositories and AsyncStorage preference repository, extended rather than replaced.
- Redux Toolkit player slice/provider for short-lived shared client state, after wiring it to one audio owner.
- Existing local mock catalog and source classification; expand fixtures rather than add a second catalog path.

**Architecture fit and smallest required adjustments**

The feature-oriented React Native/Expo architecture, typed navigation, repository boundaries, and local persistence strategy are suitable for the MVP. Keep Redux for shared session/player state, SQLite for structured local records, AsyncStorage for small preferences, and the current design language.

Add only the missing seams:

1. A small local profile/session repository and shared session state with root-route gating. This is local profile/session management, **not server authentication**.
2. A narrow `expo-audio` adapter/controller/service that owns playback, progress snapshots, sleep timer, and fade behavior independently of screen lifetime. Reuse it for meditation and sleep audio instead of adding a second player.
3. Extend the existing catalog/content types and repository methods for sleep categories, content kind, duration filtering, and recent-play ordering.
4. Add a focused breathing feature module using existing tokens and platform-supported animation/timer APIs; no architecture-wide state rewrite is needed.

The current plan already specifies an audio service/controller, but those service files are not in the source tree. The Redux player slice is also not wired to the player screen. Some task entries marked complete refer to absent planned files, so do not assume those abstractions exist.

## 4. Required storage changes

1. **Introduce versioned SQLite migrations.** `getDatabase()` currently creates tables with `IF NOT EXISTS` but does not track schema versions. Add a small versioned migration mechanism before adding profile ownership or changing keys.
2. **Add a local profile and active-session record.** Store only the minimum profile fields needed by the approved UX. Persist the active profile/guest session separately from onboarding/theme preferences. Do not store a password in AsyncStorage or SQLite; if credential-based unlock is actually required, it needs a separate security decision and secure-storage design.
3. **Define profile data ownership before migration.** Favorites, progress, history, and course progress are currently device-global. If profiles can be switched, scope these records to a `profileId` and migrate existing rows to the guest/legacy owner without data loss. If MVP intends a single local profile only, document that narrower policy instead.
4. **Support recent-played results.** Add a small persisted `lastStartedAt`/recent-play index updated when playback starts (not on every position tick), or a bounded recent-play table. Reuse existing progress/history rather than creating duplicate completion data.
5. **Derive progress summaries from history where possible.** Aggregate completed duration and session counts from existing history; calculate streak/daily activity from distinct completion dates once the timezone/day-boundary policy is defined. Avoid a redundant summary store unless performance evidence requires it.
6. **Keep the existing favorites table and type discriminator.** Add retrieval/removal support for collections and profile scoping; do not create a parallel favorites store.

## 5. New screens and navigation

Preserve Home, Explore, Search, and Settings tabs and the current stack/modal pattern. Add routes/screens only for real MVP journeys:

- **Profile:** Login/continue-as-guest entry, create local profile, and profile settings. A logout action returns to the agreed guest/login entry and updates the active session.
- **Sleep:** Sleep library/entry, ambient category list, and sleep-session/detail surface. Reuse the common player route for actual playback; expose the timer from that player rather than building a second player.
- **Discover:** Extend existing Search/Explore rather than add a duplicate tab. Add category and duration filters and a recently-played section/list.
- **Favorites:** Extend the existing Favorites route with All/Tracks/Packs and collection support.
- **Progress:** Extend existing Progress/History routes to show completed sessions, lifetime duration, daily activity, streak, and history.
- **Breathing:** Add one breathing exercise screen with configurable duration, guided phase animation, pause/resume, stop, and completion.

## 6. Impact by proposed MVP feature

| Scope | Existing foundation | MVP delta |
|---|---|---|
| **A. Local login/profile** | Guest onboarding and local preferences only. | Add local profile/session data, session-aware root gating, profile settings, logout, and a clear guest/profile data ownership policy. No backend or fake server auth. |
| **B. Sleep** | Mock Sleep collection, a few sleep tags, common player route, background playback configuration. | Add real sleep catalog structure/categories, sleep-specific UI, ambient loops and session sources, sleep timer, background-safe expiry, fade-out, and audio lifecycle testing. |
| **C. Discover** | Mock Explore cards and basic local text search. | Add category and duration facets plus persisted/recently-played ordering and corresponding empty/reset states. |
| **D. Favorites** | SQLite add/remove for meditation and basic meditation-only Favorites screen. | Add all content types, All/Tracks/Packs filters, open/remove actions, refresh on refocus, and profile scoping if profiles are switchable. |
| **E. Progress** | Completion history and today-only summary in SQLite. | Add lifetime totals, per-day activity, streak policy/calculation, and a usable history view. Define timezone and completion semantics before coding. |
| **F. Breathing** | No existing module. Shared theme/tokens/navigation are reusable. | Add a focused breathing timer/phase engine, breathing animation, configurable duration, accessible pause/resume/stop, and tests for elapsed time/phase transitions. |

## 7. Recommended implementation order

1. **Resolve product semantics**: distinguish a local profile from password authentication; define guest/profile data separation and logout; choose streak timezone/day boundary; confirm sleep timer choices, whether audio loops, and fade duration/behavior.
2. **Reconcile the current POC baseline**: update the existing master spec/plan/tasks in place for the approved MVP; correct task/source drift and confirm Expo SDK 58 audio compatibility. Do not create a second Spec Kit project or master spec.
3. **Build storage/session foundation**: implement versioned migrations, preserve existing data as guest data, add profile/session repositories and root gating. Keep onboarding/theme preferences compatible.
4. **Extract the common audio owner**: put native player operations, background lifecycle, resume snapshots, timer, fade, and completion behavior behind one tested controller/service; connect the existing player UI and Redux state to it.
5. **Complete Discover and Favorites**: extend catalog and recent-play persistence; add categories/duration filters; complete favorite content types, filters, and refresh/remove behavior.
6. **Complete Progress**: use current history as source of truth for daily and lifetime aggregates; implement documented streak logic and history presentation.
7. **Add Sleep**: populate sleep content/categories, route to the shared player, implement timer/fade, and validate foreground/background expiry and interruption behavior on Android/iOS.
8. **Add Breathing**: build the independent timer/animation flow, reuse current design tokens, and validate pause/resume and accessibility.
9. **Validate MVP end-to-end**: add focused repository/controller/navigation tests and run device builds for background audio, resume, timer fade, local profile/logout, persistence migration, and accessibility.

## 8. Risks, dependencies, and open decisions

- **“Local login” ambiguity:** a profile-only local identity is not authentication. Decide if the intended UX is local profile selection or password/PIN protection. Do not ship a pretend credential login or store credentials insecurely.
- **Logout/data ownership:** profile switching and guest continuation require an explicit policy for favorites/history. A migration must preserve current device data and must not expose one profile’s activity to another.
- **Background timer reliability:** OS suspension, audio interruptions, app termination, and device-specific audio policy can make a JavaScript-only timer inaccurate. Validate using the selected Expo SDK and supported development/production builds; define behavior after app process death.
- **Streak correctness:** choose local device time vs UTC and define what counts on daylight-saving/timezone changes and multiple sessions on the same day.
- **Content sufficiency:** current fixture catalog is four tracks and one mapped audio asset, not a sleep library. Unique licensed/owned audio, category metadata, durations, and looping suitability are product/content dependencies.
- **Specification conflicts:** current POC spec explicitly defers authentication and breathing; new MVP scope supersedes that POC boundary, but requirements should be amended in the existing artifacts before implementation. This audit does not change those specs.
- **Task checklist drift:** checked tasks mention missing files/components and incomplete test suites. Reconcile statuses against actual paths before using `tasks.md` as execution authority.
- **Platform proof:** REA screenshots, flows, and navigation maps document the reference product. They are useful for information architecture/design language, not proof of POC implementation or native playback correctness.
- **Architecture scope control:** no backend, commerce, download manager, reminder system, new tab redesign, or wholesale state-management migration is necessary for the requested MVP.

## 9. Smallest-change recommendation

Retain the current Expo/React Native feature structure, four-tab navigation, theme, repository interfaces, SQLite/AsyncStorage split, mock catalog, and shared cards/feedback components. Extend the existing features and routes rather than duplicating them. The smallest genuinely necessary structural work is:

- versioned SQLite migration plus local profile/session ownership;
- one shared audio controller/service for background playback, sleep timer, and fade;
- targeted extensions to the current catalog, Favorites, and Progress repositories/screens;
- one new Breathing feature module;
- focused tests and Android/iOS device validation.

No visual redesign is indicated. New screens should continue the existing calm palette, typography, spacing, card, and empty-state patterns and should be checked against the repository’s REA screen inventory without copying protected Medito branding or assets.
