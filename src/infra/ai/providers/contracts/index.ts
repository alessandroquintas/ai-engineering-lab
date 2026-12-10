export namespace GenerateText {
  export type Args = {
    prompt: string;
    systemPrompt?: string;
  };

  export type Result = {
    text: string;
  };
}

export type AIProvider = {
  generateText: (props: GenerateText.Args) => Promise<GenerateText.Result>;
};
