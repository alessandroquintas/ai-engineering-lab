import type { FastifyReply } from "fastify";
import { getProductionService } from "../services";
import type { GetProductionRequest } from "./types";

export const getProductionController = async (
  req: GetProductionRequest,
  reply: FastifyReply,
) => {
  try {
    const {
      params: { machineId },
    } = req;

    const production = await getProductionService({ machineId });

    return reply.status(200).send({
      statusCode: 200,
      data: production,
    });
  } catch (error) {
    let message = "Error retrieving production";

    if (error instanceof Error) {
      message = error.message;
    }

    return reply.status(500).send({
      statusCode: 500,
      message,
    });
  }
};
