import { z } from "zod";

export const ollamaResponseSchema = z.object({
  response: z.string(),
});
