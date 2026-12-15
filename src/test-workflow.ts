import { createOllamaProvider } from "./infra/ai/providers/ollama";
import { createAnalyzeMachineWorkflow } from "./modules/ai/workflows";

const main = async () => {
  const aiProvider = createOllamaProvider({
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

  const analyzeMachine = createAnalyzeMachineWorkflow(aiProvider);

  const result = await analyzeMachine({
    machineId: 325,
  });

  console.log(result);
};

main().catch(console.error);
