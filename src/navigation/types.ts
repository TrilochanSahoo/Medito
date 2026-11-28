import type { SleepCategoryId } from '../types/content';

export type RootStackParamList = {
  ProfileEntry: undefined;
  CreateProfile: undefined;
  EditProfile: { profileId: string };
  ProfileSettings: undefined;
  MainTabs: undefined;
  CollectionDetail: { collectionId: string };
  MeditationDetail: { meditationId: string };
  PlayerModal: ({ meditationId: string; sleepContentId?: never } | { sleepContentId: string; meditationId?: never }) & { positionSeconds?: number; autoPlay?: boolean };
  Completion: { meditationId: string; durationSeconds: number };
  Progress: undefined;
  History: undefined;
  Favorites: undefined;
  CourseDetail: { courseId: string };
  SleepLibrary: undefined;
  SleepCategory: { categoryId: SleepCategoryId };
  SleepDetail: { contentId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Search: undefined;
  Settings: undefined;
};
