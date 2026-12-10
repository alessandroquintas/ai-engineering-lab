import { FastifyReply } from "fastify";
import { GetStopRequest } from "./types";
import { getStopService } from "../services";

export const getStopController = async (
  req: GetStopRequest,
  reply: FastifyReply,
) => {
  try {
    const {
      params: { machineId },
    } = req;

    const stop = await getStopService({ machineId });

    return reply.status(200).send({
      statusCode: 200,
      data: stop,
    });
  } catch (error) {
    let message = "Error retrieving downtime stop";

    if (error instanceof Error) {
      message = error.message;
    }

    return reply.status(500).send({
      statusCode: 500,
      message,
    });
  }
};
