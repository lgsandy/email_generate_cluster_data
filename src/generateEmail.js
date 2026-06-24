import { generateObject } from "ai";

import { createAzureChatModel } from "./azureClient.js";
import { emailGenSchema } from "./emailGenSchema.js";
import { SYSTEM_PROMPT, buildUserPrompt } from "./emailGenPrompt.js";
import { filterClusterData } from "../utils/util.js";

/**
 * Generate a responsive MJML pharma email from design tokens + componentData
 * (pure-LLM). Returns the MJML plus one style summary per componentData item.
 *
 * @param {object} designTokens         Design-token JSON (from Part 1).
 * @param {Array<object>} componentData Array of content items.
 * @param {object} [options]
 * @param {number} [options.temperature=0.2]
 * @param {number} [options.maxOutputTokens=16000]
 * @param {string} [options.resourceName] Azure overrides (see createAzureChatModel).
 * @param {string} [options.apiKey]
 * @param {string} [options.apiVersion]
 * @param {string} [options.deployment]
 * @returns {Promise<{ mjml: string, summaries: object[] }>}
 */
export async function generateEmailFromTokens(designTokens, componentData, options = {}) {
  if (!designTokens || typeof designTokens !== "object") {
    throw new TypeError("generateEmailFromTokens: designTokens must be an object");
  }
  if (!Array.isArray(componentData) || componentData.length === 0) {
    throw new TypeError("generateEmailFromTokens: componentData must be a non-empty array");
  }
componentData = await filterClusterData(componentData);
console.log(componentData,"------")
  const {
    temperature = 0.2,
    maxOutputTokens = 16000,
    ...azureOptions
  } = options;

  const model = createAzureChatModel(azureOptions);

  const { object } = await generateObject({
    model,
    schema: emailGenSchema,
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(designTokens, componentData),
    temperature,
    maxOutputTokens,
  });

  return object;
}

export default generateEmailFromTokens;
