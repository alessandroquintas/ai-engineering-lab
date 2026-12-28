export class InvalidStructuredOutputJsonError extends Error {
  constructor(cause: unknown) {
    super("Structured output contains invalid Json", { cause });

    this.name = "InvalidStructuredOutputJsonError";
  }
}
