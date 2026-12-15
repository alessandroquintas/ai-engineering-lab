export const calculateTokensPerSecond = (
  outputTokens?: number,
  generationDurationMs?: number,
): number | undefined => {
  if (
    outputTokens === undefined ||
    generationDurationMs === undefined ||
    generationDurationMs <= 0
  ) {
    return undefined;
  }

  return outputTokens / (generationDurationMs / 1000);
};
