import Fastify from "fastify";
import { productionRoutes } from "./modules/production/routes";

import {
  validatorCompiler,
  serializerCompiler,
} from "fastify-type-provider-zod";
import { downtimeRoutes } from "./modules/downtime/routes";
import { performanceRoutes } from "./modules/performance/routes";

export const app = Fastify();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.get("/health-check", () => {
  return { status: "ok" };
});

app.register(productionRoutes, { prefix: "/production" });
app.register(downtimeRoutes, { prefix: "/downtime" });
app.register(performanceRoutes, { prefix: "/performance" });
