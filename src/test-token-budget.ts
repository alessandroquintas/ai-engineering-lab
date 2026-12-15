import { createTokenBudgetValidator } from "./infra/ai/tokens/budget-validator";
import { createHeuristicTokensEstimator } from "./infra/ai/tokens/heuristic-tokens-estimator";

const estimator = createHeuristicTokensEstimator();

const validator = createTokenBudgetValidator({
  estimator,
  contextWindow: 4096,
  maxTokens: 2048,
  safetyMargin: 128,
});

console.log("Valid budget:", validator.validate("a".repeat(2000)));

console.log("Exact budget:", validator.validate("a".repeat(7680)));

console.log("Exceeded budget:", validator.validate("a".repeat(10000)));
