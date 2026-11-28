import type { Collection, Meditation } from '../../types/content';
import type { MeditationRepository } from '../interfaces/repositories';
import { mockCollections, mockMeditations } from './fixtures';

export class MockMeditationRepository implements MeditationRepository {
  async getMeditations(): Promise<Meditation[]> {
    return mockMeditations;
  }

  async getMeditation(id: string): Promise<Meditation | null> {
    return mockMeditations.find((item) => item.id === id) ?? null;
  }

  async getCollections(): Promise<Collection[]> {
    return mockCollections;
  }

  async getCollection(id: string): Promise<Collection | null> {
    return mockCollections.find((item) => item.id === id) ?? null;
  }

  async searchMeditations(query: string): Promise<{ packs: Collection[]; tracks: Meditation[] }> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return { packs: [], tracks: [] };
    return {
      packs: mockCollections.filter((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes(normalized),
      ),
      tracks: mockMeditations.filter((item) =>
        `${item.title} ${item.description} ${item.narratorName ?? ''}`.toLowerCase().includes(normalized),
      ),
    };
  }
}
