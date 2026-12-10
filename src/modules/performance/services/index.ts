import { GetPerformanceService } from "./types";

export const getPerformanceService = async (
  props: GetPerformanceService.Args,
): Promise<GetPerformanceService.Result> => {
  const { machineId } = props;

  const idealCycleTimeSeconds = 6;
  const actualCycleTimeSeconds = 8;

  const previousPerformance = 90;

  const currentPerformance =
    (idealCycleTimeSeconds / actualCycleTimeSeconds) * 100;

  return {
    machineId,
    idealCycleTimeSeconds,
    actualCycleTimeSeconds,
    previousPerformance,
    currentPerformance,
  };
};
