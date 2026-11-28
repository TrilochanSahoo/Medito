import { useEffect, useState } from 'react';
import { LocalFavoriteRepository } from '../../../repositories/local/LocalFavoriteRepository';
import type { FavoriteContentType } from '../../../types/persistence';
import { useAppSelector } from '../../../store/hooks';

const repository = new LocalFavoriteRepository();

export function useFavoriteStatus(contentId: string, contentType: FavoriteContentType) {
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    if (!ownerId) return;
    void repository.isFavorite(ownerId, contentId, contentType).then(setFavorite);
  }, [ownerId, contentId, contentType]);

  const toggle = async () => {
    if (!ownerId) throw new Error('Select a local session before saving favorites.');
    const next = !favorite;
    await repository.setFavorite(ownerId, {
      contentId,
      contentType,
      savedAt: new Date().toISOString(),
    }, next);
    setFavorite(next);
  };

  return { favorite: ownerId ? favorite : false, toggle };
}
