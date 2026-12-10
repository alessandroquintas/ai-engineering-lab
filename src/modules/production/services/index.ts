import { GetProduction } from "./types";

export const getProductionService = async (
  props: GetProduction.Args,
): Promise<GetProduction.Result> => {
  const { machineId } = props;

  const previousProduction = 1000; // Placeholder value for previous production
  const currentProduction = 800; // Placeholder value for current production

  const productionDrop =
    ((previousProduction - currentProduction) / previousProduction) * 100;

  return {
    machineId,
    previousProduction,
    currentProduction,
    productionDrop,
  };
};
