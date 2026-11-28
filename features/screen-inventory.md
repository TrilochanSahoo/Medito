# Screen inventory — session 01

## Home

- **Entry point:** App launch or Home bottom tab.
- **Visible UI:** consistency score, featured “Welcome” session card, quick links (Your Daily, Downloads, Timer, Sleep, Challenges, Emergency, Favorites, Course), Featured/Teachers card, quote, and Shop to Support products.
- **Actions and destinations:** quick links open utility or collection screens; the featured session has a play control; Teachers and product cards appear tappable. Only Course, Challenges, Downloads, Favorites, Emergency, and Timer were opened. No session or product was activated.
- **Scroll behavior:** vertical page with a horizontal featured/product carousel. Captured the quick-link area and lower featured/support area.
- **Loading/empty:** content was present after launch; no persistent loading state observed.
- **Related features:** course, challenges, emergency content, utilities, discovery and merchandise support.
- **Evidence:** [`home.png`](../screenshots/home.png), [`home-scroll-1.png`](../screenshots/home-scroll-1.png), [`home-scroll-2.png`](../screenshots/home-scroll-2.png).

## Explore

- **Entry point:** Explore bottom tab.
- **Visible UI:** two-column catalog cards observed for Sleep, New Year challenge, Societal crisis, Friends of Medito, UCLA, Life, Getting active, Students & Graduates, Graduates, Empowerment, Techniques, Challenges, Meditation for sleep, Mantra, Mindfulness Man, and Walking meditation.
- **Actions and destinations:** catalog cards are tappable; card destinations were not opened in this session.
- **Scroll behavior:** vertically scrolling, two-column/masonry-style catalog. Multiple positions were captured; catalog exhaustion was not established.
- **Loading/empty:** catalog content was present; no persistent loading or empty state observed.
- **Related features:** themed packs, partner content, courses/challenges, and meditation techniques.
- **Evidence:** [`explore.png`](../screenshots/explore.png), [`explore-top.png`](../screenshots/explore-top.png), [`explore-bottom.png`](../screenshots/explore-bottom.png).

## Search

- **Entry point:** Search bottom tab.
- **Visible UI:** “Search meditations” field. Empty prompt reads “Find a pack or a session. Try sleep, anxiety or focus.” Query `sleep` showed Packs (2) and Tracks (35), including Sleep and Meditation for sleep.
- **Actions and destinations:** enter a query, clear it, switch between Packs and Tracks, open a result. The Sleep pack was opened; no track was started.
- **Scroll behavior:** results appear in a scrollable card grid/list; empty prompt occupies the content area before a query.
- **Loading/empty:** empty prompt observed before search; results rendered after query. No lasting loading state observed.
- **Related features:** pack discovery and individual meditation tracks.
- **Evidence:** [`search.png`](../screenshots/search.png), [`search-sleep-results.png`](../screenshots/search-sleep-results.png), [`search-sleep-pack.png`](../screenshots/search-sleep-pack.png).

## Settings

- **Entry point:** Settings bottom tab.
- **Visible UI:** Daily reminder (Off); Account / Sign in / Sign up; Support & Community (Donate, Shop, Telegram, WhatsApp); Customisation (Home Screen Widget, Theme—Dark, App Icon—Classic, Organize Home Layout, Silence phone during meditation—Off, Zen Mode—Off, Sync with Health Connect); Help & Legal (Help, Edit stats, Advanced).
- **Actions and destinations:** rows appear navigable. No settings rows, account screens, or external links were activated.
- **Scroll behavior:** vertical list; top and lower Customisation/Help & Legal portions captured.
- **Loading/empty:** content was present; no persistent loading state observed.
- **Related features:** reminders, account, support, appearance, home layout, wellness integration, help.
- **Evidence:** [`settings.png`](../screenshots/settings.png), [`settings-scroll-1.png`](../screenshots/settings-scroll-1.png), [`settings-scroll-2.png`](../screenshots/settings-scroll-2.png).
- **Authentication note:** Sign in / Sign up is visible, but authentication-dependent screens were not entered.

## Course overview — The Medito course

- **Entry point:** Home → Course.
- **Visible UI:** course artwork and description; Getting started, Learning to sit, Mindfulness, and Deepen your practice; fixed Back, Share, and Add to favorites controls.
- **Actions and destinations:** section rows appear navigable; no section or session was opened. Back returns to the previous screen.
- **Scroll behavior:** vertical course overview; lower section text extends below the first screen.
- **Loading/empty:** course content was available; no persistent loading state observed.
- **Related features:** structured mindfulness course.
- **Evidence:** [`course.png`](../screenshots/course.png).

## Challenges overview

