# Medito navigation map

## Primary navigation

```mermaid
flowchart TD
  Launch[App launch] --> Home
  Home --> Explore
  Home --> Search
  Home --> Settings
  Home --> YourDaily[Your Daily]
  Home --> Sleep
  Home --> Timer
  Home --> Course
  Home --> Challenges
  Home --> Downloads
  Home --> Favorites
  Home --> Emergency
```

Bottom tabs: Home, Explore, Search, Settings.

## Home

```mermaid
flowchart LR
  Home --> Welcome[Welcome card]
  Welcome --> Player1[Welcome player]
  Player1 --> Home

  Home --> DailyConfig[Your Daily configuration]
  DailyConfig --> DailyPlayer[Full-screen player]
  DailyPlayer --> Completion[Daily completion]
  Completion --> History[Consistency / History]

  Home --> Sleep[Sleep pack]
  Sleep --> SleepMeditation[Meditation for sleep]
  Sleep --> SleepStories[Sleep stories]
  Sleep --> SleepMusic[Meditative music]
  Sleep --> Nature[Nature sounds]
  Nature --> NatureDetail[Nature track / duration]
  SleepMeditation --> Player2[Audio player]
  SleepStories --> Player2
  SleepMusic --> Player2
  NatureDetail --> Player2

  Home --> Featured[Featured carousel]
  Featured --> Palouse[Palouse Mindfulness]
  Featured --> Friends[Friends of Medito]
  Featured --> Teachers
  Featured --> Techniques
  Techniques --> Mantra
  Friends --> MindfulnessMan[Mindfulness Man]
  Featured --> MindfulnessMan
  MindfulnessMan --> MMDetail[Allowing the breath detail]
  Palouse --> Player2
  Mantra --> Player2
  MMDetail --> Player2

  Home --> QuoteShare[Quote Share sheet]
  QuoteShare --> Home
  Home --> ShopCarousel[Shop to Support carousel]
  ShopCarousel --> ShopProduct[Sun / Mug / Cat product detail]
  ShopCarousel --> ShopCatalog[Shop See all]
  ShopCatalog --> ShopProduct
```

## Discovery

```mermaid
flowchart TD
  ExploreTab[Explore tab] --> ExploreCards[Two-column catalog cards]
  ExploreCards --> Collection[Collections and packs]

  SearchTab[Search tab] --> Prompt[Empty search prompt]
  Prompt --> Query[Enter sleep]
  Query --> Results[Packs and Tracks]
  Results --> SleepPack[Sleep pack]
  Results --> TrackDetail[Individual track detail - unverified]
```

## Utility and collection routes

```mermaid
flowchart LR
  Home --> Course[The Medito course]
  Course --> CourseSection[Course sections - not opened]
  Home --> Challenges[Challenges overview]
  Challenges --> ChallengeDetail[30-Day mindfulness detail]
  ChallengeDetail --> Player[Audio player]
  Home --> Downloads[Downloads - explicit empty]
  Home --> Favorites[Favorites - All / Tracks / Packs - empty]
  Home --> Emergency[Emergency collection]
  Emergency --> Player
  Home --> Timer[Timer]
  Timer --> Stopwatch[Stopwatch]
```

## Settings

```mermaid
flowchart TD
  SettingsTab[Settings tab] --> Reminder[Daily reminder]
  SettingsTab --> Account[Sign in / Sign up]
  SettingsTab --> Support[Donate / Shop / Telegram / WhatsApp]
  SettingsTab --> Custom[Customization settings]
  SettingsTab --> Help[Help / Edit stats / Advanced]
  Account -.->|not opened| UnknownAuth[Authentication behavior unknown]
  Support -.->|not opened| External[External destinations unknown]
```

## Evidence

- Navigation summary: `navigation/map.md`
- Journeys: `journeys/session-01.md`, `journeys/phase-2-2026-11-17.md`
- Screenshots: `screenshots/` and `screenshots/phase-2-2026-11-17/`

