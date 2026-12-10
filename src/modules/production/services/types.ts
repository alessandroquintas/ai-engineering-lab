export namespace GetProduction {
  export type Args = {
    machineId: number;
  };

  export type Result = {
    machineId: number;
    previousProduction: number;
    currentProduction: number;
    productionDrop: number;
  };
}
