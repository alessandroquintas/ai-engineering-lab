import { FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import * as Controllers from "../controllers";
import * as schemas from "../controllers/schemas";

export const downtimeRoutes: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.get(
    "/:machineId",
    {
      schema: schemas.getStopSchema.shape,
    },
    Controllers.getStopController,
  );
};
