import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createOllamaProvider } from "./index";

describe("createOllamaProvider", () => {
  const fetchMock = vi.fn<typeof fetch>();

  const provider = createOllamaProvider({
    baseUrl: "http://localhost:11434",
    model: "qwen3:8b",
  });

  beforeEach(() => {
    vi.resetAllMocks();

    vi.stubGlobal("fetch", fetchMock);

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          response: '{"summary":"Análise industrial"}',
          done: true,
          done_reason: "stop",
        }),
        { status: 200 },
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("should send the output schema as format", async () => {
    const outputSchema = {
      type: "object",
      properties: {
        summary: { type: "string" },
      },
      required: ["summary"],
      additionalProperties: false,
    };

    await provider.generateText({
      prompt: "Analyze machine",
      outputSchema,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0]!;

    const body = JSON.parse(options?.body as string);

    expect(url).toBe("http://localhost:11434/api/generate");
    expect(body.format).toEqual(outputSchema);
    expect(body).not.toHaveProperty("output");
  });

  it("should omit format when no output schema is provided", async () => {
    await provider.generateText({
      prompt: "Analyze machine",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, options] = fetchMock.mock.calls[0]!;

    const body = JSON.parse(options?.body as string);

    expect(body).not.toHaveProperty("format");
  });
});
