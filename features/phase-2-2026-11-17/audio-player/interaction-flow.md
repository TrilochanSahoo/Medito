# Audio player interaction flow

1. Start a 3-minute Daily meditation from its configuration. Inspect playing and paused states.
2. Seek and use skip back/forward by 15 seconds. Open playback speed, set 0.8x, then restore 1.0x.
3. Open repeat choices, inspect Off / Repeat Once / Repeat Forever, and restore Off.
4. Open Background sounds and inspect volume, session bells, and available sounds. No sleep timer was found there.
5. Return to the player, complete the Daily meditation, and inspect its completion/progress state.
6. For background behavior, begin playback and return to the launcher. `dumpsys media_session` reported PLAYING and an advancing position.
7. Close/pause other sample tracks rather than allowing them to complete. Device-lock behavior was not conclusively tested and no authentication was bypassed.

Evidence: [player paused](../../../screenshots/phase-2-2026-11-17/player/player-paused.png), [seek controls](../../../screenshots/phase-2-2026-11-17/player/paused-after-skip-forward.png), [speed selection](../../../screenshots/phase-2-2026-11-17/player/speed-0-8-selected.png), [restored speed](../../../screenshots/phase-2-2026-11-17/player/speed-1-0-restored.png), [background playback](../../../screenshots/phase-2-2026-11-17/player/background-playback-home.png).

## Recording limitation

ADB `screenrecord` failed with exit code 139 at normal and reduced settings. No video was produced. Screenshots and UI hierarchy dumps were used instead.
