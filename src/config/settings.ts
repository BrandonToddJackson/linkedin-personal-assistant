export interface AppConfig {
  anthropic: {
    model: string;
    maxTokens: number;
  };
  publer: {
    baseUrl: string;
    rateLimitMs: number;
  };
  content: {
    contextDir: string;
    contextFiles: string[];
  };
}

export const defaultConfig: AppConfig = {
  anthropic: {
    model: "claude-sonnet-4-5-20250929",
    maxTokens: 32768,
  },
  publer: {
    baseUrl: "https://app.publer.com/api/v1",
    rateLimitMs: 1000,
  },
  content: {
    contextDir: "./context",
    contextFiles: [
      "content-instructions.md",
      "brandon-portfolio.md",
      "openclaw-swot.md",
    ],
  },
};
