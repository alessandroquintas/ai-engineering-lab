import type * as schemas from "./schemas";
import type { SchemaToRequest } from "../../../types/request";

export type GetProductionRequest = SchemaToRequest<
  typeof schemas.getProductionSchema
>;
