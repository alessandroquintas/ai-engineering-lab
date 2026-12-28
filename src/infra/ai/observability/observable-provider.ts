import type { AIProvider } from "../providers/contracts";
import type { LLMObserver } from "./contracts/observer";
import { TokenBudgetExceededError } from "../tokens/errors/budget-exceeded";

type ObservableProviderConfig = {
  provider: AIProvider;
  observer: LLMObserver;
  providerName: string;
  model: string;
};

export const createObservableAIProvider = (
  config: ObservableProviderConfig,
): AIProvider => {
  const { provider, observer, providerName, model } = config;

  const notify = (callback: () => void): void => {
    try {
      callback();
    } catch {
      // A observabilidade não deve interromper a inferência.
    }
  };

  return {
    ...provider,

    async generateText(input) {
      const startedAt = performance.now();

      try {
        const result = await provider.generateText(input);

        const durationMs = performance.now() - startedAt;

        notify(() =>
          observer.onSuccess({
            provider: providerName,
            model,
            durationMs,
            usage: result.usage,
            metrics: result.metrics,
            finishReason: result.finishReason,
            tokenBudget: result.tokenBudget,
          }),
        );

        return result;
      } catch (error) {
        const durationMs = performance.now() - startedAt;

        if (error instanceof TokenBudgetExceededError) {
          notify(() => {
            observer.onBudgetExceeded({
              provider: providerName,
              model,
              durationMs,
              estimatedTokens: error.estimatedTokens,
              inputBudget: error.inputBudget,
              exceededTokens: error.estimatedTokens - error.inputBudget,
            });
          });
        } else {
          notify(() =>
            observer.onError({
              provider: providerName,
              model,
              durationMs,
              error,
            }),
          );
        }

        throw error;
      }
    },
  };
};
