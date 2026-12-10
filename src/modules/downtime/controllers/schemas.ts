import { z } from "zod";

export const getStopSchema = z.object({
  params: z.object({
    machineId: z.coerce.number().int().positive(),
  }),
});
