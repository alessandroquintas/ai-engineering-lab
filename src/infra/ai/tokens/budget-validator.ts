import { calculateTokenBudget } from "../../../shared/calculate/token-budget";
import { TokensEstimator } from "./contracts/estimator";

type TokenBudgetConfig = {
  estimator: TokensEstimator;
  contextWindow: number;
  maxTokens: number;
  safetyMargin?: number;
};

export const createTokenBudgetValidator = (config: TokenBudgetConfig) => {
  return {
    validate(text: string) {
      const estimatedTokens = config.estimator.estimate(text);

      const inputBudget = calculateTokenBudget({
        contextWindow: config.contextWindow,
        maxTokens: config.maxTokens,
        safetyMargin: config.safetyMargin,
      });

      return {
        isValid: estimatedTokens <= inputBudget,
        estimatedTokens,
        inputBudget,
        remainingTokens: inputBudget - estimatedTokens,
      };
    },
  };
};
