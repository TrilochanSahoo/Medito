import type { SleepCategoryId, SleepContentLookup } from '../../types/content';
import type { SleepRepository } from '../interfaces/repositories';
import { mockSleepCategories, mockSleepContent } from './fixtures';

export class MockSleepRepository implements SleepRepository {
  async getCategories() { return mockSleepCategories; }
  async getCategory(id: SleepCategoryId) { return mockSleepCategories.find((category) => category.id === id) ?? null; }
  async getFeatured() { return mockSleepContent.filter((item) => item.categoryId === 'sleep-meditation' || item.id === 'forest-canopy').slice(0, 3); }
  async getContentForCategory(categoryId: SleepCategoryId) { return mockSleepContent.filter((item) => item.categoryId === categoryId); }
  async getContent(id: string): Promise<SleepContentLookup> {
    const content = mockSleepContent.find((item) => item.id === id);
    if (!content) return { status: 'not_found' };
    return content.audioUri ? { status: 'available', content } : { status: 'unavailable', content };
  }
}
