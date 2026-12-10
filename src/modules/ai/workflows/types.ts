export namespace AnalyzeMachine {
  export type Args = {
    machineId: number;
  };

  export type Result = {
    machineId: number;
    analysis: string;
  };
}
