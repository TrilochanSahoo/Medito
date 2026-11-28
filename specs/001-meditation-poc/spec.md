# Feature Specification: Medito-Inspired Meditation POC

**Feature Branch**: `001-meditation-poc`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Extend the existing Medito-inspired meditation POC into a local-first MVP with profiles, sleep, discovery, favorites, progress, and breathing while preserving the existing design and architecture."

## Product Overview

The app is a calm, functional mobile meditation experience for Android and iOS. It enables guests and local-profile users to discover meditation content, play and control audio, use a sleep library and breathing exercises, save favorites, and review local progress. The MVP remains local-first and does not provide production authentication, cloud synchronization, commerce, or a backend.

Protected Medito branding and assets MUST NOT be copied. The implementation SHALL use original presentation and accessible POC content while preserving the verified interaction patterns described in the repository research.

## Product Goals

- Deliver a usable discovery-to-playback meditation journey.
- Demonstrate reusable architecture and a maintainable feature-based structure.
- Preserve the observed calm, low-distraction mobile experience.
- Support guest and local-profile data, favorites, progress, and preferences without a production backend.
- Provide sleep audio with a reliable timer and platform-aware background playback.
- Provide accessible guided breathing and date-based progress without overstating incomplete practice.
- Define optional capabilities so they can be implemented incrementally without affecting core playback.

## Target Users

- New users seeking guided meditation or basic audio relaxation.
- Returning users who want to resume or repeat meditation content.
- Users who want a local profile or guest access without creating an online account.
- Product reviewers evaluating mobile UI, navigation, discovery, and playback behavior.
- Developers implementing the POC incrementally.

## POC and MVP Scope

### Priorities

| Priority | Feature |
|---|---|
| P0 | Existing foundation, design system, navigation, Home, library/discovery, meditation details, and common audio player; local profile and guest mode; Sleep library and playback; background playback; sleep timer/fade; Discover and Search |
| P1 | Favorites; progress/history/streaks; breathing exercises; existing onboarding and guest preferences |
| P2 | Reminders/notifications; offline downloads; advanced profile features |

P0/P1 scope is the functional MVP. P2 items remain optional and MUST NOT delay P0/P1. Existing POC behavior remains in scope unless explicitly superseded below.

**Existing course behavior:** The POC course screens and data remain part of the preserved baseline, but course expansion is not a required P0/P1 deliverable for this MVP. Any data migration MUST retain legacy course-progress rows under the guest owner.

### Verified Technical Baseline (2026-11-28)

- The checked-in app uses Expo SDK 58, React Native 0.88.1, React 19.3.0, `expo-audio ~58.0.12`, and `expo-sqlite ~58.0.18`; `package-lock.json` matches `package.json`. `npx expo install --check` reports dependencies are up to date.
- Expo's versioned SDK 58 documentation supports `expo-audio` on Android and iOS and documents its background playback config plugin. The app config already enables that plugin, but sustained playback still requires audio-session setup and lock-screen activation; Android needs lock-screen controls for sustained background playback. A development build and device tests remain acceptance evidence.
- SDK compatibility does not prove timer or fade behavior while JavaScript is suspended. Sleep expiry must use a persisted deadline and reconcile on foreground; precise in-background fade and process-death behavior remain device-validation risks.
- SQLite is the durable store for structured, owner-scoped records. AsyncStorage remains for global onboarding and migration of existing preferences. Local profiles are not credentials, so SecureStore is not required. FileSystem is deferred with P2 downloads; installed SDK 58 docs recommend the current `File`/`Directory` APIs and mark several legacy helpers as deprecated/runtime-throwing.

### Evidence Classification

- **VERIFIED**: Directly observed in repository screenshots, hierarchy captures, or journeys.
- **INFERRED**: Reasonably derived from observed navigation or behavior.
- **PROPOSED**: Suggested for the POC and not observed as a reference behavior.
- **UNKNOWN**: Not established by the available research.

