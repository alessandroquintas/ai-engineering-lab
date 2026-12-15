export const toMilliseconds = (nanoseconds?: number): number | undefined => {
  if (nanoseconds === undefined) {
    return undefined;
  }

  return nanoseconds / 1_000_000;
};
