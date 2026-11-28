import { MockMeditationRepository } from '../../src/repositories/mock/MockMeditationRepository';

describe('MockMeditationRepository', () => {
  it('matches search text case-insensitively', async () => {
    const repository = new MockMeditationRepository();
    const result = await repository.searchMeditations('ocean');
    expect(result.tracks.length).toBeGreaterThan(0);
  });

  it('returns no results for an empty or unknown query', async () => {
    const repository = new MockMeditationRepository();
    expect(await repository.searchMeditations('')).toEqual({ packs: [], tracks: [] });
    expect((await repository.searchMeditations('unknown-poc-term')).tracks).toHaveLength(0);
  });
});
