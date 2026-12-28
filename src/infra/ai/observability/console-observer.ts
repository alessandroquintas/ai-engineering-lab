import type { LLMObserver } from "./contracts/observer";

export const createConsoleLLMObserver = (): LLMObserver => {
  return {
    onSuccess(event) {
      console.info(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "info",
          event: "llm.inference.success",
          ...event,
        }),
      );
    },

    onError(event) {
      console.error(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "error",
          event: "llm.inference.error",
          ...event,
          error:
            event.error instanceof Error
              ? event.error.message
              : String(event.error),
        }),
      );
    },

    onBudgetExceeded(event) {
      console.warn(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: "warn",
          event: "llm.token_budget.exceeded",
          ...event,
        }),
      );
    },
  };
};
