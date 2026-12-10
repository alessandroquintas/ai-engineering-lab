import { z } from "zod";

export const getPerformanceSchema = z.object({
  params: z.object({
    machineId: z.coerce.number().int().positive(),
  }),
});
