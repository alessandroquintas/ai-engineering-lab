import { z } from "zod";

export const ollamaResponseSchema = z.object({
  response: z.string(),
  done: z.boolean(),
  done_reason: z.string().optional(),

  prompt_eval_count: z.number().optional(),
  eval_count: z.number().optional(),

  total_duration: z.number().optional(),
  load_duration: z.number().optional(),
  prompt_eval_duration: z.number().optional(),
  eval_duration: z.number().optional(),
});
