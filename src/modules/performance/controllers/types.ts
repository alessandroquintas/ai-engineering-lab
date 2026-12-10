import { SchemaToRequest } from "../../../types/request";
import { getPerformanceSchema } from "./schemas";

export type GetPerformanceRequest = SchemaToRequest<
  typeof getPerformanceSchema
>;
