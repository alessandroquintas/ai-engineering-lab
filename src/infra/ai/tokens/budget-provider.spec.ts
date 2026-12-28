import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AIProvider } from "../providers/contracts";
import { createTokenBudgetAIProvider } from "./budget-provider";
import { createTokenBudgetValidator } from "./budget-validator";
import { createHeuristicTokensEstimator } from "./heuristic-tokens-estimator";
import { TokenBudgetExceededError } from "./errors/budget-exceeded";

describe("createTokenBudgetAIProvider", () => {
  const generateText = vi.fn<AIProvider["generateText"]>();

  const provider: AIProvider = {
    generateText,
  };

  const validator = createTokenBudgetValidator({
    estimator: createHeuristicTokensEstimator(),
    contextWindow: 4096,
    maxTokens: 2048,
    safetyMargin: 128,
  });

  const budgetProvider = createTokenBudgetAIProvider({
    provider,
    validator,
  });

  beforeEach(() => {
    generateText.mockReset();
  });

  it("should execute the provider when the budget is valid", async () => {
    // Arrange
    generateText.mockResolvedValue({
      text: "Machine analysis completed",
    });

    const input = {
      prompt: "Analyze machine",
    };

    // Act
    const result = await budgetProvider.generateText(input);

    // Assert
    expect(result.text).toBe("Machine analysis completed");
    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText).toHaveBeenCalledWith(input);
  });

  it("should block inference when the budget is exceeded", async () => {
    // Arrange
    const input = {
      prompt: "a".repeat(10000),
    };

    // Act / Assert
    await expect(budgetProvider.generateText(input)).rejects.toThrow(
      TokenBudgetExceededError,
    );

    expect(generateText).not.toHaveBeenCalled();
  });

  it("should validate system prompt and user prompt together", async () => {
    // Arrange
    const input = {
      systemPrompt: "You are an industrial analyst",
      prompt: "Analyze machine 325",
    };

    const validate = vi.fn().mockReturnValue({
      isValid: true,
      estimatedTokens: 13,
      inputBudget: 1920,
      remainingTokens: 1907,
    });

    generateText.mockResolvedValue({
      text: "Machine analysis completed",
    });

    const budgetProvider = createTokenBudgetAIProvider({
      provider,
      validator: { validate },
    });

    // Act
    await budgetProvider.generateText(input);

    // Assert
    expect(validate).toHaveBeenCalledTimes(1);

    expect(validate).toHaveBeenCalledWith(
      "You are an industrial analyst\n\nAnalyze machine 325",
    );

    expect(generateText).toHaveBeenCalledWith(input);
  });

  it("should calculate token estimation metrics", async () => {
    // Arrange
    const input = {
      prompt: "a".repeat(400),
    };

    generateText.mockResolvedValue({
      text: "Machine analysis completed",
      usage: {
        inputTokens: 125,
        outputTokens: 50,
        totalTokens: 175,
      },
    });

    // Act
    const result = await budgetProvider.generateText(input);

    // Assert
    expect(result.tokenBudget).toEqual({
      estimatedTokens: 100,
      inputBudget: 1920,
      remainingTokens: 1820,
      actualInputTokens: 125,
      estimationError: 25,
      estimationErrorPercentage: 20,
    });
  });

  it("should calculate negative error when tokens are overestimated", async () => {
    // Arrange
    generateText.mockResolvedValue({
      text: "Machine analysis completed",
      usage: {
        inputTokens: 80,
      },
    });

    // Act
    const result = await budgetProvider.generateText({
      prompt: "a".repeat(400),
    });

    // Assert
    expect(result.tokenBudget?.estimationError).toBe(-20);

    expect(result.tokenBudget?.estimationErrorPercentage).toBe(-25);
  });

  it("should handle missing token usage", async () => {
    // Arrange
    generateText.mockResolvedValue({
      text: "Machine analysis completed",
    });

    // Act
    const result = await budgetProvider.generateText({
      prompt: "a".repeat(400),
    });

    // Assert
    expect(result.tokenBudget).toBeDefined();

    expect(result.tokenBudget?.estimatedTokens).toBe(100);

    expect(result.tokenBudget?.actualInputTokens).toBeUndefined();

    expect(result.tokenBudget?.estimationError).toBeUndefined();

    expect(result.tokenBudget?.estimationErrorPercentage).toBeUndefined();
  });

  it("should avoid division by zero when actual input tokens is zero", async () => {
    // Arrange
    generateText.mockResolvedValue({
      text: "Machine analysis completed",
      usage: {
        inputTokens: 0,
      },
    });

    // Act
    const result = await budgetProvider.generateText({
      prompt: "a".repeat(400),
    });

    // Assert
    expect(result.tokenBudget?.actualInputTokens).toBe(0);

    expect(result.tokenBudget?.estimationError).toBe(-100);

    expect(result.tokenBudget?.estimationErrorPercentage).toBeUndefined();
  });

  it("should propagate the original provider error", async () => {
    // Arrange
    const error = new Error("Inference failed");

    generateText.mockRejectedValue(error);

    // Act / Assert
    await expect(
      budgetProvider.generateText({
        prompt: "Analyze machine",
      }),
    ).rejects.toBe(error);

    expect(generateText).toHaveBeenCalledTimes(1);
  });
});
