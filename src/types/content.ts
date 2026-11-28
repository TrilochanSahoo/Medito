export type DataSource = 'mock' | 'local' | 'remote';

export type SleepCategoryId = 'sleep-meditation' | 'sleep-stories' | 'sleep-music' | 'nature-sounds';
export type SleepContentKind = 'sleep_meditation' | 'sleep_story' | 'sleep_music' | 'ambient_sound';

export type SleepCategory = {
  id: SleepCategoryId;
  title: string;
  description: string;
  artworkUri: string;
  source: DataSource;
};

export type SleepContent = {
  id: string;
  categoryId: SleepCategoryId;
  kind: SleepContentKind;
  title: string;
  description: string;
  artworkUri: string;
  durationSeconds?: number;
  loops: boolean;
  audioUri?: string;
  assetSourceUri?: string;
  licenseId?: string;
  attribution?: string;
  source: DataSource;
};

export type SleepContentLookup =
  | { status: 'available'; content: SleepContent }
  | { status: 'unavailable'; content: SleepContent }
  | { status: 'not_found' };

export type Meditation = {
  id: string;
  title: string;
  description: string;
  artworkUri: string;
  durationSeconds: number;
  narratorName?: string;
  audioUri: string;
  categoryIds: string[];
  collectionIds: string[];
  source: DataSource;
};

export type Collection = {
  id: string;
  title: string;
  description: string;
  artworkUri?: string;
  itemIds: string[];
  source: DataSource;
};

export type CourseSession = {
  id: string;
  courseId: string;
  meditationId: string;
  order: number;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  artworkUri?: string;
  sessions: CourseSession[];
  source: DataSource;
};
