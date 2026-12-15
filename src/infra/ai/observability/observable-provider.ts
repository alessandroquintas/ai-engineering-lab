import type { AIProvider } from "../providers/contracts";
import type { LLMObserver } from "./contracts/observer";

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
          }),
        );

        return result;
      } catch (error) {
        const durationMs = performance.now() - startedAt;

        notify(() =>
          observer.onError({
            provider: providerName,
            model,
            durationMs,
            error,
          }),
        );

        throw error;
      }
    },
  };
};
