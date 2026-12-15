export namespace GenerateText {
  export type Args = {
    prompt: string;
    systemPrompt?: string;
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

  export type Result = {
    text: string;
    usage?: Usage;
    metrics?: Metrics;
    finishReason?: string;
  };
}

export type AIProvider = {
  generateText: (props: GenerateText.Args) => Promise<GenerateText.Result>;
};
