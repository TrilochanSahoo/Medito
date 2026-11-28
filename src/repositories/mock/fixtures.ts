import type { Collection, Course, Meditation, SleepCategory, SleepContent } from '../../types/content';

export const mockSleepCategories: SleepCategory[] = [
  { id: 'sleep-meditation', title: 'Meditation for sleep', description: 'Gentle sessions to help you wind down.', artworkUri: 'asset:image:lake', source: 'mock' },
  { id: 'sleep-stories', title: 'Sleep stories', description: 'Quiet stories for a slower evening.', artworkUri: 'asset:image:valley', source: 'mock' },
  { id: 'sleep-music', title: 'Meditative music', description: 'Relaxing ambient tunes.', artworkUri: 'asset:image:sunrise', source: 'mock' },
  { id: 'nature-sounds', title: 'Nature sounds', description: 'Rest with sounds from the natural world.', artworkUri: 'asset:image:forest', source: 'mock' },
];

export const mockSleepContent: SleepContent[] = [
  { id: 'slow-evening', categoryId: 'sleep-meditation', kind: 'sleep_meditation', title: 'A slower evening', description: 'A gentle body relaxation practice for bedtime.', artworkUri: 'asset:image:lake', durationSeconds: 600, loops: false, source: 'mock' },
  { id: 'restful-breath', categoryId: 'sleep-meditation', kind: 'sleep_meditation', title: 'Restful breath', description: 'Settle into the natural rhythm of your breath.', artworkUri: 'asset:image:ocean', durationSeconds: 720, loops: false, source: 'mock' },
  { id: 'moonlit-garden', categoryId: 'sleep-stories', kind: 'sleep_story', title: 'The moonlit garden', description: 'An original quiet-night story.', artworkUri: 'asset:image:valley', durationSeconds: 900, loops: false, source: 'mock' },
  { id: 'distant-shore', categoryId: 'sleep-music', kind: 'sleep_music', title: 'Distant shore', description: 'Soft instrumental textures for a calm room.', artworkUri: 'asset:image:sunrise', durationSeconds: 600, loops: false, source: 'mock' },
  { id: 'forest-canopy', categoryId: 'nature-sounds', kind: 'ambient_sound', title: 'Forest canopy', description: 'A short nature soundscape. Audio playback will be connected in the next phase.', artworkUri: 'asset:image:forest', loops: true, audioUri: 'asset:audio:jungle', assetSourceUri: 'https://commons.wikimedia.org/wiki/File:The_Loyalist_-_Jungle.ogg', licenseId: 'CC BY 3.0', attribution: 'The Loyalist — CC BY 3.0', source: 'mock' },
  { id: 'rain-on-leaves', categoryId: 'nature-sounds', kind: 'ambient_sound', title: 'Rain on leaves', description: 'Rain ambience is not available in this build.', artworkUri: 'asset:image:green-woods', loops: true, source: 'mock' },
  { id: 'ocean-waves', categoryId: 'nature-sounds', kind: 'ambient_sound', title: 'Ocean waves', description: 'Ocean ambience is not available in this build.', artworkUri: 'asset:image:ocean', loops: true, source: 'mock' },
  { id: 'open-wind', categoryId: 'nature-sounds', kind: 'ambient_sound', title: 'Open wind', description: 'Wind ambience is not available in this build.', artworkUri: 'asset:image:home-mountain', loops: true, source: 'mock' },
  { id: 'soft-white-noise', categoryId: 'nature-sounds', kind: 'ambient_sound', title: 'Soft white noise', description: 'White noise is not available in this build.', artworkUri: 'asset:image:green-woods', loops: true, source: 'mock' },
];

export const mockMeditations: Meditation[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'A calm introduction to your practice.',
    artworkUri: 'asset:image:home-mountain',
    durationSeconds: 180,
    narratorName: 'Sarah',
    audioUri: 'asset:audio:jungle',
    categoryIds: ['start', 'sleep'],
    collectionIds: ['getting-started'],
    source: 'mock',
  },
  {
    id: 'allowing-breath',
    title: 'Allowing the Breath',
    description: 'Notice the natural rhythm of breathing and allow each moment to unfold.',
    artworkUri: 'asset:image:lake',
    durationSeconds: 300,
    narratorName: 'Chris',
    audioUri: 'asset:audio:jungle',
    categoryIds: ['mindfulness', 'featured'],
    collectionIds: ['mindfulness-man', 'featured'],
    source: 'mock',
  },
  {
    id: 'body-awareness',
    title: 'Body Awareness',
    description: 'Move attention gently through the body and release unnecessary effort.',
    artworkUri: 'asset:image:forest',
    durationSeconds: 420,
    narratorName: 'Will',
    audioUri: 'asset:audio:jungle',
    categoryIds: ['mindfulness', 'sleep'],
    collectionIds: ['palouse', 'sleep-meditation'],
    source: 'mock',
  },
  {
    id: 'quiet-ocean',
    title: 'Quiet Ocean',
    description: 'Rest with the slow movement of ocean waves and spacious attention.',
    artworkUri: 'asset:image:ocean',
    durationSeconds: 600,
    narratorName: 'Sarah',
    audioUri: 'asset:audio:jungle',
    categoryIds: ['sleep', 'nature'],
    collectionIds: ['sleep', 'nature'],
    source: 'mock',
  },
];

export const mockCollections: Collection[] = [
  { id: 'getting-started', title: 'Getting Started', description: 'A simple introduction to meditation.', artworkUri: 'asset:image:valley', itemIds: ['welcome'], source: 'mock' },
  { id: 'palouse', title: 'Palouse Mindfulness', description: 'A gentle collection for everyday awareness.', artworkUri: 'asset:image:green-woods', itemIds: ['body-awareness', 'allowing-breath'], source: 'mock' },
  { id: 'mindfulness-man', title: 'Mindfulness Man', description: 'Three grounded practices for daily life.', artworkUri: 'asset:image:sunrise', itemIds: ['allowing-breath'], source: 'mock' },
  { id: 'sleep', title: 'Sleep', description: 'Meditations and ambient listening for rest.', artworkUri: 'asset:image:ocean', itemIds: ['body-awareness', 'quiet-ocean'], source: 'mock' },
];

export const mockCourses: Course[] = [
  {
    id: 'medito-course',
    title: 'The Medito Course',
    description: 'An approachable four-part introduction to meditation.',
    artworkUri: 'asset:image:lake',
    source: 'mock',
    sessions: [
      { id: 'course-session-1', courseId: 'medito-course', meditationId: 'welcome', order: 1 },
      { id: 'course-session-2', courseId: 'medito-course', meditationId: 'allowing-breath', order: 2 },
      { id: 'course-session-3', courseId: 'medito-course', meditationId: 'body-awareness', order: 3 },
      { id: 'course-session-4', courseId: 'medito-course', meditationId: 'quiet-ocean', order: 4 },
    ],
  },
];
