type TokenBudgetParams = {
  contextWindow: number;
  maxTokens: number;
  safetyMargin?: number;
};

export const calculateTokenBudget = ({
  contextWindow,
  maxTokens,
  safetyMargin = 128,
}: TokenBudgetParams): number => {
  return Math.max(0, contextWindow - maxTokens - safetyMargin);
};
