import { createConsoleLLMObserver } from "./infra/ai/observability/console-observer";
import { createObservableAIProvider } from "./infra/ai/observability/observable-provider";
import { createOllamaProvider } from "./infra/ai/providers/ollama";
import { createAnalyzeMachineWorkflow } from "./modules/ai/workflows";

import { createHeuristicTokensEstimator } from "./infra/ai/tokens/heuristic-tokens-estimator";
import { createTokenBudgetValidator } from "./infra/ai/tokens/budget-validator";
import { createTokenBudgetAIProvider } from "./infra/ai/tokens/budget-provider";

const main = async () => {
  const ollamaProvider = createOllamaProvider({
    baseUrl: "http://localhost:11434",
    model: "qwen3:8b",
    think: false,
    keepAlive: "30m",
    options: {
      temperature: 0.2,
      maxTokens: 2048,
      contextWindow: 4096,
    },
  });

  const estimator = createHeuristicTokensEstimator();

  const validator = createTokenBudgetValidator({
    estimator,
    contextWindow: 4096,
    maxTokens: 2048,
    safetyMargin: 128,
  });

  const budgetProvider = createTokenBudgetAIProvider({
    provider: ollamaProvider,
    validator,
  });

  const observer = createConsoleLLMObserver();

  const aiProvider = createObservableAIProvider({
    provider: budgetProvider,
    observer,
    providerName: "ollama",
    model: "qwen3:8b",
  });

  const analyzeMachine = createAnalyzeMachineWorkflow(aiProvider);

  const result = await analyzeMachine({
    machineId: 325,
  });

  console.log(result);
};

main().catch(console.error);
