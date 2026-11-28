# Maestro workspace

This workspace contains small, read-only Maestro flows for the installed Medito app.

- App ID: `meditofoundation.medito`
- Flows: [`flows/`](flows/)
- Screenshots from the ADB session: [`../../screenshots/`](../../screenshots/)

From this directory, run an individual flow with `maestro test flows\home.yaml` on a machine with Maestro and a connected Android device. The CLI was unavailable during this exploration, so the flows were authored but not executed or schema-validated here. The app should already be past its one-time welcome overlay. No flow clears app data or activates playback, purchases, account changes, downloads, favorites, or timers.

Maestro `takeScreenshot` actions write to the flow artifact bundle. The captured device screenshots in the repository-level `screenshots` folder were produced with ADB.