These labels describe research evidence, not current implementation status. The read-only implementation baseline is recorded in [implementation-audit.md](implementation-audit.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover and Start Meditation (Priority: P0)

A guest or local-profile user browses Home, categories, or Search, applies an available duration filter, opens a meditation, and starts playback. The user can find recently played content without confusing it with completed history.

**Why this priority**: Discovery and playback are the core value of the existing POC and remain the shortest complete user journey.

**Independent Test**: With the local catalog available, a tester can browse or search, apply and clear a filter, open a result, and start playback.

**Acceptance Scenarios**:

1. **Given** the app has catalog content, **When** the user browses a category or searches by text, **Then** matching content is shown and can be opened.
2. **Given** results are shown, **When** the user applies a duration filter, **Then** only matching items remain and the active filter can be cleared.
3. **Given** the user starts a meditation, **When** they return to Discover, **Then** that item is listed once among the most recently played items.

---

### User Story 2 - Control and Resume Audio (Priority: P0)

A user can pause, seek, skip, change supported playback options, close, and resume a meditation or sleep track. Sleep playback continues in the background on supported Android and iOS builds and fades and stops when its timer expires.

**Why this priority**: Reliable playback is the primary POC capability and is required for the new Sleep experience.

**Independent Test**: A tester can play a meditation and a sleep track, exercise the supported controls, background and return to playback, and verify a timer expiry stops audio after the defined fade.

**Acceptance Scenarios**:

1. **Given** audio is playing, **When** the user pauses, **Then** playback stops at the current position and the position remains seekable.
2. **Given** a paused or playing session, **When** the user closes the player and later resumes the same content, **Then** playback resumes from the saved position.
3. **Given** multiple sessions exist, **When** a second session starts, **Then** the first audio instance stops and is replaced by the second.
4. **Given** a sleep timer is active, **When** its remaining active-playback duration expires, **Then** audio fades to silence over 30 seconds and stops.

---

### User Story 3 - Track Local Progress (Priority: P1)

A user completes meditations and can review completed sessions, credited duration, daily activity, and their current streak. Incomplete sessions remain resumable but do not count as completed practice.

**Why this priority**: Trustworthy history and streaks support returning use while keeping all records local.

**Independent Test**: A tester completes the same meditation twice, stops another before completion, then verifies two completed entries, correct totals, and no completion credit for the stopped session.

**Acceptance Scenarios**:

1. **Given** playback reaches 100% of its selected duration, **When** completion is recorded, **Then** exactly one history entry is added for that playback.
2. **Given** a user completes the same meditation in two distinct playbacks, **When** progress is refreshed, **Then** both completed sessions and both durations are included, while the day counts once toward the streak.
3. **Given** a user stops before 100%, **When** they view Progress, **Then** no completion, streak day, or completed-duration credit is added and the playback position remains resumable.

---

### User Story 4 - Save and Reopen Favorites (Priority: P1)

A user adds or removes a meditation or collection and can reopen available saved items from Favorites.

**Why this priority**: Favorites are a low-cost, observable personal feature supported by local persistence.

**Independent Test**: A tester saves one track and one collection, restarts the app, filters Favorites, opens an item, and removes each saved item.

**Acceptance Scenarios**:

1. **Given** content is not favorited, **When** the user activates Favorite, **Then** it appears in the corresponding Favorites filter.
2. **Given** a favorite refers to unavailable content, **When** the user opens Favorites, **Then** an unavailable state is shown without a crash and the saved reference can be removed.
3. **Given** a favorite is saved, **When** the app restarts, **Then** it remains associated with the active local profile or guest.

---

### User Story 5 - Explore Courses (Priority: P1)

A guest user browses a course, opens ordered sessions, and resumes available course activity.

**Why this priority**: Structured content supports the broader meditation experience but is not required for the primary playback demo.

**Independent Test**: A tester opens a mock course and starts the first then second ordered session.

**Acceptance Scenarios**:

1. **Given** a mock course contains ordered sessions, **When** the course is opened, **Then** sessions are displayed in order.
2. **Given** a session is started or completed, **When** the user returns to the course, **Then** available start/resume state is reflected locally.

---

### User Story 6 - Use a Local Profile or Guest Mode (Priority: P0)

A returning user selects a saved local profile, a new user creates a profile, or either user continues as a guest. Profile details and preferences remain on the device; logout ends the active session without deleting its profile or data.

**Why this priority**: The MVP requires a user-facing local profile/session choice without introducing production authentication.

**Independent Test**: Create a profile, change its display name and preference, restart and select it, log out, then continue as guest and confirm guest data remains separate.

**Acceptance Scenarios**:

1. **Given** no local profile exists, **When** a user creates one with a display name, **Then** the profile is saved locally and becomes active.
2. **Given** a saved profile exists, **When** the user opens the login screen and selects it, **Then** its local session and preferences are restored.
3. **Given** the user chooses Continue as guest, **When** the app opens, **Then** guest access is available without a profile or password.
4. **Given** a profile is active, **When** the user logs out, **Then** the active session ends, saved profile data remains, and the user returns to profile selection.

---

### User Story 7 - Sleep with Audio and a Timer (Priority: P0)

A user browses sleep meditations, sleep music, or ambient sounds, starts a sleep track, backgrounds the app, and sets a preset or custom timer that fades and stops playback.

**Why this priority**: Sleep content and reliable timed playback are required P0 additions.

**Independent Test**: Play a sleep track, select each preset and a valid custom duration, background and return, then verify timer state, gradual fade, and stopped playback.

**Acceptance Scenarios**:

1. **Given** sleep content is available, **When** the user opens a sleep category, **Then** its relevant meditations or sounds are listed and can be played.
2. **Given** a sleep track is playing on a supported Android or iOS build, **When** the user backgrounds the app, **Then** playback and timer continue; unsupported lock-screen controls are clearly communicated.
3. **Given** the user chooses a sleep timer, **When** its active playback duration expires, **Then** the audio fades to silence over 30 seconds and stops.
4. **Given** the app is reopened after a process interruption, **When** playback cannot be safely resumed automatically, **Then** the saved item, position, and remaining timer are presented without unexpectedly starting audio.

---

### User Story 8 - Complete a Guided Breathing Session (Priority: P1)

A user chooses a breathing pattern and duration, follows an animated circle and phase cues, and can pause, resume, or stop the session.

**Why this priority**: Breathing adds a useful guided practice while remaining independent of audio playback.

**Independent Test**: Complete a short session, pause/resume another without phase drift, and stop a third early; verify only the completed session is recorded.

**Acceptance Scenarios**:

1. **Given** a breathing pattern and duration are selected, **When** the user starts, **Then** inhale, hold, and exhale cues and the circle animation follow the pattern.
2. **Given** a session is paused, **When** the user resumes, **Then** the remaining phase and session duration continue from their paused state.
3. **Given** a session is stopped before its duration ends, **When** the user views session history, **Then** it is not shown as completed.

---

### Edge Cases

- No mock content or search query matches: show a clear empty state.
- Audio source fails to load or network becomes unavailable: show a recoverable error and stop the loading state.
- Audio completes at an invalid or zero duration: do not record completion and preserve an error-safe state.
- User starts a second session: stop the previous playback source and replace it with the new session.
- App is backgrounded or interrupted by a phone call: preserve playback state and stop/resume according to platform interruption rules.
- Storage is unavailable or stale: continue usable in-memory behavior and report local persistence failure where appropriate.
- One-time onboarding is interrupted: repeat onboarding until it is completed or the user explicitly skips it.
- Optional permission is denied: provide an explanation and keep the affected feature disabled, with retry where applicable.
- A local profile has the same display name as another: allow selection without treating the display name as a credential or unique identifier.
- A user logs out while audio is active: preserve playback only if the platform/session policy allows it, but never expose one profile's saved progress to another.
- A favorite points to deleted/unavailable content: show a recoverable unavailable item and allow removal.
- A custom sleep timer or breathing duration is blank, non-numeric, zero, or outside its allowed range: reject it with an accessible explanation and do not start an invalid session.
- A sleep timer expires while the app is backgrounded or audio is interrupted: stop at the recorded deadline when possible; after process death, do not auto-start audio.
- A sleep timer expires while playback is paused: pause the timer with playback; resume both from their saved positions.
- A repeated meditation completes on the same day: record each completed playback once, but count that calendar date once for streak calculation.
- A breathing session is stopped early: retain no completed-session credit and do not affect meditation totals or streaks.
- A required asset's redistribution or attribution terms cannot be verified: do not bundle that asset.

## Feature Requirements

### 1. App Foundation and Architecture

**Classification:** VERIFIED architecture constraint; PROPOSED implementation structure.

**Purpose:** Establish a maintainable app that is reliable, expandable, and easy to demonstrate.

**User stories:** The user can launch into a stable app where navigation, content, preferences, and playback share consistent behavior.

**Main functionality:**
- Expo, React Native, and TypeScript project setup.
- Feature-based modules for foundation, discovery, player, courses, progress, favorites, and settings.
- Separate presentation, business logic, data access, and navigation responsibilities.
- Centralized theme, API configuration, mock repositories, local storage, and error handling.
- Redux Toolkit for appropriate global client state and TanStack Query for server/cache state.

**Screen/component requirements:** Application shell, app configuration, reusable providers, safe-area shell, loading/empty/error surfaces.

**Interactions:** Launch, restore saved state, route to initial screen, handle fatal and recoverable errors.

**Navigation:** A root navigation host owns local profile/guest entry, the app shell, and modal/screen presentation; local profile selection is not authentication.

**Data:** Mock catalog and audio source data; local preferences/history/favorites repositories behind interfaces.

**States:** Loading, recovered, persisted, unavailable storage, and recoverable initialization error.

**Dependencies:** All feature modules.

**Acceptance criteria:**
- The app launches on Android and iOS from the Expo project.
- Application code uses strict TypeScript and no `any`.
- Mock and future remote data can be replaced through repository interfaces.
- Shared API/error/local-persistence utilities are reused across features.

**POC/MVP limitations:** No production backend, credential-based authentication, analytics, or server synchronization.

**Future enhancements:** Backend repositories, analytics, crash reporting, and environment configuration.

### 2. Design System

**Classification:** VERIFIED visual patterns; PROPOSED POC implementation.

**Purpose:** Provide calm, consistent, accessible UI based on the research's bottom tabs, cards, lists, selectors, and full-screen player.

**Main functionality:** Shared color, typography, spacing, elevation, button, card, app bar, input, dialog/bottom sheet, loading, empty, and error components. Light theme is required; dark theme SHALL be supported if demonstrated by POC scope. New screens SHALL reuse the established POC palette, typography, spacing, cards, icon style, and navigation; REA screenshots are interaction/layout references, not source assets or instructions to copy protected branding.

**States:** Pressed, disabled, loading, selected, empty, error, and success.

**Acceptance criteria:**
- React Native Paper is used consistently.
- Reusable components expose accessible labels and roles.
- Shared tokens control spacing, typography, and colors.
- Touch targets and text remain usable at supported device sizes.
- New screens preserve the current visual language and remain legible in supported themes and device sizes.
- No Medito-owned logo, artwork, screenshots, or protected visual assets are bundled.

**POC limitations:** Original POC assets only; no protected Medito branding or exact visual asset reproduction.

**Future enhancements:** Dynamic type, expanded brand tokens, tablet layouts, and high-contrast themes.

### 3. Navigation

**Classification:** VERIFIED bottom tabs and route map; INFERRED route parameter behavior.

**Purpose:** Let users move predictably among primary areas and feature detail screens.

**Root navigation:**
- Launch/local-profile-or-guest root.
- Bottom tabs: Home, Explore, Search, Settings.
- Modal player and content sheets.
- Stack/detail routes from tab screens.

**Screen-to-screen behavior:**
- Home links to utility, collection, course, and player screens.
- Explore cards open collection or detail screens.
- Search results open a pack or track detail when that route is available.
- Back restores the invoking screen; closing the modal player returns to the invoking state.

**Navigation parameters:** Typed content ID, collection ID, course ID, session ID, and optional resume position.

**Acceptance criteria:**
- Every primary bottom tab is reachable and state is retained during normal tab switching.
- All player entry points use one player route/experience.
- Navigation parameters are typed and deep-link-safe.
- Android back behavior and modal dismissal preserve the user flow.

**MVP additions:** A local profile-selection/login entry and guest entry precede the app shell when no local session is active. Profile creation and profile settings are available without adding a bottom tab. Sleep and Breathing are reachable from existing Home/discovery surfaces; Favorites and Progress extend existing routes. All new screens return to their invoking route.

**POC limitations:** No production authentication, account-gated remote routes, or production deep-link claims.

**Future enhancements:** Deep links, universal links, persisted navigation state, and a queue/next-track route.

### 4. Onboarding

**Classification:** INFERRED/PROPOSED for POC; VERIFIED only a one-time Welcome overlay was observed.

**Purpose:** Orient first-time users without adding a long setup funnel.

**Main functionality:** Optional welcome and 2-3 introductory screens, continue/skip actions, and locally persisted completion.

**Acceptance criteria:**
- Guest users see onboarding only until it is completed or skipped.
- Restart preserves onboarding completion.
- Skipping never prevents access to Home.

**POC limitations:** Goal selection is not included unless positively supported by later research.

**Future enhancements:** Goal selection, content personalization, permissions, and account introduction.

### 5. Home

**Classification:** VERIFIED primary dashboard structure; INFERRED personalization.

**Purpose:** Provide a concise starting point for daily, discoverable, and continuation content.

**Screen requirements:** Header/greeting, progress/consistency entry, welcome card, quick links, featured and recommended content, category collections, continue listening if a verified local flow exists, and course entries if available.

**Interactions:** Vertical and horizontal scrolling, card selection, quick-link navigation, refresh if content is locally mockable.

**States:** Populated, loading, empty, and recoverable error.

**Acceptance criteria:**
- Home renders from mock data and exposes all verified primary quick links.
- Continue listening appears only when a resumable session exists.
- Tapping a card navigates to typed detail/collection/player content.

**POC limitations:** Personalized recommendations and dynamic backend refresh are excluded.

**Future enhancements:** Personalized recommendations, server refresh, and content ranking.

### 6. Meditation Library and Discovery

**Classification:** VERIFIED reference Explore/Search patterns and existing POC text search; PROPOSED category/duration filters and recent-played behavior; UNKNOWN full catalog size.

**Purpose:** Help users browse and find meditation packs and tracks.

**Main functionality:** Two-column Explore catalog, browsable categories, search text entry, Packs/Tracks result groups, duration filters, recently played content, and navigation to details. Search matches content title, description, narrator, and category names without requiring a network connection.

**User interactions:** Enter/clear a query; choose or clear a category and duration filter; open a result; return to recently played content.

**States:** Initial search prompt, populated results, no-result, loading, recoverable error, and empty category/recently-played states.

**Persistence and navigation:** Search text and temporary filters need not persist across app restart. Record the ten most recently started distinct meditation/sleep items locally, newest first; starting an existing item moves it to the top. Incomplete playback may appear here but MUST NOT appear as completed history. Reuse Explore/Search and typed content routes rather than adding a second discovery tab.

**Accessibility:** Search input, clear action, category choices, duration choices, result count, and selected filters have accessible labels/states and can be operated without gestures.

**Acceptance criteria:**
- Explore opens a collection or track detail using mock catalog data.
- Search supports case-insensitive text matching and clear/reset behavior.
- Category and duration filters combine and can be individually or fully cleared.
- Recently played shows at most ten distinct items in most-recent-start order and updates on playback start, not on completion.
- Empty, loading, and error states are visible and recoverable.

**POC/MVP limitations:** Search is local catalog search; no remote index or backend endpoint is assumed. Duration filters are `10 minutes or less`, `over 10 through 20 minutes`, and `over 20 minutes`, based on actual seconds.

**Future enhancements:** Server search, relevance ranking, category facets, and recent searches.

### 7. Meditation Details

**Classification:** VERIFIED session/detail patterns; INFERRED common metadata fields.

**Purpose:** Give users enough context before starting or saving a session.

**Screen requirements:** Title, artwork, description, duration, narrator/instructor when available, Play, Favorite, and no download control unless downloads are approved.

**Interactions:** Play, pause/resume at player level, favorite toggle, back, share only if POC scope includes original share behavior.

**Acceptance criteria:**
- Every playable item has title and valid audio source data.
- Missing optional metadata does not break rendering.
- Play opens or focuses the common player.
- Favorite status is reflected immediately.

**POC limitations:** No account-only restrictions or subscription access.

**Future enhancements:** Ratings, comments, rich descriptions, recommendations, and transcripts.

### 8. Audio Player

**Classification:** VERIFIED core player patterns and REA reference-app background playback; UNKNOWN current POC device-level background behavior and platform-specific lock-screen support; PROPOSED sleep timer/fade and MVP player extensions.

**Purpose:** Provide the POC's primary, reliable audio experience.

**Main functionality:**
- Full-screen playback surface.
- Play/pause, seek, current position, total duration, +/-15-second controls.
- Playback loading, error, paused, playing, completion, and resume states.
- Replay options and playback speed if mock audio supports them.
- Separate, testable audio service/controller from UI.
- Exclusive playback: starting a session stops any current source.
- Resume last position locally.
- Background playback consideration and Expo-compatible media controls if supported.
- Sleep playback supports play/pause, seek, and volume where supported, using the common player experience.
- Sleep audio MUST continue while the app is backgrounded on supported Android and iOS app builds. If a target build cannot meet this requirement, the limitation MUST be escalated before the MVP is considered complete.
- Sleep timer choices are 15, 30, 45, or 60 minutes, plus a custom whole-minute duration from 1 to 180 minutes.
- The sleep timer counts down while audio is playing, including while backgrounded where playback continues. Pausing playback pauses the timer; resuming playback resumes the remaining time.
- At timer expiry, audio volume fades linearly to zero over 30 seconds, then playback stops. If playback is already paused at expiry, it stops immediately.
- Supported lock-screen play/pause controls and playback metadata are provided where verified on the target platform. Unsupported controls are not presented as guaranteed.
- When playback is interrupted or the process is stopped, the app may restore the item, position, and remaining timer where the platform allows. Relaunch MUST NOT start audio unexpectedly.

**User interactions:** Start, pause, seek, skip, volume, close, reopen, speed/repeat selection, sleep timer selection/cancel, and optional background sound selection.

**States:** Loading, playing, paused, buffering, interrupted, completed, timer-active, fading, stopped, unavailable, and recoverable error.

**Persistence:** Save playback position and active sleep timer state locally where supported. Completed meditation history follows Feature 11; timer-stopped/incomplete playback does not count as a completed meditation.

**Navigation:** Meditation and sleep content share one player route. Closing returns to the invoking content; the player remains available when the app is backgrounded where supported.

**Accessibility:** Play/pause, seek, skip, volume, timer choices, cancel, and remaining time have accessible labels and values. The fade is not the only indication that playback is ending.

**Acceptance criteria:**
- Valid test audio plays and pauses without duplicate instances.
- Seek and +/-15-second controls update within one measured second of the expected position.
- Playback position is saved and used when the same item resumes.
- Completion is reported once.
- Loading and error states do not leave controls in a false playing state.
- Closing preserves or restores the invoking screen without terminating an already-approved background session.
- Each timer preset and the custom-duration boundaries are testable; invalid custom input is rejected without changing playback.
- On timer expiry, the measured fade lasts 30 seconds when playback is active and playback is stopped at fade completion.
- Android/iOS background and lock-screen claims are limited to behavior verified on supported builds/devices.

**POC/MVP limitations:** Next/previous queue, guaranteed lock-screen commands on every platform, and audio recovery after force-stop are not promised.

**Future enhancements:** Queue, notification controls, chapter markers, and richer background-sound mixing.

### 9. Courses and Programs

**Classification:** VERIFIED course/challenge shell patterns; UNKNOWN detailed completion rules.

**Purpose:** Demonstrate structured meditation sequences and ordered session progress.

**Main functionality:** Course listing, overview, ordered sessions, start/resume behavior, course progress, and local course completion state.

**States:** Not started, in progress, completed, unavailable, and empty.

**Acceptance criteria:**
- A mock course displays ordered sessions.
- Starting a session routes to the player.
- A locally recorded completion updates course progress once per session.
- Resuming a course opens the next incomplete or most recently active session.

**POC limitations:** No server sync or certificates.

**Future enhancements:** Challenge schedules, streaks, reminders, and backend course state.

### 10. Breathing Exercises

**Classification:** PROPOSED P1 MVP feature; UNKNOWN in reference research.

**Purpose:** Offer an optional guided breathing mode.

**Main functionality:** Guided breathing with a circle that expands during inhale, remains steady during a hold, and contracts during exhale. Include at least Box (4-second inhale, 4-second hold, 4-second exhale, 4-second post-exhale hold) and Relax (4-second inhale, 2-second hold, 6-second exhale, no post-exhale hold) patterns. Users choose 1, 3, 5, or 10 minutes, or enter a custom whole-minute duration from 1 to 30 minutes.

**User interactions:** Select pattern/duration, start, pause, resume, stop, and return to the originating screen.

**States:** Ready, running/phase-cued, paused, completed, stopped early, unavailable, and recoverable error.

**Persistence and navigation:** Save selected pattern/duration as a local preference. Record a completed breathing session locally as a breathing activity; an early stop is not a completion. Breathing activity does not contribute to meditation duration, meditation history, or meditation streak. Open Breathing from Home and return to the originating route.

**Accessibility:** Announce phase, remaining phase time, and remaining session time without relying on animation, sound, or color. Provide pause/stop controls, respect reduced-motion settings, and do not present breathing guidance as medical advice.

**Acceptance criteria:**
- Each included pattern transitions through its specified phases and the circle direction matches the phase.
- The session ends at the selected active duration; pause freezes both phase and session countdown and resume continues from the same point.
- Stopping before the selected duration creates no completed breathing activity; reaching the duration records exactly one completion.
- A non-animated, perceivable phase cue remains available and does not imply medical treatment.

**POC/MVP limitations:** Patterns are fixed and educational; no medical claims, custom phase editor, or cloud breathing history.

**Future enhancements:** Custom patterns, richer pacing, and breathing goals.

### 11. Progress and History

**Classification:** VERIFIED reference Daily completion and History patterns; PROPOSED local date/streak rules for the MVP; cross-device synchronization is out of scope.

**Purpose:** Show completed sessions, duration, and basic daily activity.

**Main functionality:** Completed sessions, total duration, history list, daily indicators, and a documented completion threshold.

**Completion rule:** A meditation counts as completed only when playback reaches 100% of the selected duration. Partial or incomplete playback receives no completed-session or completed-duration credit.

**MVP progress rules:**
- A completed playback is one history event. Replaying and completing the same meditation again creates a separate event and credits its full selected duration again.
- An incomplete or sleep-timer-stopped meditation keeps its resume position but creates no completion event, completed-duration credit, daily completion, or streak day.
- The current streak counts consecutive device-local calendar dates with at least one completed meditation. Count backward from today when there is a completion today; otherwise count backward from yesterday when there is a completion yesterday; otherwise the current streak is zero. Multiple completions on one date count as one streak day. Date is recorded at completion and is not retroactively changed when the device timezone changes.
- Daily activity counts each completed playback and credits the selected duration of each completed playback. Breathing completions are shown separately and do not change meditation totals or streaks.

**States:** Loading, no history, activity for selected date, completed session, incomplete/resumable session, and recoverable history/persistence error.

**Persistence and navigation:** Keep completed history local to the active profile/guest and available after restart. Progress and History remain reachable from Home; date selection shows activity for the selected local calendar date.

**Accessibility:** Date navigation, daily totals, streak, history rows, and empty/error states have accessible labels and announced values; progress is not communicated by color alone.

**Acceptance criteria:**
- A completion creates at most one history entry for a playback.
- History and total duration remain correct after app restart.
- Daily and total views update immediately after completion.
- Repeated complete playbacks create distinct history entries; retries/resume of the same playback do not create duplicates.
- Current streak calculation follows the consecutive-device-local-date rule above and is unaffected by repeated completions on a single date.
- Incomplete playbacks do not affect completed totals or streaks and remain resumable.

**POC/MVP limitations:** Local guest/profile storage only; no cross-device synchronization or history editing.

**Future enhancements:** Cloud sync, edit/delete history, streak policy configuration, and goals.

### 12. Favorites

**Classification:** VERIFIED reference Favorites screen/empty state; PROPOSED local profile-aware MVP filtering and unavailable-content behavior.

**Purpose:** Let users retain useful meditations and packs.

**Main functionality:** Add/remove favorite actions for meditations and collections; All/Tracks/Packs filtering; open available items; and graceful handling of deleted or unavailable items.

**User interactions:** Favorite/unfavorite from content details and supported collection surfaces; open a saved item; filter by All, Tracks, or Packs; remove a favorite; clear the last favorite.

**States:** Loading, populated, filtered-empty, no favorites, unavailable content, and recoverable persistence error.

**Persistence and navigation:** Favorites persist across restart and are scoped to the active local profile or guest. The existing Favorites route is reused; the list refreshes when it becomes active and can remove a saved item directly.

**Accessibility:** Favorite controls expose current state and action, filter controls expose selection, and unavailable items announce their state and offer an accessible remove action.

**Acceptance criteria:**
- Favorite state is visible in detail and list surfaces.
- Favorite status persists across restart.
- Tracks and packs appear in their correct filters; All includes both.
- Unavailable content never crashes the list and can be removed.
- Removing the last favorite shows the verified-style empty state.
- Persistence failures show a recoverable error and do not display an unsaved change as durable.

**POC/MVP limitations:** Local guest/profile persistence only; no account sync.

**Future enhancements:** Account sync and pack-level favorites.

### 13. Downloads and Offline Support

**Classification:** VERIFIED empty state/control presence; UNKNOWN download behavior.

**Purpose:** Determine whether offline audio is necessary before implementation.

**Decision:** Download/offline support is P2 and is not required for P0/P1 acceptance. Implement only if selected for an MVP release and only after offline playback rights/storage behavior are verified. The app MAY simulate a downloaded-item state with mock data.

**If implemented:** Download status/progress, downloaded listing, delete, storage availability, and offline playback.

**Acceptance criteria:**
- Offline playback works for a downloaded item while network access is unavailable.
- Downloaded storage can be deleted and availability updates immediately.

**POC limitations:** No complex queue, resumable download pipeline, or quota management unless specifically added.

**Future enhancements:** Selective sync, storage controls, background downloads, and removal policies.

### 14. Reminders and Notifications

**Classification:** P2; INFERRED settings pattern; UNKNOWN permission/scheduling behavior.

**Purpose:** Provide basic optional local meditation reminders.

**Main functionality:** Enable/disable reminder, choose time, permission explanation, local schedule, and preference persistence.

**Acceptance criteria:**
- A denied or unavailable permission leaves reminders disabled with a clear explanation.
- One enabled reminder is scheduled for the selected time.
- Disabling a reminder cancels the locally scheduled notification.

**POC limitations:** No server push notifications or remote reminders.

**Future enhancements:** Multiple reminders, recurring schedule rules, and action-based resume.

### 15. Profile and Settings

**Classification:** VERIFIED reference settings inventory and existing POC theme setting; PROPOSED local-profile settings.

**Purpose:** Let users configure local preferences and access app information.

**Main functionality:** View and edit the active local profile's display name, view whether the app is in guest mode, and edit supported local preferences such as theme and audio defaults. Existing theme preference behavior remains available. Reminder preferences remain P2 and MUST be clearly disabled until implemented.

**User interactions:** Open Profile from Settings; view/edit/cancel/save the display name; open supported preference controls; enter the local profile selector; log out from a profile.

**States:** Guest profile, saved local profile, editing, saving, saved, invalid input, and recoverable persistence error.

**Persistence and navigation:** Profile details and user preferences persist locally and remain associated with the selected local profile. Settings and Profile routes return to the existing tab/stack context. Logout ends the local session but preserves profile data and does not delete history or favorites.

**Accessibility:** Profile fields have persistent labels, validation is announced, save/cancel/logout controls have accessible names and roles, and logout requires a clear confirmation.

**Acceptance criteria:**
- Editing and saving the display name remains correct after app restart.
- Changing theme and supported audio preferences persists for the active profile; guest preferences remain separate.
- Logout ends the active session without deleting its profile or data.
- Unsupported or unavailable settings are hidden or clearly marked.

**POC/MVP limitations:** No account synchronization, health integration, private/profile-protected data, or P2 reminder implementation.

**Future enhancements:** Account management, health integration, accessibility settings, and privacy controls.

### 16. Local Login and Profile Sessions

**Classification:** PROPOSED local-only MVP flow; UNKNOWN as a verified reference behavior.

**Purpose:** Provide a lightweight local profile-selection experience alongside guest use. This is not authentication and MUST NOT claim to verify a person's identity.

**Main functionality:** A login/entry screen lists saved local profiles and offers Create Profile and Continue as Guest. Create Profile requires only a non-empty display name. No password, PIN, email, backend account, or remote session is required. Display names are not unique identifiers. Continue as Guest uses a persistent guest identity.

**User interactions:** Select a saved profile; create a profile; continue as guest; persist the active choice across app restart; log out and return to profile selection.

**States:** Loading, first launch, no saved profiles, profile list, creating, active guest, active local profile, logging out, and recoverable storage error.

**Persistence and navigation:** Persist profile records and active local session. Migrate existing device-global POC favorites, progress, history, and course progress to the guest identity without data loss. Keep guest and local-profile activity separate; do not silently merge guest data into a profile. Logout clears only the active session. Profile selection is convenience only and does not protect data from other device users.

**Accessibility:** Profile choices have meaningful accessible labels, creation errors identify the field, actions are operable without gestures, and focus moves predictably after selection/logout.

**Acceptance criteria:**
- A user can create a local profile, select it after restart, edit its display name, and log out.
- A user can continue as guest without creating a profile; guest state survives restart.
- Local session state is restored after normal app restart and cleared by logout.
- Profile-scoped and guest data remain separate; existing POC data is retained under the guest identity.
- No password or PIN is requested or stored; no backend request or claim of identity verification occurs.

**POC/MVP limitations:** No real authentication, credential recovery, account sync, encrypted/private profile separation, or remote personal data.

**Future enhancements:** Real authentication only after an approved backend/security design; any guest-to-account migration requires separate consent and scope.

### 17. Sleep Library

**Classification:** VERIFIED reference Sleep section and section types; PROPOSED local MVP catalog and category behavior.

**Purpose:** Give users a dedicated, calm place to find sleep meditations, music, and ambient sounds.

**Main functionality:** A Sleep entry leads to sleep meditation sessions, sleep music, and ambient sound categories including rain, ocean, forest, wind, and white noise. Each named category has at least one playable item with individually verified rights for the intended app use. Sleep items expose title, category, artwork, duration or loop behavior, and a playable audio source.

**User interactions:** Open Sleep from Home or Explore; browse a category; open a sleep meditation or sound; favorite an item; start the common Sleep player.

**States:** Loading, populated category, empty category, unavailable item, and recoverable catalog/audio error.

**Persistence and navigation:** Catalog items are locally available in the POC. Favorite state follows Feature 12. Sleep details open the common player and return to the originating Sleep/category route.

**Accessibility:** Categories and content rows have descriptive accessible names and roles; decorative artwork is not the sole source of meaning; loading, empty, and unavailable states are announced.

**Acceptance criteria:**
- Sleep is reachable from an existing Home/Explore entry without changing the primary tab structure.
- The library separates sleep meditations, sleep music, and ambient sounds; every required ambient category has at least one playable, individually licensed item.
- Each playable item opens the common player with the correct title, source, and duration/loop behavior.
- Empty and unavailable content can be understood and recovered from without blocking other categories.
- No placeholder or unlicensed track is presented as playable production content.

### 18. Asset Sourcing and Licensing

**Classification:** PROPOSED requirement; asset legality and attribution are UNKNOWN until each asset is individually reviewed.

**Purpose:** Ensure artwork and meditation/ambient audio can legally be bundled and used in the POC/MVP.

**Requirements:** Images MAY be sourced from Unsplash, Pexels, or Pixabay; audio MAY be sourced from Pixabay Music or the YouTube Audio Library only when the specific asset terms permit download, modification if needed, redistribution/bundling in the app, and the intended use. Each asset MUST be reviewed individually. The existence of a source link or a general platform license is not sufficient proof of rights.

**Asset record:** For every bundled image or audio asset, record local filename, source page/URL, asset title, creator, exact license and version/URL, required attribution text, retrieval date, permitted use/redistribution conditions, and any restrictions in the existing asset manifest.

**Prohibited assumptions:** Arbitrary YouTube videos MUST NOT be downloaded or reused as audio. An asset with unclear or incompatible redistribution rights MUST NOT be bundled. REA screenshots, Medito branding, and Medito-owned artwork MUST NOT be repackaged as app assets.

**Acceptance criteria:**
- Every shipped image/audio file has a complete, reviewable manifest entry.
- Attribution is shown in-app or in an accompanying attribution surface whenever its license requires it.
- Every audio source has a license that permits the planned playback and app distribution.
- A reviewer can identify assets that are missing a verified license; such assets are excluded from the build.

## User Journeys

1. **Launch:** Guest opens app, completes or skips minimal onboarding, and opens Home.
2. **Discover:** User opens Explore/Search or a Home collection and selects a meditation.
3. **Review:** User reads title, description, duration, artwork, and narrator; sees available actions.
4. **Play:** User starts the player, controls playback, and closes or backgrounds the app.
5. **Complete:** User reaches the completion threshold and receives success feedback.
6. **Progress:** User opens Progress/History and sees the local completion.
7. **Save:** User adds/removes a favorite and reopens it from Favorites.
8. **Courses:** User opens a course, starts ordered sessions, and resumes progress.
9. **Local profile:** User selects or creates a local profile, edits its display name/preferences, or continues as a guest; logout returns to profile selection without deleting local data.
10. **Sleep:** User browses sleep meditations/music/ambient sounds, starts a sleep track, sets a timer, backgrounds playback where supported, and returns to a faded/stopped player after expiry.
11. **Discover:** User searches or browses categories, applies/clears duration filters, and reopens a recently played item.
12. **Breathing:** User selects a breathing pattern and duration, starts/pauses/resumes/stops, and receives a completion record only after the configured active duration.
13. **Optional settings:** User changes theme/preferences or enables a P2 local reminder.

## Screen Inventory

### VERIFIED Primary and Utility Screens

These are VERIFIED REA/reference screens and interaction patterns; this label does not mean the screen is implemented in the current POC.

- Home
- Explore
- Search
- Settings
- Welcome and Welcome player
- Your Daily configuration, player, and completion
- Consistency and History
- Sleep pack and its meditation, stories, music, and nature sections
- Featured, Friends, Teachers, Techniques, Palouse, Mantra, and Mindfulness Man collection screens
- Full-screen audio player and applicable selectors
- Course overview
- Challenges overview/detail
- Downloads
- Favorites
- Emergency collection
- Timer/Stopwatch
- Quote share sheet

### PROPOSED MVP Additions

- Branded-but-original onboarding screens
- Meditation detail fallback screen
- Library/category empty/loading/error screens
- Local login/profile selector, create-profile, profile, and profile-settings screens
- Sleep library/category/detail and sleep-player timer controls
- Category and duration filters and recently played content in existing Discover/Search surfaces
- Profile-aware Favorites and date-based Progress/History screens
- Breathing pattern/duration selection and guided-session screen

## Navigation Requirements

- Persistent bottom tabs SHALL remain available for Home, Explore, Search, and Settings.
- Primary detail screens SHALL return to their invoking route.
- The player SHALL be a shared modal/full-screen experience.
- Navigation parameters SHALL use typed IDs and SHALL NOT transmit sensitive data.
- Android hardware Back SHALL not dismiss the app unexpectedly when the player or a detail stack can be popped.
- On first use or after logout, users SHALL be able to select a saved local profile, create one, or continue as guest.
- Sleep library/detail routes SHALL use the shared player and return to the invoking Sleep/category route.
- Favorites and Progress/History SHALL reuse their existing stack destinations; Breathing SHALL be reachable from Home and return to its caller.
- Recently played items SHALL navigate to their existing content detail/player routes.
- Optional deep links are deferred.

## Data Models

- **Meditation:** ID, title, description, artwork reference, duration, optional narrator/instructor, audio source reference, category, and pack/collection membership.
- **Collection:** ID, title, description, artwork reference, section/session items, and origin.
- **Course:** ID, title, description, ordered sessions, optional progress metadata.
- **SessionProgress:** Session ID, position, completion status, started/completed timestamps, and duration.
- **Favorite:** Content ID, content type, and locally saved timestamp.
- **HistoryEntry:** Unique completed-playback ID, session ID, completion timestamp, device-local activity date, credited selected duration, and source/course context.
- **LocalProfile:** Local profile ID, display name, and creation/update dates; it contains no credential.
- **LocalSession:** Active guest/profile identity and session update date; it is a local selector, not identity verification.
- **RecentPlay:** Content ID/type and most recent playback-start date.
- **SleepContent:** Playable sleep meditation/music/ambient item, category, audio source, artwork, duration/loop behavior, and asset attribution reference.
- **SleepTimer:** Selected duration, remaining/expiry state, and associated sleep playback, when restoration is supported.
- **BreathingPattern:** Name and inhale/hold/exhale/post-exhale durations.
- **BreathingSession:** Pattern, selected duration, start/completion dates, and completion status.
- **Preference:** Theme, reminder settings, approved audio preferences, and any breathing defaults.
- **AssetRecord:** Local file, source, creator, license/terms, attribution, retrieval date, and permitted use.
- **DataSource:** Mock, local, or future remote classification.

Mock/valid test audio sources MUST be clearly identified. Profile, favorites, progress, and preferences are local and profile-scoped or guest-scoped. No password, fake backend endpoint, or undocumented API contract SHALL be introduced.

## Feature Dependencies

| Feature | Depends on |
|---|---|
| Home | Foundation, design system, navigation, library |
| Library/discovery | Foundation, design system, navigation, mock data |
| Meditation details | Library/discovery, favorites |
| Audio player | Foundation, meditation details, mock/local audio |
| Progress/history | Player completion, local persistence |
| Courses | Library, player, progress |
| Favorites | Detail/list surfaces, local persistence |
| Onboarding | Foundation, local persistence |
| Settings/reminders | Foundation, local persistence, notification capability |
| Downloads | Player, Expo-compatible storage/download support |
| Local profile/session | Foundation, local persistence, guest/profile ownership policy |
| Sleep | Discovery/catalog, licensed audio, common player, background/timer capability |
| Breathing | Foundation, design system, local session history |
| P2 reminders | Foundation, local persistence, notification capability |

## Non-functional Requirements

### Mandatory Functional Quality

- Functional Requirements SHALL be testable and unambiguous.
- All user-visible features SHALL use the shared design system.
- Important business logic SHALL have appropriate unit and integration tests.
- Mock content and audio SHALL be replaceable through repositories.

### Platform and Maintainability

- Android and iOS SHALL be supported through Expo.
- TypeScript SHALL be strict and no `any` SHALL be used.
- UI, business logic, navigation, and services SHALL be separated.
- Redux Toolkit SHALL manage appropriate client state.
- TanStack Query SHALL own server data/caching when remote data is added.
- Axios SHALL provide centralized future API communication.
- Dependencies SHALL be justified and Expo compatibility SHALL be verified before native integration.

### Accessibility

- Controls SHALL have accessible names and roles.
- Text and controls SHALL meet adequate contrast and target-size expectations.
- Supported layouts SHALL not rely on gestures for essential actions.
- Loading and completion feedback SHALL be perceivable without motion.
- Breathing phases and sleep timer status SHALL also be communicated through text/accessibility announcements; animation alone SHALL NOT carry essential instructions.
- The breathing circle SHALL respect reduced-motion preferences and SHALL have a non-animated alternative.

### Performance and Resilience

- Navigation SHALL remain smooth on supported devices.
- Mock lists SHALL support scrolling without blocking startup.
- Audio loading SHALL expose a bounded loading state and recoverable error.
- Sleep timer expiry SHALL be testable while playback is backgrounded where the platform supports background playback; unsupported platform behavior SHALL be stated accurately.
- Search results and local progress views SHALL remain responsive with the MVP mock catalog and local history.
- Large artwork SHALL be cached or sized appropriately.
- Local state reads/writes SHALL not block core UI transitions.

### Privacy and Security

- Profile, guest, favorites, progress, and preference data SHALL remain local for this MVP; local profile selection is not identity verification or a privacy boundary.
- The app SHALL NOT request or store plaintext passwords, PINs, or remote authentication tokens for local profile selection.
- Notification and storage permissions SHALL be requested only when the user enables the relevant feature.
- Sensitive values SHALL not be logged or stored as source-code secrets.
- Remote API details SHALL remain centralized and SHALL NOT be invented.
- Profile/guest data SHALL not be merged or exposed across local identities without an explicit user action and approved migration behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST run on Android and iOS using the approved Expo/React Native/TypeScript stack.
- **FR-002**: System MUST use feature-based modules and strict TypeScript.
- **FR-003**: System MUST provide Home, Explore, Search, and Settings primary navigation and typed routes for approved feature destinations without adding a duplicate Discover tab.
- **FR-004**: System MUST render structured mock meditation content and details.
- **FR-005**: System MUST prevent overlapping audio instances.
- **FR-006**: System MUST provide play, pause, seek, +/-15-second, loading, error, completion, resume, and supported background audio behavior for meditation and sleep content.
- **FR-007**: System MUST persist favorites locally for the active local profile or guest and MUST support tracks and collections.
- **FR-008**: System MUST record and display completed sessions, credited meditation duration, date-based activity, current streak, and history.
- **FR-009**: System MUST count a meditation as complete only at 100% of its selected playback duration; repeated completed playbacks are separate events and incomplete playbacks receive no completion credit.
- **FR-010**: System MUST provide course listing, details, ordered sessions, and local start/resume state.
- **FR-011**: System MUST provide explicit loading, empty, error, and success states for relevant screens.
- **FR-012**: Optional downloads MUST remain disabled unless offline playback is approved for implementation.
- **FR-013**: Reminders MUST remain optional and use local notifications when explicitly enabled.
- **FR-014**: The app MUST provide guest access and local profile selection/creation without representing it as real authentication or requiring/storing a password.
- **FR-015**: The app MUST preserve a calm and accessible experience across all core screens.
- **FR-016**: Mock, local, and remote data sources MUST be clearly separated behind repositories.
- **FR-017**: The app MUST persist local profile/session state, editable display name, and supported profile preferences; logout MUST end the active session without deleting its profile data.
- **FR-018**: Existing POC favorites, progress, history, and course data MUST remain available under the guest identity when local profiles are introduced.
- **FR-019**: The app MUST provide Sleep categories for sleep meditations, sleep music, and ambient sounds including rain, ocean, forest, wind, and white noise, with at least one playable item per required category whose individual license permits app use.
- **FR-020**: The Sleep player MUST expose supported playback controls and timer presets of 15, 30, 45, and 60 minutes plus a valid custom duration; active playback MUST fade to silence over 30 seconds and stop when the timer expires.
- **FR-021**: The Sleep player MUST continue audio/timer in the background on supported Android and iOS app builds and restore item, position, and timer state where technically supported without unexpectedly autoplaying after process restart.
- **FR-022**: Discover MUST support local search, category browsing, the defined duration filters, recently played items, and initial/no-results/loading/error/empty states as applicable.
- **FR-023**: Favorites MUST show All/Tracks/Packs, persist across restart, allow add/remove/open actions, and handle unavailable content without crashing.
- **FR-024**: Progress MUST calculate current streak from consecutive device-local dates with at least one completed meditation; repeated completions on one date count once for streak but each count toward session totals and duration.
- **FR-025**: Incomplete or sleep-timer-stopped meditation MUST remain resumable but MUST NOT count toward completed duration, completed-session history, daily completion, or streak.
- **FR-026**: The app MUST provide guided breathing with the specified patterns, phase cues, animated circle, configurable duration, start/pause/resume/stop, and one local completion record only when the chosen active duration completes.
- **FR-027**: Breathing completions MUST remain separate from meditation duration, history, and streak; an early stop MUST NOT create a completion.
- **FR-028**: Every bundled image/audio asset MUST have verified individual usage/redistribution terms and a complete source, creator, license, attribution, and retrieval-date record.
- **FR-029**: The app MUST NOT assume arbitrary YouTube videos are available for download or reuse; an asset with unverified or incompatible terms MUST NOT be bundled.
- **FR-030**: New screens MUST reuse the existing POC design language and accessible loading, empty, success, and error patterns without copying protected reference branding or assets.

### Key Entities *(include if feature involves data)*

- **Meditation**: A playable content item with identifying, descriptive, artwork, duration, and audio metadata.
- **Collection**: A categorized group of meditation content, sessions, or tracks.
- **Course**: An ordered program of meditation sessions with local progress.
- **SessionProgress**: A session's playback position and completion status; incomplete positions remain resumable without completion credit.
- **Favorite**: A locally saved reference to meditative content.
- **HistoryEntry**: A uniquely completed playback and credited duration record with both completion timestamp and device-local activity date.
- **Preference**: A guest-selected theme, reminder, or audio setting.
- **LocalProfile**: A local profile identity with display name and local preferences; it does not represent a verified identity.
- **LocalSession**: The active guest or local-profile selection.
- **RecentPlay**: A locally recorded content item and its latest playback-start date.
- **SleepContent and SleepTimer**: Sleep audio metadata/category and optional timer/restore state.
- **BreathingPattern and BreathingSession**: Phase durations, selected session duration, and local completion state.
- **AssetRecord**: Asset source and individual license/attribution information.

## Acceptance Criteria

- **AC-001**: A user can launch the POC and complete discovery-to-playback on a Home or Explore route.
- **AC-002**: A valid test audio item starts, pauses, seeks, resumes, completes, and does not overlap with another item.
- **AC-003**: Search and catalog browsing produce populated and empty states from mock data.
- **AC-004**: Favorites persist across app restart and can be removed.
- **AC-005**: Progress persists locally and records a meditation completion only after playback reaches 100% of the selected duration.
- **AC-006**: A mock course shows ordered sessions and start/resume behavior.
- **AC-007**: Primary, detail, modal, and back navigation work without account requirements.
- **AC-008**: Loading, empty, error, and success states are represented for relevant core flows.
- **AC-009**: Core screens meet shared accessibility and visual consistency rules.
- **AC-010**: P2 downloads and reminders remain optional and do not block P0/P1. Local profile selection is not real authentication, and guest use remains available.
- **AC-011**: A local profile can be created, selected after restart, edited, and logged out of without deleting its local data; guest data remains separate.
- **AC-012**: Sleep categories include sleep meditations, music, and the required ambient types, each with a playable item whose license permits app use; the shared player supports play/pause, seek, volume where available, background playback on supported Android/iOS builds, and platform-qualified lock-screen controls.
- **AC-013**: Sleep timers offer 15/30/45/60-minute presets and valid custom durations; after expiry active audio fades linearly to zero over 30 seconds and stops, while paused playback stops immediately.
- **AC-014**: App relaunch never unexpectedly starts audio; where supported, the previous sleep item, position, and remaining timer are restored.
- **AC-015**: Search and category browsing support the defined duration filters, reset/clear behavior, recent-played ordering, and prompt/no-results/empty/recoverable-error states.
- **AC-016**: Favorites persist across restart for tracks and collections; all filters work; unavailable entries are recoverable and removable.
- **AC-017**: Progress records one history event per fully completed playback; incomplete playbacks are resumable but receive no completed duration or streak credit; repeated completions count separately except for streak dates.
- **AC-018**: Current streak counts consecutive device-local calendar dates backward from today if there is a completion today, or backward from yesterday if there is no completion today but one yesterday; otherwise it is zero. Multiple completions on one date count as one streak day.
- **AC-019**: Breathing patterns present correct phase cues and circle direction; pause/resume preserves phase and remaining duration; a completed session records once and early stop records no completion.
- **AC-020**: Every shipped asset has individually verified license/redistribution terms and a complete manifest record; attribution is presented wherever required.
- **AC-021**: New screens meet the existing design/accessibility requirements and expose relevant loading, empty, success, and error states without relying on motion or color alone.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 90% of test users can start a meditation from Home or Explore in under 60 seconds on the first attempt.
- **SC-002**: 95% of test playback actions (play, pause, seek, skip, resume) complete within one second with correct visible state.
- **SC-003**: 95% of test users can identify and open Favorites and Progress during a 5-minute usability session.
- **SC-004**: One test playback can complete and create exactly one history entry with no duplicates.
- **SC-005**: Core flows pass on supported Android and iOS form factors without a blocking layout or navigation failure.
- **SC-006**: 90% of first-time test users reach the player without confusion during a usability session.
- **SC-007**: Optional network/audio failure tests reach a recoverable error state in 100% of attempts.
- **SC-008**: In 100% of profile-flow tests, a created profile and its preferences can be restored after restart, logout preserves saved data, and guest data remains separate.
- **SC-009**: 95% of test users can find and start a sleep track from the Sleep library in under 60 seconds without assistance.
- **SC-010**: On each supported Android/iOS device configuration, a sleep timer stops playback after its selected active-playback duration plus no more than 30 seconds of fade, and background audio continues; unsupported lock-screen behavior is identified before release.
- **SC-011**: 95% of local search and category-filter actions on the MVP catalog show the expected results in under one second.
- **SC-012**: 100% of tested favorite add/remove and unavailable-content cases preserve list consistency after app restart.
- **SC-013**: 100% of progress tests produce correct totals, daily activity, and streak for repeated completions, incomplete playback, and date boundaries.
- **SC-014**: 100% of breathing tests preserve phase/time across pause/resume and create exactly one completion only when the configured active duration finishes.
- **SC-015**: 100% of bundled images and audio have a verified manifest entry and meet their individual license and attribution requirements.

## Risks and Assumptions

### Assumptions

- The POC uses structured mock meditation and collection data.
- Valid test audio sources are available locally or through permitted test URLs.
- The MVP keeps guest access and adds non-secure local profile selection; neither requires a backend.
- Local persistence is sufficient for profiles, preferences, favorites, progress, recent plays, and breathing records.
- Existing guest records remain guest-owned; creating/selecting a local profile does not silently merge guest data.
- The current device-local calendar date at completion defines the recorded activity date.
- Sleep timers pause while playback is paused, continue while supported background playback is active, and fade for 30 seconds at expiry.
- Custom sleep timers allow 1-180 whole minutes; breathing sessions allow 1-30 whole minutes.
- Research artifacts describe the intended reference interaction rather than a legally protected implementation target.
- The POC supports Android and iOS in Expo.

### Risks

- Reference research contains unknown behaviors that SHOULD NOT be inferred as confirmed requirements.
- Audio capability differences across Expo versions and devices may affect background playback.
- Lock-screen controls, background timers, and sleep-state restoration may differ by device/OS and are not guaranteed until verified in this POC.
- Long media sessions may drain battery or encounter OS interruptions.
- Mock content can be mistaken for production catalog data.
- Local profile selection does not protect profile data from other people with device access.
- Existing local data must be migrated to guest ownership without loss when profile scoping is introduced.
- Some existing audio assets may not have sufficiently explicit redistribution terms for app bundling.
- The existing asset manifest does not identify a specific redistribution license for its rain ambience source; that asset's app-bundling rights remain UNKNOWN until verified.
- Optional P2 scope may expand if priorities are not enforced.
- Local persistence can be lost on reinstall or device reset.
- Sharing or external commerce behavior may require unapproved services.

### Mitigations

- Use evidence labels and preserve unknown items explicitly.
- Add a short Expo audio compatibility check before implementation.
- Keep audio logic isolated and test with representative audio.
- Make source and storage classifications explicit in the data layer.
- Validate background playback, timer expiry, and fade on supported devices before claiming platform support.
- Version data migration and verify guest data is preserved.
- Verify each asset's individual terms and attribution before bundling.
- Defer P2 features unless selected for a release.
- Use original assets and non-production test data.

## Assumptions

- Stable startup does not require internet access when mock content and local test audio are bundled.
- No production backend or documented API contract exists.
- The initial POC is guest-first; the MVP preserves guest access and adds local profile selection without real authentication.
- A completed session means 100% of the selected playback duration reached by default.
- Incomplete meditation and sleep-timer-stopped playback do not count as completed practice; they remain resumable.
- Each fully completed playback creates its own progress event; streak dates are counted once per device-local calendar date.
- Breathing completions are recorded separately and do not affect meditation totals or streak.
- P2 downloads and reminders remain excluded from P0/P1 acceptance unless separately selected.
- Real authentication, credentials, and backend sync are out of scope; local profile selection is a convenience, not identity verification.
- Asset sources and licenses must be checked individually; source-site availability alone does not grant app redistribution rights.
- The existing Medito research is planning evidence, not a license or instruction to copy branding/assets.

## Future Scope

- Backend catalog and search integration.
- Real account authentication, secure account management, and cross-device synchronization.
- Personalized recommendations and goal-based onboarding.
- Offline downloads with storage controls.
- Local reminders and richer notification controls.
- Queue, expanded sleep controls, custom breathing patterns, and chapter navigation.
- Challenge streak rules and cloud history.
- Community, support, external commerce, and health integrations only with approved contracts and scope.
