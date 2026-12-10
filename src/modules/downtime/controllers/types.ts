import { SchemaToRequest } from "../../../types/request";
import type * as schemas from "./schemas";

export type GetStopRequest = SchemaToRequest<typeof schemas.getStopSchema>;
