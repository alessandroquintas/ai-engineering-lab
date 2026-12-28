import { describe, it, expect } from "vitest";
import { createTokenBudgetValidator } from "./budget-validator";
import { createHeuristicTokensEstimator } from "./heuristic-tokens-estimator";

describe("createTokenBudgetValidator", () => {
  const estimator = createHeuristicTokensEstimator();

  const validator = createTokenBudgetValidator({
    estimator,
    contextWindow: 4096,
    maxTokens: 2048,
    safetyMargin: 128,
  });

  it("should accept a prompt within the token budget", () => {
    const text = "a".repeat(2000);

    const result = validator.validate(text);

    expect(result).toEqual({
      isValid: true,
      estimatedTokens: 500,
      inputBudget: 1920,
      remainingTokens: 1420,
    });
  });

  it("should accept a prompt at the exact token budget", () => {
    const text = "a".repeat(7680);

    const result = validator.validate(text);

    expect(result).toEqual({
      isValid: true,
      estimatedTokens: 1920,
      inputBudget: 1920,
      remainingTokens: 0,
    });
  });

  it("should reject a prompt exceeding the token budget", () => {
    const text = "a".repeat(10000);

    const result = validator.validate(text);

    expect(result).toEqual({
      isValid: false,
      estimatedTokens: 2500,
      inputBudget: 1920,
      remainingTokens: -580,
    });
  });
});
