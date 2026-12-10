export namespace GetStopService {
  export type Args = {
    machineId: number;
  };

  export type Result = {
    machineId: number;
    previousDowntimeMinutes: number;
    totalDowntimeMinutes: number;
    totalStops: number;
    downtimeReasons: {
      reason: string;
      duration: number; // Duration in minutes
    }[];
  };
}
