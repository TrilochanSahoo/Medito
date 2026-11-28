# Medito consolidated research summary

## Scope and method

This consolidation used existing repository artifacts only:
- `findings/` consolidated and session reports
- `journeys/` route journeys
- `navigation/map.md`
- `features/` feature inventories and observations
- `research/` UI hierarchy XML, Maestro drafts and session notes
- `screenshots/` and `screenshots/phase-2-2026-11-17/`

No app was launched and no existing exploration was repeated.

## Screen inventory

Confirmed primary screens are Home, Explore, Search, and Settings. Important sub-screens include Welcome, Your Daily configuration/completion, consistency and History, Sleep sections, Featured collections, course/challenges/emergency utilities, Timer/Stopwatch, and Shop.

The full evidence-backed inventory is in [screen-inventory.md](screen-inventory.md).

## Discovered features

Key feature areas:
1. Primary bottom navigation
2. Home dashboard and consistency
3. Welcome audio
4. Your Daily voice/duration setup
5. Common audio player
6. Sleep meditation, stories, music and nature
7. Featured and partner collections
8. Explore catalog and search
9. Downloads and favorites
10. Course and challenges
11. Emergency collection
12. Timer/Stopwatch
13. Settings and account entry
14. Quote customization/share
15. Shop to Support

The required per-feature fields are consolidated in [feature-inventory.md](feature-inventory.md).

## Navigation

The app is organized around four bottom tabs and a vertical Home dashboard with independent horizontal Featured and Shop carousels. Search routes into pack/track results. Collections route into detail/player surfaces. Utility routes include downloads, favorites, course, challenges, emergency and timer.

See [navigation-map.md](navigation-map.md).

## Confirmed journeys

Completed user journeys include:
- Launch and dismiss baseline onboarding
- Configure and complete one 3-minute Daily session
- Open/pause/close Welcome audio
- Search `sleep` and open the Sleep pack
- Explore representative Sleep, Featured and partner content
- Browse Shop and inspect three products
- Open quote sharing sheet
- Inspect Timer/Stopwatch
- Confirm Downloads and Favorites empty states

See [user-journeys.md](user-journeys.md).

## Player controls

Confirmed controls include play/pause, seek, +/-15-second skipping, speed, repeat, background sounds, close, download and report issue. Repeat was observed at Off/Once/Forever; speed at 0.6x-1.0x. No previous/next or sleep timer was observed. Background playback continued after returning to the launcher.

See [player-analysis.md](player-analysis.md).

## Reusable UI patterns

- Bottom tab shell
- Vertical detail/list page
- Horizontal card carousel
- Fixed Back/Share/Favorite control group on collection details
- Collection rows with start/session controls
- All/Tracks/Packs and category filter bars
- Full-screen audio player
- Bottom/overlay selectors
- Swipeable image galleries
- Sticky purchase controls and variant selectors
- Explicit empty states
- Populated idle configuration states

## State evidence

- **Populated:** Home, Explore, Search results, Sleep, Featured, course, challenges, emergency, Shop
- **Empty:** Downloads, Favorites
- **Initial prompt:** Search
- **Idle:** Timer, Stopwatch
- **Success:** Daily completion and History update
- **Background success:** Media session continued PLAYING
- **Loading:** no persistent evidence
- **Error:** no evidence
- **Success external actions:** no external share/purchase action was completed

## Unknown or unverified

The following remain unknown and must not be represented as confirmed behavior:
- Authentication and account sync
- Sign-in/subscription restrictions
- Complete Explore and Featured inventories
- Complete Search and Shop inventories
- Download and delete behavior
- Favorite add/remove behavior
- Course/track/challenge completion
- Timer running/pause/completion/background behavior
- Device-lock playback and notifications
- Next/previous/queue/sleep timer behavior
- Cart, bag, checkout, shipping, tax and purchase behavior
- External links and share destinations
- Network, loading, timeout and error recovery
- Permission prompts and health-connect integration
- Reinstall/first-run/restoration behavior
- Maestro and REA flow execution, as these tools were unavailable

## Evidence limitations

- ADB `screenrecord` failed with exit code 139; no video evidence exists.
- Maestro flows remain authored but unexecuted.
- Many existing Maestro and XML artifacts are read-only research evidence, not execution proof.
- Secure keyguard areas were not bypassed.
- No credentials, purchases, destructive account actions or durable preference changes were entered.

## Consolidated conclusion

The repository supports a complete evidence-backed inventory of observed screens, feature areas and navigation, plus partial journeys for playback and Shop. Unknown behavior is separated rather than inferred. The resulting documents are suitable for product/design planning, but they do not establish behavior beyond the captured evidence.
