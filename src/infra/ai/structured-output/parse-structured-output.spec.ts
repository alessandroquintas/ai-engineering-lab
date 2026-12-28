import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseStructuredOutput } from "./index";
import { InvalidStructuredOutputJsonError } from "./errors/invalid-json";
import { InvalidStructuredOutputSchemaError } from "./errors/invalid-schema";

describe("parseStructuredOutput", () => {
  const schema = z.strictObject({
    summary: z.string(),
    recommendations: z.array(z.string()),
  });

  it("should parse and validate a valid JSON response", () => {
    const expected = {
      summary: "Machine analysis",
      recommendations: ["Inspect machine"],
    };

    const result = parseStructuredOutput(JSON.stringify(expected), schema);

    expect(result).toEqual(expected);
  });

  it("should throw when JSON is invalid", () => {
    expect(() => parseStructuredOutput('{"summary":', schema)).toThrow(
      InvalidStructuredOutputJsonError,
    );
  });

  it("should throw when a required field is missing", () => {
    const text = JSON.stringify({
      summary: "Machine analysis",
    });

    expect(() => parseStructuredOutput(text, schema)).toThrow(
      InvalidStructuredOutputSchemaError,
    );
  });

  it("should throw when a field has an invalid type", () => {
    const text = JSON.stringify({
      summary: 123,
      recommendations: [],
    });

    expect(() => parseStructuredOutput(text, schema)).toThrow(
      InvalidStructuredOutputSchemaError,
    );
  });

  it("should throw when unexpected properties are present", () => {
    const text = JSON.stringify({
      summary: "Machine analysis",
      recommendations: [],
      unexpected: true,
    });

    expect(() => parseStructuredOutput(text, schema)).toThrow(
      InvalidStructuredOutputSchemaError,
    );
  });
});
