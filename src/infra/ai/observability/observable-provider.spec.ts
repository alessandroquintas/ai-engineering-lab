import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AIProvider } from "../providers/contracts";
import type { LLMObserver } from "./contracts/observer";
import { createObservableAIProvider } from "./observable-provider";
import { TokenBudgetExceededError } from "../tokens/errors/budget-exceeded";

describe("createObservableAIProvider", () => {
  const generateText = vi.fn<AIProvider["generateText"]>();

  const provider: AIProvider = {
    generateText,
  };

  const observer = {
    onSuccess: vi.fn<LLMObserver["onSuccess"]>(),
    onError: vi.fn<LLMObserver["onError"]>(),
    onBudgetExceeded: vi.fn<LLMObserver["onBudgetExceeded"]>(),
  } satisfies LLMObserver;

  const observableProvider = createObservableAIProvider({
    provider,
    observer,
    providerName: "ollama",
    model: "qwen3:8b",
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should notify the observer when inference succeeds", async () => {
    // Arrange
    const input = {
      prompt: "Analyze machine 325",
    };

    const response = {
      text: "Machine analysis completed",
    };

    generateText.mockResolvedValue(response);

    // Act
    const result = await observableProvider.generateText(input);

    // Assert
    expect(result).toBe(response);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onSuccess).toHaveBeenCalledTimes(1);

    expect(observer.onSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: "ollama",
        model: "qwen3:8b",
        durationMs: expect.any(Number),
      }),
    );

    expect(observer.onError).not.toHaveBeenCalled();
    expect(observer.onBudgetExceeded).not.toHaveBeenCalled();
  });

  it("should forward inference metrics to the observer", async () => {
    // Arrange
    const response = {
      text: "Machine analysis completed",
      usage: {
        inputTokens: 125,
        outputTokens: 50,
        totalTokens: 175,
      },
      metrics: {
        totalDurationMs: 1000,
        tokensPerSecond: 50,
      },
      finishReason: "stop",
      tokenBudget: {
        estimatedTokens: 100,
        inputBudget: 1920,
        remainingTokens: 1820,
        actualInputTokens: 125,
        estimationError: 25,
        estimationErrorPercentage: 20,
      },
    };

    generateText.mockResolvedValue(response);

    // Act
    const result = await observableProvider.generateText({
      prompt: "Analyze machine 325",
    });

    // Assert
    expect(result).toBe(response);

    expect(observer.onSuccess).toHaveBeenCalledTimes(1);

    expect(observer.onSuccess).toHaveBeenCalledWith({
      provider: "ollama",
      model: "qwen3:8b",
      durationMs: expect.any(Number),
      usage: response.usage,
      metrics: response.metrics,
      finishReason: response.finishReason,
      tokenBudget: response.tokenBudget,
    });
  });

  it("should notify the observer when inference fails", async () => {
    const error = new Error("Inference failed");

    const input = {
      prompt: "Analyze machine 325",
    };

    generateText.mockRejectedValue(error);

    // Act & Assert
    await expect(observableProvider.generateText(input)).rejects.toBe(error);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onError).toHaveBeenCalledTimes(1);
    expect(observer.onError).toHaveBeenCalledWith({
      provider: "ollama",
      model: "qwen3:8b",
      durationMs: expect.any(Number),
      error,
    });

    expect(observer.onSuccess).not.toHaveBeenCalled();
    expect(observer.onBudgetExceeded).not.toHaveBeenCalled();
  });

  it("should notify the observer when token budget is exceeded", async () => {
    // Arrange
    const error = new TokenBudgetExceededError(2500, 1920);

    const input = {
      prompt: "Analyze machine 325",
    };

    generateText.mockRejectedValue(error);

    // Act & Assert
    await expect(observableProvider.generateText(input)).rejects.toBe(error);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onBudgetExceeded).toHaveBeenCalledTimes(1);
    expect(observer.onBudgetExceeded).toHaveBeenCalledWith({
      provider: "ollama",
      model: "qwen3:8b",
      durationMs: expect.any(Number),
      estimatedTokens: 2500,
      inputBudget: 1920,
      exceededTokens: 580,
    });

    expect(observer.onSuccess).not.toHaveBeenCalled();
    expect(observer.onError).not.toHaveBeenCalled();
  });

  it("should not interrupt inference when the observer fails", async () => {
    // Arrange
    const input = {
      prompt: "Analyze machine 325",
    };

    const response = {
      text: "Machine analysis completed",
    };

    generateText.mockResolvedValue(response);

    observer.onSuccess.mockImplementation(() => {
      throw new Error("Observer failed");
    });

    // Act
    const result = await observableProvider.generateText(input);

    // Assert
    expect(result).toBe(response);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onSuccess).toHaveBeenCalledTimes(1);

    expect(observer.onError).not.toHaveBeenCalled();
    expect(observer.onBudgetExceeded).not.toHaveBeenCalled();
  });

  it("should preserve the original inference error when onError fails", async () => {
    // Arrange
    const error = new Error("Inference failed");

    const input = {
      prompt: "Analyze machine 325",
    };

    generateText.mockRejectedValue(error);

    observer.onError.mockImplementation(() => {
      throw new Error("Observer failed");
    });

    // Act & Assert
    await expect(observableProvider.generateText(input)).rejects.toBe(error);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onError).toHaveBeenCalledTimes(1);

    expect(observer.onSuccess).not.toHaveBeenCalled();
    expect(observer.onBudgetExceeded).not.toHaveBeenCalled();
  });

  it("should preserve the original budget error when onBudgetExceeded fails", async () => {
    // Arrange
    const error = new TokenBudgetExceededError(2500, 1920);

    const input = {
      prompt: "Analyze machine 325",
    };

    generateText.mockRejectedValue(error);

    observer.onBudgetExceeded.mockImplementation(() => {
      throw new Error("Observer failed");
    });

    // Act & Assert
    await expect(observableProvider.generateText(input)).rejects.toBe(error);

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);

    expect(observer.onBudgetExceeded).toHaveBeenCalledTimes(1);

    expect(observer.onSuccess).not.toHaveBeenCalled();
    expect(observer.onError).not.toHaveBeenCalled();
  });
});
