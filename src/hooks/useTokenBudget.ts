import { useCallback, useMemo } from 'react';
import { TOKEN_BUDGET_LIMIT } from '../constants/storage';

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return Math.ceil(trimmed.length / 4);
}

export type BudgetLevel = 'safe' | 'warning' | 'danger';

interface UseTokenBudgetResult {
  limit: number;
  usedTokens: number;
  remainingTokens: number;
  percentUsed: number;
  level: BudgetLevel;
  isExhausted: boolean;
  canAfford: (promptText: string) => boolean;
  estimate: (text: string) => number;
}

export function useTokenBudget(
  usedTokens: number,
  limit: number = TOKEN_BUDGET_LIMIT,
): UseTokenBudgetResult {
  const safeUsed = Math.max(0, usedTokens);
  const remainingTokens = Math.max(0, limit - safeUsed);
  const percentUsed = limit > 0 ? Math.min(100, (safeUsed / limit) * 100) : 100;
  const isExhausted = safeUsed >= limit;

  const level: BudgetLevel = useMemo(() => {
    if (percentUsed > 85) {
      return 'danger';
    }
    if (percentUsed >= 60) {
      return 'warning';
    }
    return 'safe';
  }, [percentUsed]);

  const canAfford = useCallback(
    (promptText: string): boolean => {
      if (isExhausted) {
        return false;
      }
      const promptTokens = estimateTokens(promptText);
      return promptTokens > 0 && promptTokens <= remainingTokens;
    },
    [isExhausted, remainingTokens],
  );

  return {
    limit,
    usedTokens: safeUsed,
    remainingTokens,
    percentUsed,
    level,
    isExhausted,
    canAfford,
    estimate: estimateTokens,
  };
}
