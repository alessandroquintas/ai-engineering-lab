export type OllamaOptions = {
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  contextWindow?: number;
};

export type OllamaConfig = {
  baseUrl: string;
  model: string;
  think?: boolean;
  keepAlive?: string | number;
  options?: OllamaOptions;
};
