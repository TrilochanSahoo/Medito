# Data Model: Local-First Meditation MVP

The schema is local to the installed app. SQLite is the durable authority for structured entities; Redux contains only hydrated session/player UI state. There is no remote identity, credential, or browser `localStorage` model.

## Ownership

`OwnerId` is either the reserved string `guest` or a generated local profile ID. Every favorite, playback position, course-progress row, history entry, preference, recent play, sleep snapshot, and breathing completion belongs to exactly one owner. Repository methods receive `OwnerId` explicitly.

Creating/selecting a profile does not copy or merge guest records. Logout clears the active session but preserves all owner records. Owner change stops and flushes any active playback under the previous owner before switching.

## Entities

### LocalProfile

| Field | Type | Constraints |
|---|---|---|
| profileId | string | Primary key; locally generated, not a credential |
| displayName | string | Trimmed; non-empty; no uniqueness requirement |
| createdAt | ISO timestamp | Required |
| updatedAt | ISO timestamp | Updated on profile edit |

No password, PIN, email, token, or remote-auth state exists.

### LocalSession

| Field | Type | Constraints |
|---|---|---|
| singletonId | integer | Always `1` |
| ownerId | OwnerId or null | `guest`, existing profile ID, or null after logout |
| updatedAt | ISO timestamp | Required on selection/logout |

Null means the profile/guest entry gate must be shown; it does not mean a new guest's data should be created automatically.

### Preference

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Primary key |
| themeMode | `light` / `dark` / `system` | Existing theme setting |
| audioSpeed | number | Existing supported speed; default `1` |
| selectedBreathingPattern | string? | Optional local default |
| breathingDurationMinutes | integer? | 1–30 when present |
| reminderEnabled / reminderTime | optional P2 fields | Remain disabled/unimplemented in this MVP |

`onboardingCompleted` is global and remains in AsyncStorage, not this profile-scoped record. Legacy guest theme/audio values are imported idempotently; the legacy key is retained until import succeeds.

### Favorite

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| contentId | string | Required |
| contentType | `meditation` / `collection` | Part of primary key; `meditation` represents any standalone playable track, including Sleep tracks |
| savedAt | ISO timestamp | Required |

Primary key: `(ownerId, contentId, contentType)`. An unavailable/deleted content reference remains valid until the user removes it.

### PlaybackProgress

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| contentId | string | Required |
| contentKind | `meditation` / `sleep_meditation` / `sleep_music` / `ambient_sound` | Part of primary key |
| positionSeconds | integer | `0 <= position <= duration` |
| durationSeconds | integer | Greater than zero |
| updatedAt | ISO timestamp | Required |
| status | `active` / `paused` / `completed` / `stopped` | Incomplete state remains resumable |

Primary key: `(ownerId, contentId, contentKind)`. Existing meditation progress migrates with `contentKind = meditation`. Timer-stopped playback is resumable but never creates a completion.

### HistoryEntry

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| id | string | Playback ID; unique within owner |
| contentId | string | Completed item |
| contentKind | `meditation` / `sleep_meditation` | Only completed meditation practice is counted |
| completedAt | ISO timestamp | Required UTC event time |
| activityDate | `YYYY-MM-DD` | Device-local calendar date at completion |
| durationSeconds | integer | Credited selected duration; positive |
| sourceId | string? | Optional course/collection context |

Primary key: `(ownerId, id)`. A unique playback ID yields at most one completion. Natural completion of a Sleep meditation counts as meditation practice; Sleep music and ambient-sound playback do not. Sleep-timer-stopped playback never earns completion credit.

### CourseProgress

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| courseId | string | Part of primary key |
| sessionId | string | Part of primary key |
| completed | boolean | Required |
| updatedAt | ISO timestamp | Required |

Primary key: `(ownerId, courseId, sessionId)`. Existing rows migrate to `guest`.

### RecentPlay

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| contentId | string | Part of primary key |
| contentKind | playable content kind | Part of primary key |
| startedAt | ISO timestamp | Last explicit playback start |

Keep at most ten distinct rows per owner, ordered newest first. Re-starting a content item updates its row; status polling does not write recent-play rows.

### SleepPlaybackSnapshot

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | One snapshot per owner |
| contentId / contentKind | string / Sleep kind | Associated playable Sleep item |
| positionSeconds | integer | Non-negative and no greater than duration |
| durationSeconds | integer | Positive |
| playbackState | `playing` / `paused` / `stopped` / `interrupted` | Persisted as a restore hint only |
| timerDurationSeconds | integer? | Preset or custom 1–180 whole minutes |
| timerRemainingSeconds | integer? | Present when paused |
| timerDeadlineAt | ISO timestamp? | Present while timer is running |
| updatedAt | ISO timestamp | Required |

The service reconciles deadline and native status on resume. This snapshot never starts playback automatically after restart/process death.

### BreathingCompletion

| Field | Type | Constraints |
|---|---|---|
| ownerId | OwnerId | Part of primary key |
| id | string | Unique completion ID |
| patternId | `box` / `relax` | Required |
| durationMinutes | integer | 1–30 whole minutes |
| completedAt | ISO timestamp | Required |
| activityDate | `YYYY-MM-DD` | Device-local completion date |

Only a fully completed session is persisted as a completion. Early stop creates no completion and breathing records do not contribute to meditation totals, history, or streaks.

### AssetRecord

Asset records live in `src/assets/ASSET_MANIFEST.md`, not SQLite. Each entry contains local filename, source page, asset title/creator, exact license and version/URL, attribution, retrieval date, permitted app redistribution/use, and restrictions. Assets lacking verified rights are excluded from the build.

## Migration from the Current POC

The existing database has no recorded schema version (`PRAGMA user_version` remains 0) and may already contain the four current tables. On version 0, distinguish a fresh database from legacy by checking `sqlite_master` and validate each existing table's columns with `PRAGMA table_info`. Migrate recognized legacy favorites, progress, history, and course-progress rows to the new owner-keyed tables under `guest`, preserving IDs and values. A missing legacy table can be initialized empty; an unexpected legacy schema must fail without dropping the database. Set `user_version = 1` only in the successful transaction.

Legacy history has UTC completion timestamps but no recorded local activity date. Derive `activityDate` using the device's current timezone during migration; the prior timezone at the historical completion cannot be reconstructed. Migrate the current AsyncStorage theme/audio preferences to guest only after the database migration succeeds, and keep the original preference value until import is confirmed.

## Derived Rules and State Transitions

- **Meditation completion:** create one HistoryEntry only at 100% of selected duration; repeated distinct playbacks count separately. Incomplete/timer-stopped sessions preserve resume position but add no totals, history, daily completion, or streak.
- **Streak:** count distinct consecutive local `activityDate` values backward from today when today has a completion; otherwise from yesterday if yesterday has one; otherwise zero. Multiple completions on one date count as one streak day.
- **Timer:** `idle -> running -> paused -> running -> fading -> stopped`; cancel returns to `idle`. The service tracks deadlines/remaining duration, not accumulated interval ticks. Pause/interruption freezes the timer; paused playback stops immediately if the timer expires.
- **Breathing:** `ready -> running <-> paused -> completed`; early stop exits without a completion record. Phase durations are derived from elapsed active time and selected pattern.
- **Session switch/logout:** save/stop current audio under its captured owner, clear the active session on logout, and require explicit selection before re-entry.