- **Entry point:** Home → Challenges.
- **Visible UI:** description and rows for 30-Day mindfulness challenge, 30-Day compassion challenge, and Getting active.
- **Actions and destinations:** rows open pack details; Back, Share, and Add to favorites are visible. Opened the mindfulness challenge detail only.
- **Scroll behavior:** vertical list; lower rows can continue below the visible area.
- **Loading/empty:** populated; no persistent loading state observed.
- **Related features:** multi-day habit-building challenges.
- **Evidence:** [`challenges-overview.png`](../screenshots/challenges-overview.png).

## 30-Day mindfulness challenge detail

- **Entry point:** Challenges overview → 30-Day mindfulness challenge.
- **Visible UI:** pack description, Start control, session list (including “30 days of mindfulness” and “Day 2: Forming a habit”), completion indicators, Back, Share, Add to favorites, and More options.
- **Actions and destinations:** Start and session rows could initiate playback; completion controls could change progress. None were activated.
- **Scroll behavior:** vertical session list.
- **Loading/empty:** details and sessions were present; no persistent loading state observed.
- **Related features:** guided sessions and challenge progress.
- **Evidence:** [`challenge-detail.png`](../screenshots/challenge-detail.png).

## Downloads

- **Entry point:** Home → Downloads.
- **Visible UI:** Downloads title and message that nothing has been downloaded; explanation about saving mobile data and offline access; Back.
- **Actions and destinations:** Back returns to the prior screen. No download action was available in the empty state.
- **Scroll behavior:** no scrollable content observed.
- **Loading/empty:** explicit empty state (“haven't downloaded anything yet”).
- **Related features:** offline access and data saving.
- **Evidence:** [`downloads.png`](../screenshots/downloads.png).

## Favorites

- **Entry point:** Home → Favorites.
- **Visible UI:** All, Tracks, and Packs filters; “No favorites yet” message; Back.
- **Actions and destinations:** filters switch favorite categories; no favorite items were present.
- **Scroll behavior:** no scrolling observed in the empty state.
- **Loading/empty:** explicit empty state.
- **Related features:** saved packs and tracks.
- **Evidence:** [`favorites.png`](../screenshots/favorites.png).

## Emergency collection

- **Entry point:** Home → Emergency.
- **Visible UI:** description for intense emotions; Anger (Visualization), Fear (Open awareness), and Grief (Affirmation) sessions; Start, completion indicators, Back, Share, Add to favorites, and More options.
- **Actions and destinations:** session rows/start control can lead to playback; none were activated.
- **Scroll behavior:** vertical session list.
- **Loading/empty:** populated; no persistent loading state observed.
- **Related features:** short emotional-support meditation collection.
- **Evidence:** [`emergency.png`](../screenshots/emergency.png).

## Timer

- **Entry point:** Home → Timer.
- **Visible UI:** Timer and Stopwatch tabs; hour/minute selectors; 3, 5, 10, 15, and 20 minute presets; Session bells; Start. Ten minutes was selected by default.
- **Actions and destinations:** change duration/presets, configure session bells, switch to Stopwatch, or Start. Start and configuration rows were not activated.
- **Scroll behavior:** vertically arranged controls; lower controls are partly below the initial viewport.
- **Loading/empty:** idle configuration; no loading state.
- **Related features:** timed meditation and stopwatch.
- **Evidence:** [`timer.png`](../screenshots/timer.png).

## Stopwatch

- **Entry point:** Timer → Stopwatch tab.
- **Visible UI:** “Sit for as long as you like” explanation, Session bells, Start.
- **Actions and destinations:** Start would begin a session and save elapsed time when stopped; it was not activated.
- **Scroll behavior:** no additional scrolling observed.
- **Loading/empty:** idle state.
- **Related features:** open-ended meditation timing.
- **Evidence:** [`stopwatch.png`](../screenshots/stopwatch.png).

## Sleep pack

- **Entry point:** Search → query `sleep` → Sleep result.
- **Visible UI:** Sleep artwork/title and description; Meditation for sleep, Sleep stories, Meditative music, Nature sounds; Back, Share, Add to favorites.
- **Actions and destinations:** section rows appear to open content; none were opened or played.
- **Scroll behavior:** vertical pack sections.
- **Loading/empty:** populated; no persistent loading state observed.
- **Related features:** sleep meditations, stories, music, and nature audio.
- **Evidence:** [`search-sleep-pack.png`](../screenshots/search-sleep-pack.png).

## Phase 2 deep exploration

Detailed Phase 2 feature inventories, interaction flows, overviews, observations, and screenshot links are preserved separately under [`phase-2-2026-11-17/`](phase-2-2026-11-17/). The Phase 2 scope includes Home, Your Daily, Sleep, Featured content, the audio player, and Shop to Support; see the [consolidated report](../findings/phase-2-2026-11-17.md).
