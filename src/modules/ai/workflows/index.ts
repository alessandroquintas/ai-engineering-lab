import { AIProvider } from "../../../infra/ai/providers/contracts";
import { parseStructuredOutput } from "../../../infra/ai/structured-output";
import { getStopService } from "../../downtime/services";
import { getPerformanceService } from "../../performance/services";
import { getProductionService } from "../../production/services";
import { buildIndustrialPrompt, industrialSystemPrompt } from "../prompts";
import {
  industrialAnalysisJsonSchema,
  industrialAnalysisSchema,
} from "./schema";
import type { AnalyzeMachine } from "./types";

export const analyzeMachineWorkflow = async (props: AnalyzeMachine.Args) => {
  const { machineId } = props;

  const [production, dowtime, performance] = await Promise.all([
    getProductionService({ machineId }),
    getStopService({ machineId }),
    getPerformanceService({ machineId }),
  ]);

  const context = {
    production,
    dowtime,
    performance,
  };

  return context;
};

export const createAnalyzeMachineWorkflow = (aiProvider: AIProvider) => {
  return async (props: AnalyzeMachine.Args): Promise<AnalyzeMachine.Result> => {
    const { machineId } = props;

    const [production, downtime, performance] = await Promise.all([
      getProductionService({ machineId }),
      getStopService({ machineId }),
      getPerformanceService({ machineId }),
    ]);

    const context = {
      production,
      downtime,
      performance,
    };

    const prompt = buildIndustrialPrompt(context);

    const result = await aiProvider.generateText({
      systemPrompt: industrialSystemPrompt,
      prompt,
      outputSchema: industrialAnalysisJsonSchema,
    });

    const parsedResponse: unknown = JSON.parse(result.text);

    const analysis = parseStructuredOutput(
      result.text,
      industrialAnalysisSchema,
    );

    return {
      machineId,
      analysis,
    };
  };
};
