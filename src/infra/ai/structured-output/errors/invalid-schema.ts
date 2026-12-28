import type { ZodError } from "zod";

export class InvalidStructuredOutputSchemaError extends Error {
  constructor(public readonly validationError: ZodError) {
    super("Structured output does not match the expected schema", {
      cause: validationError,
    });

    this.name = "InvalidStructuredOutputSchemaError";
  }
}
