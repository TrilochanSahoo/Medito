# Medito meditation player analysis

## Entry points

Confirmed player entry points:
- Home Welcome card
- Your Daily configuration
- Playable collection/session routes
- Representative Sleep and featured-content routes

## Player layout

The player is a full-screen audio screen. Existing captures show:
- Session title/voice/context
- Seek/progress bar
- Position/duration
- Play/Pause
- Backward/forward 15-second controls
- Repeat
- Playback speed
- Background sounds
- Close
- Download audio
- Report issue

Evidence: `screenshots/phase-2-2026-11-17/player/player-playing-before-background.png`, `screenshots/phase-2-2026-11-17/player/player-paused.png`, `screenshots/phase-2-2026-11-17/player/player-after-play-tap.png`.

## Available controls

| Control | Evidence | Confirmed behavior |
|---|---|---|
| Play/Pause | Player captures | Toggled playback; paused position remained seekable |
| Seek bar | `paused-before-seek.png`, `paused-after-seek.png` | Direct position change observed |
| Skip back 15 seconds | `paused-after-skip-back.png` | Position changed backward |
| Skip forward 15 seconds | `paused-after-skip-forward.png` | Position changed forward |
| Speed | `speed-options.png` | 0.6x-1.0x options; 0.8x selected and 1.0x restored |
| Repeat | `repeat-off.xml`, `repeat-on.xml` | Off, Repeat Once, Repeat Forever; Off restored |
| Background sounds | `background-sound-selector.png` | 50% volume, bells, ambience list |
| Close | Welcome close captures | Returns to the invoking Home state |
| Download audio | Player hierarchy/capture | Control is visible; action not activated |
| Report issue | Player hierarchy/capture | Control is visible; action not activated |

## Background sounds

Observed choices:
- None
- Chimes and Tones
- Fireplace
- Peaceful moment
- Rain
- River
- Safe haven
- Shower
- Spring Field
- Static noise
- Summer night
- Waves
- Wind chimes
- French Cafe

The selector also showed volume and Beginning/Middle/End bell controls.

Evidence: `screenshots/phase-2-2026-11-17/player/background-sound-selector.png`, `screenshots/phase-2-2026-11-17/player/background-sound-scroll.png`, `screenshots/phase-2-2026-11-17/player/background-sound-bottom.png`.

## Background playback

Playback was started and the app returned to the launcher. Android media-session state reported `PLAYING` and an advancing position. This confirms playback can continue with the app backgrounded.

Evidence: `screenshots/phase-2-2026-11-17/player/background-playback-home.png`, `screenshots/phase-2-2026-11-17/player/background-playback-return.png`.

## Completion behavior

The 3-minute Daily session reached a completion screen. The screen showed completion and updated consistency with a one-day streak. History gained or reflected the 11:08 AM Daily entry, with an earlier 8:44 AM entry already present.

Evidence: `screenshots/phase-2-2026-11-17/player/daily-session-complete.png`, `screenshots/phase-2-2026-11-17/cards/consistency-after.png`, `screenshots/phase-2-2026-11-17/cards/stats-history-after.png`.

## Playing vs paused and seek states

- Initial player: playback active.
- Paused player: paused state while seek/skip controls remain available.
- Seek and skips: tested while paused.
- Repeat and speed: each had a selector; restored to defaults after testing.

## Controls not observed

- No previous/next track control was visible in inspected player captures.
- No sleep timer appeared in the player or background-sound sheet.
- No explicit playlist queue was observed.

Absence here is evidence of not observing a control, not proof that no context-specific implementation exists.

## Unknown behavior

- Screen-lock behavior was inconclusive.
- Download, offline storage and deletion behavior was not tested.
- Report issue destination/form was not activated.
- Completion behavior for Welcome, Sleep, and featured collections was not tested to completion.
- Media notification/lock-screen controls were not exhaustively inspected.
- Error states for network/audio failure were not evidenced.

