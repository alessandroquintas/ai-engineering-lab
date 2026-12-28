export namespace GenerateText {
  export type Args = {
    prompt: string;
    systemPrompt?: string;
    outputSchema?: Record<string, unknown>;
  };

  export type Usage = {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };

  export type Metrics = {
    totalDurationMs?: number;
    loadDurationMs?: number;
    promptDurationMs?: number;
    generationDurationMs?: number;
    tokensPerSecond?: number;
  };

  export type TokenBucket = {
    estimatedTokens: number;
    inputBudget: number;
    remainingTokens: number;
    actualInputTokens?: number;
    estimationError?: number;
    estimationErrorPercentage?: number;
  };

  export type Result = {
    text: string;
    usage?: Usage;
    metrics?: Metrics;
    finishReason?: string;
    tokenBudget?: TokenBucket;
  };
}

export type AIProvider = {
  generateText: (props: GenerateText.Args) => Promise<GenerateText.Result>;
};
