import { create } from 'axios';

export const apiClient = create({
  timeout: 10000,
  headers: { Accept: 'application/json' },
});
