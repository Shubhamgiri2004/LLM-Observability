import { ObservedOpenAI } from "@llm-obs/llm-sdk";
import { config } from "../config/env.js";
import { shipInferenceLog } from "./ingestion-client.js";

export const observedLlm = new ObservedOpenAI({
  apiKey: config.openAiApiKey,
  defaultModel: config.openAiDefaultModel,
  provider: "openai",
  logShipper: shipInferenceLog,
});
