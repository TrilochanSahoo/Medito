import type { ImageSourcePropType } from 'react-native';
import type { AudioSource } from 'expo-audio';

/* eslint-disable @typescript-eslint/no-require-imports */
export const localImages: Record<string, ImageSourcePropType> = {
  'asset:image:home-mountain': require('../assets/images/home-mountain.jpg'),
  'asset:image:lake': require('../assets/images/lake-meditation.jpg'),
  'asset:image:valley': require('../assets/images/valley.jpg'),
  'asset:image:forest': require('../assets/images/forest.jpg'),
  'asset:image:ocean': require('../assets/images/ocean.jpg'),
  'asset:image:green-woods': require('../assets/images/green-woods.jpg'),
  'asset:image:sunrise': require('../assets/images/sunrise.jpg'),
};

export const localAudio: Record<string, AudioSource> = {
  'asset:audio:jungle': require('../assets/audio/jungle.ogg'),
};
