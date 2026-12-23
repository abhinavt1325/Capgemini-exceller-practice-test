import { useEffect, useRef, useState } from 'react';

interface UseTimerOptions {
  endTimestamp: number | null;
  onExpire?: () => void;
  tickMs?: number;
}

interface UseTimerResult {
  remainingSeconds: number;
  isRunning: boolean;
  isExpired: boolean;
  formattedTime: string;
}

function computeRemainingSeconds(endTimestamp: number | null): number {
  if (endTimestamp === null) {
    return 0;
  }
  const diffMs = endTimestamp - Date.now();
  return Math.max(0, Math.ceil(diffMs / 1000));
}

export function formatSecondsMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function useTimer({
  endTimestamp,
  onExpire,
  tickMs = 250,
}: UseTimerOptions): UseTimerResult {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeRemainingSeconds(endTimestamp),
  );
  const hasExpiredRef = useRef<boolean>(false);
  const onExpireRef = useRef<(() => void) | undefined>(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    hasExpiredRef.current = false;

    if (endTimestamp === null) {
      setRemainingSeconds(0);
      return;
    }

    const update = () => {
      const next = computeRemainingSeconds(endTimestamp);
      setRemainingSeconds(next);
      if (next <= 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        onExpireRef.current?.();
      }
    };

    update();
    const intervalId = window.setInterval(update, tickMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [endTimestamp, tickMs]);

  const isRunning = endTimestamp !== null && remainingSeconds > 0;
  const isExpired = endTimestamp !== null && remainingSeconds <= 0;
  const formattedTime = formatSecondsMMSS(remainingSeconds);

  return {
    remainingSeconds,
    isRunning,
    isExpired,
    formattedTime,
  };
}
