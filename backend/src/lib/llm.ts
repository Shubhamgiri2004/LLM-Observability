import { ObservedOpenAI } from "@llm-obs/llm-sdk";
import { config } from "../config/env.js";
import { createLogShipper } from "./log-shipper.js";

export const llmClient = new ObservedOpenAI({
  apiKey: config.openAiApiKey,
  defaultModel: config.openAiDefaultModel,
  provider: "openai",
  logShipper: createLogShipper(),
});
