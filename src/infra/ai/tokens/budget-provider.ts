import type { AIProvider } from "../providers/contracts";
import type { createTokenBudgetValidator } from "./budget-validator";
import { TokenBudgetExceededError } from "./errors/budget-exceeded";

type TokenBudgetProviderConfig = {
  provider: AIProvider;
  validator: ReturnType<typeof createTokenBudgetValidator>;
};

export const createTokenBudgetAIProvider = (
  config: TokenBudgetProviderConfig,
): AIProvider => {
  const { provider, validator } = config;

  return {
    ...provider,

    async generateText(input) {
      const result = validator.validate(input.prompt);

      console.log("🔍 Token Budget Debug:", result);
      if (!result.isValid) {
        throw new TokenBudgetExceededError(
          result.estimatedTokens,
          result.inputBudget,
        );
      }

      return provider.generateText(input);
    },
  };
};
