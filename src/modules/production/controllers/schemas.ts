import { z } from "zod";

export const getProductionSchema = z.object({
  params: z.object({
    machineId: z.coerce.number().int().positive(),
  }),
});
