import { describe, it, expect } from "vitest";
import { calculateTokenBudget } from "./token-budget";

describe("calculateTokenBudget", () => {
  it("sould calculate the available token budget", () => {
    const params = {
      contextWindow: 4096,
      maxTokens: 2048,
      safetyMargin: 128,
    };

    // Act
    const result = calculateTokenBudget(params);

    // Assert
    expect(result).toBe(1920);
  });

  it("should use the default safety margin", () => {
    const result = calculateTokenBudget({
      contextWindow: 4096,
      maxTokens: 2048,
    });

    expect(result).toBe(1920);
  });

  it("should support a custom safety margin", () => {
    const result = calculateTokenBudget({
      contextWindow: 4096,
      maxTokens: 2048,
      safetyMargin: 256,
    });

    expect(result).toBe(1792);
  });

  it("should return zero when the budget is exhausted", () => {
    const result = calculateTokenBudget({
      contextWindow: 4096,
      maxTokens: 3968,
      safetyMargin: 128,
    });

    expect(result).toBe(0);
  });

  it("should never return a negative budget", () => {
    const result = calculateTokenBudget({
      contextWindow: 4096,
      maxTokens: 4096,
      safetyMargin: 128,
    });

    expect(result).toBe(0);
  });
});
