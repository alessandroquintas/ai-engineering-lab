import { GenerateText } from "../../providers/contracts";

export interface LLMObserver {
  onSuccess(event: LLMObserver.Success): void;
  onError(event: LLMObserver.Error): void;
  onBudgetExceeded(event: LLMObserver.BudgetExceeded): void;
}

export namespace LLMObserver {
  export type BaseEvent = {
    provider: string;
    model: string;
    durationMs: number;
  };

  export type Success = BaseEvent & {
    usage?: GenerateText.Usage;
    metrics?: GenerateText.Metrics;
    finishReason?: string;
    tokenBudget?: GenerateText.TokenBucket;
  };

  export type Error = BaseEvent & {
    error: unknown;
  };

  export type BudgetExceeded = BaseEvent & {
    estimatedTokens: number;
    inputBudget: number;
    exceededTokens: number;
  };
}
