export function clampSeconds(positionSeconds: number, durationSeconds: number): number {
  const duration = Number.isFinite(durationSeconds) ? Math.max(0, durationSeconds) : 0;
  const position = Number.isFinite(positionSeconds) ? positionSeconds : 0;
  return Math.min(duration, Math.max(0, position));
}
