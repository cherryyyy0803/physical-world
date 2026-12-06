import { isChallengeSolvable } from '@pw/physics-core';
import type { ChallengeSpec } from '@pw/contracts';

/**
 * 挑战模板（PRD 5.7）。
 * 模板由 A 提供教学目标，B 用 C 的规则跑可解性检查，不可解的模板直接不展示。
 * 固定条件里 h 和 g 都锁死，否则学生可以靠改 g「作弊」通关。
 */
export const CHALLENGE_TEMPLATES: ChallengeSpec[] = [
  {
    id: 'proj-hit-30m',
    title: '精确命中',
    goal: '让小球落点到达 30 m 附近',
    fixedDesc: '抛出高度保持 20 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 20, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 29.5, max: 30.5, unit: 'm' },
  },
  {
    id: 'proj-high-drop',
    title: '高台投送',
    goal: '从 45 m 高处让小球落在 20 m 外的目标区',
    fixedDesc: '抛出高度保持 45 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 45, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 19.5, max: 20.5, unit: 'm' },
  },
  {
    id: 'proj-moon',
    title: '月球上的抛球',
    goal: '在月球重力下让小球落在 40 m 外',
    fixedDesc: '抛出高度保持 20 m，重力加速度锁定为月球的 1.6 m/s²',
    fixed: { h: 20, g: 1.6 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 39.5, max: 40.5, unit: 'm' },
  },
  {
    id: 'proj-hit-30m-high',
    title: '高台同落点',
    goal: '让小球从 45 m 高度落到 30 m 附近',
    fixedDesc: '抛出高度保持 45 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 45, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 29.5, max: 30.5, unit: 'm' },
  },
  {
    id: 'proj-hit-30m-moon',
    title: '月球同落点',
    goal: '在月球重力下让小球落到 30 m 附近',
    fixedDesc: '抛出高度保持 20 m，重力加速度锁定为月球的 1.6 m/s²',
    fixed: { h: 20, g: 1.6 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 29.5, max: 30.5, unit: 'm' },
  },
  {
    id: 'proj-hit-60m',
    title: '更远射程',
    goal: '让小球落到 60 m 附近',
    fixedDesc: '抛出高度保持 20 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 20, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 59.5, max: 60.5, unit: 'm' },
  },
  {
    id: 'proj-range-40m-high',
    title: '高台远投',
    goal: '从 40 m 高度让小球落到 40 m 附近',
    fixedDesc: '抛出高度保持 40 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 40, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 39.5, max: 40.5, unit: 'm' },
  },
  {
    id: 'proj-hit-20m-low',
    title: '低台近投',
    goal: '从 5 m 高度让小球落到 20 m 附近',
    fixedDesc: '抛出高度保持 5 m，重力加速度保持 9.8 m/s²',
    fixed: { h: 5, g: 9.8 },
    editable: ['v0'],
    target: { key: 'range', label: '落点', min: 19.5, max: 20.5, unit: 'm' },
  },
];

/** 只返回通过可解性检查的模板 */
export function solvableChallenges(): ChallengeSpec[] {
  return CHALLENGE_TEMPLATES.filter((c) => isChallengeSolvable(c).ok);
}

/** 优先给还没通过的那一关；换题时随机跳到一个不同于当前题的模板 */
export function nextChallenge(doneIds: string[] = [], currentId?: string): ChallengeSpec {
  const pool = solvableChallenges();
  const done = new Set(doneIds);
  const fresh = pool.filter((c) => !done.has(c.id) && c.id !== currentId);
  const candidates = fresh.length > 0 ? fresh : pool.filter((c) => c.id !== currentId);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0]!;
}
