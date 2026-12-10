export namespace GetPerformanceService {
  export type Args = {
    machineId: number;
  };

  export type Result = {
    machineId: number;
    idealCycleTimeSeconds: number;
    actualCycleTimeSeconds: number;
    previousPerformance: number;
    currentPerformance: number;
  };
}
