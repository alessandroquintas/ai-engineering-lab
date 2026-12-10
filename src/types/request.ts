import type { FastifyRequest } from "fastify";
import type { z } from "zod";

type SchemaPart<T, K extends string> = K extends keyof T ? T[K] : unknown;

export type SchemaToRequest<T extends z.ZodType> = FastifyRequest<{
  Params: SchemaPart<z.infer<T>, "params">;
  Body: SchemaPart<z.infer<T>, "body">;
  Querystring: SchemaPart<z.infer<T>, "query">;
}>;
