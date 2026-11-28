import { AppError } from '../../src/services/error/AppError';
import { toAppError } from '../../src/services/error/errorHelpers';

describe('AppError helpers', () => {
  it('preserves existing app errors', () => {
    const original = new AppError('audio', 'Could not load audio');
    expect(toAppError(original)).toBe(original);
  });

  it('maps unknown values to a safe message', () => {
    expect(toAppError('unexpected', 'storage').message).toBe('The requested action could not be completed.');
  });
});
