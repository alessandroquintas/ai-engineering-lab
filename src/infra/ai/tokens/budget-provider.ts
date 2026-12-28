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
      const fullPrompt = [input.systemPrompt, input.prompt]
        .filter(Boolean)
        .join("\n\n");

      const result = validator.validate(fullPrompt);

      // console.log("🔍 Token Budget Debug:", result);
      if (!result.isValid) {
        throw new TokenBudgetExceededError(
          result.estimatedTokens,
          result.inputBudget,
        );
      }

      // Executa inferencia
      const response = await provider.generateText(input);

      // Recupera os tokens reais
      const actualInputTokens = response.usage?.inputTokens;

      // Calcula o erro da estimativa
      const estimationError =
        actualInputTokens !== undefined
          ? actualInputTokens - result.estimatedTokens
          : undefined;

      // Calcula o erro porcentual
      const estimationErrorPercentage =
        actualInputTokens !== undefined && actualInputTokens > 0
          ? ((actualInputTokens - result.estimatedTokens) / actualInputTokens) *
            100
          : undefined;

      return {
        ...response,
        tokenBudget: {
          estimatedTokens: result.estimatedTokens,
          inputBudget: result.inputBudget,
          remainingTokens: result.remainingTokens,
          actualInputTokens,
          estimationError,
          estimationErrorPercentage,
        },
      };
    },
  };
};
