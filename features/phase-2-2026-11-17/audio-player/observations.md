# Audio player observations

- Playback speed options observed: 0.6x through 1.0x. Tested 0.8x and restored 1.0x.
- Repeat options observed: Off, Repeat Once, Repeat Forever. Off was restored.
- Skip controls are 15 seconds in either direction; a seek bar is also present.
- Background Sound exposes volume and session-bell controls plus the listed ambience choices. No timer control appeared in the inspected sheet.
- Background playback continued after the app was backgrounded; media-session state and position advanced.
- No previous/next controls were observed. This does not prove they are absent in every content type.
- Screen-lock behavior remains inconclusive because the power-key test coincided with session completion. The secure keyguard was not bypassed.
- The Daily session completion updated the streak/history. Downloads and Report issue were not activated.
- ADB screen recording repeatedly crashed (exit code 139), including a reduced-resolution retry; no MP4 exists.
