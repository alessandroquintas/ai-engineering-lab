import { z } from "zod";
import { InvalidStructuredOutputJsonError } from "./errors/invalid-json";
import { InvalidStructuredOutputSchemaError } from "./errors/invalid-schema";

export const parseStructuredOutput = <T extends z.ZodType>(
  text: string,
  schema: T,
): z.output<T> => {
  let parsedResponse: unknown;

  try {
    parsedResponse = JSON.parse(text);
  } catch (error) {
    throw new InvalidStructuredOutputJsonError(error);
  }

  const result = schema.safeParse(parsedResponse);

  if (!result.success) {
    throw new InvalidStructuredOutputSchemaError(result.error);
  }

  return result.data;
};
