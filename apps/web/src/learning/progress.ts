import { useCallback, useEffect, useState } from 'react';

/** 本机学习记录，允许存储被禁用或历史数据损坏时继续学习。 */
export function readLocal<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch { return fallback; }
}

export function useLocalRecord<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => readLocal(key, initial, validate));
  const [saved, setSaved] = useState(true);
  const persist = useCallback(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); setSaved(true); }
    catch { setSaved(false); }
  }, [key, value]);
  useEffect(persist, [persist]);
  return [value, setValue, saved] as const;
}

export const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= 200 && value.every((id) => typeof id === 'string' && id.length < 100);
