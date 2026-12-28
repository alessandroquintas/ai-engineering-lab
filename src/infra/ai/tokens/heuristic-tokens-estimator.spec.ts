import { describe, it, expect } from "vitest";
import { createHeuristicTokensEstimator } from "./heuristic-tokens-estimator";

describe("createHeuristicTokensEstimator", () => {
  const estimator = createHeuristicTokensEstimator();

  it("should return zero for an empty text", () => {
    const result = estimator.estimate("");

    expect(result).toBe(0);
  });

  it("should estimate one token for four characters", () => {
    const result = estimator.estimate("abcd");

    expect(result).toBe(1);
  });

  it("should round the estimated tokens up", () => {
    const result = estimator.estimate("abcde");

    expect(result).toBe(2);
  });

  it("should estimate tokens for a large text", () => {
    const text = "a".repeat(2000);

    const result = estimator.estimate(text);

    expect(result).toBe(500);
  });
});
