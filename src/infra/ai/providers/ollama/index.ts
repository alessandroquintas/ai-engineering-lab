import type { AIProvider } from "../contracts";
import type { OllamaConfig } from "./types";
import * as schema from "./schemas";
import { toMilliseconds } from "../../../../shared/convert/to-milliseconds";
import { calculateTokensPerSecond } from "../../../../shared/calculate/calculate-tokens-per-second";

export const createOllamaProvider = (config: OllamaConfig): AIProvider => {
  return {
    generateText: async (props) => {
      const { prompt, systemPrompt, outputSchema } = props;

      const response = await fetch(`${config.baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          prompt,
          system: systemPrompt,
          format: outputSchema,
          stream: false,
          think: config.think,
          keep_alive: config.keepAlive,
          options: {
            temperature: config.options?.temperature,
            top_p: config.options?.topP,
            num_predict: config.options?.maxTokens,
            num_ctx: config.options?.contextWindow,
          },
        }),
        signal: AbortSignal.timeout(120_000), // 2 minutes timeout
      });

      if (!response.ok) {
        throw new Error(
          `Ollama API request failed with status ${response.status}`,
        );
      }

      const data = schema.ollamaResponseSchema.parse(await response.json());
      const conditionTotalTokens =
        data.prompt_eval_count !== undefined && data.eval_count !== undefined
          ? data.prompt_eval_count + data.eval_count
          : undefined;

      const tokensPerSecond = calculateTokensPerSecond(
        data.eval_count,
        toMilliseconds(data.eval_duration),
      );

      return {
        text: data.response,
        usage: {
          inputTokens: data.prompt_eval_count,
          outputTokens: data.eval_count,
          totalTokens: conditionTotalTokens,
        },
        metrics: {
          totalDurationMs: toMilliseconds(data.total_duration),
          loadDurationMs: toMilliseconds(data.load_duration),
          promptDurationMs: toMilliseconds(data.prompt_eval_duration),
          generationDurationMs: toMilliseconds(data.eval_duration),
          tokensPerSecond,
        },
        finishReason: data.done_reason,
      };
    },
  };
};
