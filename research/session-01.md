# Medito UI research — session 01

**Captured:** 2026-11-17  
**Device:** `4ca75c05` (`RMX3371`), Android 14  
**Package:** `meditofoundation.medito`  
**Foreground activity:** `meditofoundation.medito/.MainActivity.classic`

## Setup and safety

- `adb devices -l` reported the device as `device`; the installed package was found with `pm list packages`.
- The app launched successfully. A welcome overlay was dismissed to expose Home.
- The app binary was not modified or uninstalled. No login, account changes, purchase, subscription, download, favorite, playback, challenge completion, or timer-start action was performed.
- ADB screenshots are in [`screenshots/`](../screenshots/); corresponding UI hierarchy dumps are in this folder.
- REA-specific tools and the Maestro CLI were not available in the tool/command environment. Reusable Maestro flows were authored, but could not be run here.

## Screens explored

The four bottom navigation tabs were opened: Home, Explore, Search, and Settings. Home was scrolled to its featured/support content; Explore was scrolled through multiple catalog positions; Settings was scrolled to its lower sections. Search was checked in its empty prompt state and with the query `sleep`.

Safe subpages inspected:

- Home quick links: Course, Challenges, Downloads, Favorites, Emergency, and Timer.
- Course overview and a 30-day mindfulness challenge detail.
- Search results for `sleep` and the Sleep pack overview.
- Stopwatch mode, without starting it.

## Session summary

Medito presents meditation packs, individual tracks, stories, music, nature sounds, a course, challenges, an emergency collection, search, downloads, favorites, and a timer/stopwatch. The UI was responsive after short waits; no persistent loading/error state was observed. Downloads and Favorites were empty. Search showed 2 pack results and 35 track results for `sleep`.

## Areas not explored

- Playback, completion, offline download, and favorite flows were intentionally left untouched.
- Search result track details, most Explore catalog cards, the Home `Your Daily` and `Sleep` quick links, and additional Home featured/support cards remain unexplored.
- Account sign-in/sign-up, external links, and settings subpages were not opened. Authentication-dependent behavior is therefore unverified.
- No permissions, deep links, network/offline behavior, or reinstall/first-run state were tested.
