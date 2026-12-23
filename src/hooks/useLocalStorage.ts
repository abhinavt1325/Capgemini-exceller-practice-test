import { useCallback, useState } from 'react';

export function readStorageValue<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorageValue<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKeys(keys: readonly string[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  for (const key of keys) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors (e.g. private mode restrictions)
    }
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validator?: (value: unknown) => value is T,
): readonly [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const raw = readStorageValue<unknown>(key, initialValue);
    if (validator) {
      return validator(raw) ? raw : initialValue;
    }
    return raw as T;
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        writeStorageValue(key, nextValue);
        return nextValue;
      });
    },
    [key],
  );

  const resetValue = useCallback(() => {
    setStoredValue(initialValue);
    removeStorageKeys([key]);
  }, [key, initialValue]);

  return [storedValue, setValue, resetValue] as const;
}
