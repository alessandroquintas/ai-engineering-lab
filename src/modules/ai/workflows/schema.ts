import { z } from "zod";

export const industrialAnalysisSchema = z
  .object({
    summary: z.string().min(1),
    productionAnalysis: z.string().min(1),
    downtimeAnalysis: z.string().min(1),
    performanceAnalysis: z.string().min(1),
    possibleCauses: z.array(z.string().min(1)),
    recommendations: z.array(z.string().min(1)),
  })
  .strict();

export const industrialAnalysisJsonSchema = z.toJSONSchema(
  industrialAnalysisSchema,
);

export type IndustrialAnalysis = z.infer<typeof industrialAnalysisSchema>;
