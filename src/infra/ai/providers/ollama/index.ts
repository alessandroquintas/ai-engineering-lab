import type { AIProvider } from "../contracts";
import type { OllamaConfig } from "./types";
import * as schema from "./schemas";

export const createOllamaProvider = (config: OllamaConfig): AIProvider => {
  return {
    generateText: async (props) => {
      const { prompt, systemPrompt } = props;
      const response = await fetch(`${config.baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          prompt,
          system: systemPrompt,
          stream: false,
        }),
        signal: AbortSignal.timeout(120_000), // 2 minutes timeout
      });

      if (!response.ok) {
        throw new Error(
          `Ollama API request failed with status ${response.status}`,
        );
      }

      const data = schema.ollamaResponseSchema.parse(await response.json());

      return {
        text: data.response,
      };
    },
  };
};
