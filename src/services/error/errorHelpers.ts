import { AppError, type AppErrorKind } from './AppError';

export function toAppError(error: unknown, kind: AppErrorKind = 'unknown'): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError(kind, error.message);
  return new AppError(kind, 'The requested action could not be completed.');
}
