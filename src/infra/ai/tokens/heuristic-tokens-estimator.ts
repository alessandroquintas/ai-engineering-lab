import { TokensEstimator } from "./contracts/estimator";

export const createHeuristicTokensEstimator = (): TokensEstimator => {
  return {
    estimate(text) {
      return Math.ceil(text.length / 4);
    },
  };
};
