import { GetStopService } from "./types";

export const getStopService = async (
  props: GetStopService.Args,
): Promise<GetStopService.Result> => {
  const { machineId } = props;

  const totalDowntime = 60 * 60 * 24; // 24 hours in seconds
  const totalStops = 5; // Total number of stops in the downtime period

  const downtimeReasons = [
    { reason: "Maintenance", duration: 30 }, // 30 minutes
    { reason: "Technical Issue", duration: 45 }, // 45 minutes
    { reason: "Operator Error", duration: 15 }, // 15 minutes
    { reason: "Power Outage", duration: 60 }, // 60 minutes
    { reason: "Other", duration: 20 }, // 20 minutes
  ];

  const totalDowntimeMinutes = downtimeReasons.reduce(
    (acc, r) => acc + r.duration,
    0,
  );

  const previousDowntimeMinutes = 40; // Previous downtime in minutes (for example, from the last stop)

  return {
    machineId,
    totalStops,
    previousDowntimeMinutes,
    totalDowntimeMinutes,
    downtimeReasons,
  };
};
