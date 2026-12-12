import { assertProjectileParams, computeProjectileResult, type ProjectileParams } from '@pw/physics-core';

export interface SavedRun {
  params: ProjectileParams;
  capturedAt: string;
}

export function isSavedRuns(value: unknown): value is SavedRun[] {
  if (!Array.isArray(value) || value.length > 2) return false;
  return value.every((run: unknown) => {
    if (!run || typeof run !== 'object') return false;
    const item = run as Partial<SavedRun>;
    if (!item.params || typeof item.capturedAt !== 'string' || !Number.isFinite(Date.parse(item.capturedAt))) return false;
    try { assertProjectileParams(item.params); return true; } catch { return false; }
  });
}

export function compareRuns(a: ProjectileParams, b: ProjectileParams): string {
  const changed = (['v0', 'h', 'g'] as const).filter((key) => Math.abs(a[key] - b[key]) > 1e-6);
  if (!changed.length) return '两组参数相同，结果也相同。下次只改变一个量，看看规律如何变化。';
  if (changed.length > 1) return '这两组改变了多个量，可以比较结果，但不能把差异只归因于其中一个量。建议固定其余参数，再做一次对照。';
  const ra = computeProjectileResult(a);
  const rb = computeProjectileResult(b);
  const ratio = (rb.range / ra.range).toFixed(2);
  if (changed[0] === 'v0') return `只改变初速度：B的射程是A的${ratio}倍，落地时间保持不变。水平运动与竖直运动互不影响。`;
  if (changed[0] === 'h') return `只改变高度：B的落地时间是A的${(rb.flightTime / ra.flightTime).toFixed(2)}倍，符合T与√h成正比。`;
  return `只改变重力：B的落地时间是A的${(rb.flightTime / ra.flightTime).toFixed(2)}倍。重力越小，下落越慢，相同初速度下飞得越远。`;
}
