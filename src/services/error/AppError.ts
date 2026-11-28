export type AppErrorKind = 'storage' | 'audio' | 'catalog' | 'network' | 'unknown';

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly retryable: boolean;

  constructor(kind: AppErrorKind, message: string, retryable = true) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.retryable = retryable;
  }
}
