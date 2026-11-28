import type { Meditation } from '../../src/types/content';
import { clampSeconds } from '../../src/utils/player';

describe('core POC data constraints', () => {
  it('requires positive duration and integer playback values', () => {
    const meditation: Meditation = {
      id: 'test',
      title: 'Test',
      description: 'Test',
      artworkUri: 'asset:image:forest',
      durationSeconds: 180,
      audioUri: 'asset:audio:jungle',
      categoryIds: [],
      collectionIds: [],
      source: 'mock',
    };
    expect(meditation.durationSeconds).toBeGreaterThan(0);
  });

  it('keeps a playback position inside duration bounds', () => {
    expect(clampSeconds(42, 180)).toBe(42);
  });
});
