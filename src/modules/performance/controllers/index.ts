import { FastifyReply } from "fastify";
import { GetPerformanceRequest } from "./types";
import { getPerformanceService } from "../services";

export const getPerformanceController = async (
  req: GetPerformanceRequest,
  reply: FastifyReply,
) => {
  try {
    const {
      params: { machineId },
    } = req;

    const performance = await getPerformanceService({ machineId });

    return reply.status(200).send({
      statusCode: 200,
      data: performance,
    });
  } catch (error) {
    let message = "Error retrieving performance";

    if (error instanceof Error) {
      message = error.message;
    }

    return reply.status(500).send({
      statusCode: 500,
      message,
    });
  }
};
