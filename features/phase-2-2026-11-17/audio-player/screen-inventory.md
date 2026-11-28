# Audio player screen inventory

## Player

- **Entry:** start a Daily meditation, open a playable session, or tap the Home Welcome card.
- **Visible/actions:** title/voice, progress/seek bar, Play/Pause, skip back/forward 15 seconds, Repeat, Close, Download audio, Background sounds, Playback speed, Report issue.
- **Observed:** seek and skip controls changed position; playback speed ranged 0.6x-1.0x; repeat options were Off, Repeat Once, Repeat Forever. 0.8x was tested and 1.0x restored; repeat Off was restored.
- **Evidence:** [initial player](../../../screenshots/phase-2-2026-11-17/player/player-after-play-tap.png), [paused](../../../screenshots/phase-2-2026-11-17/player/player-paused.png), [seek](../../../screenshots/phase-2-2026-11-17/player/paused-after-seek.png), [speed options](../../../screenshots/phase-2-2026-11-17/player/speed-options.png), [repeat](../../../screenshots/phase-2-2026-11-17/player/repeat-enabled.png).

## Background sounds

- **Visible:** volume at 50%, bells for Beginning/Middle/End, and sounds including None, Chimes and Tones, Fireplace, Peaceful moment, Rain, River, Safe haven, Shower, Spring Field, Static noise, Summer night, Waves, Wind chimes, and French Cafe.
- **Evidence:** [selector](../../../screenshots/phase-2-2026-11-17/player/background-sound-selector.png), [lower options](../../../screenshots/phase-2-2026-11-17/player/background-sound-bottom.png).

## Completion and exit/restoration

- **Observed:** Daily completion screen updated progress. Background playback remained PLAYING with advancing position after returning to the launcher. Welcome was paused and closed before completion; Home showed 0 of 4 sessions done.
- **Evidence:** [completion](../../../screenshots/phase-2-2026-11-17/player/daily-session-complete.png), [background playback return](../../../screenshots/phase-2-2026-11-17/player/background-playback-return.png), [Welcome close return](../../../screenshots/phase-2-2026-11-17/cards/home-welcome-close-after.png).

## Unobserved controls and states

- No previous/next track control or sleep timer was visible in the inspected player/sheets.
- Screen-lock playback behavior remains inconclusive; device reports a secure keyguard and was not bypassed.
