import { getDatabase } from './storage';
import { LocalPreferenceRepository } from '../repositories/local/LocalPreferenceRepository';
import { LocalSessionRepository } from '../repositories/local/LocalSessionRepository';

const preferences = new LocalPreferenceRepository();
const sessions = new LocalSessionRepository();

export async function bootstrapSession(): Promise<{ ownerId: string | null; onboardingCompleted: boolean }> {
  // Opening the database completes the versioned, transactional POC data migration first.
  await getDatabase();
  await preferences.importLegacyPreferences();
  const ownerId = await sessions.getActiveOwnerId();
  if (ownerId) await preferences.getProfilePreferences(ownerId);
  const onboardingCompleted = await preferences.getOnboardingCompleted();
  return { ownerId, onboardingCompleted };
}
