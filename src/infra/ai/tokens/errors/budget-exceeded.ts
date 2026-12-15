export class TokenBudgetExceededError extends Error {
  constructor(
    public readonly estimatedTokens: number,
    public readonly inputBudget: number,
  ) {
    super(
      `Token budget exceeded: estimated ${estimatedTokens} tokens, but only ${inputBudget} are available.`,
    );

    this.name = "TokenBudgetExceededError";
  }
}
