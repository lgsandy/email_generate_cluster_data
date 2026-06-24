import { generateObject } from "ai";

import { createAzureChatModel } from "./azureClient.js";
import { cleanHtml } from "./preprocess.js";
import { designTokenSchema } from "./designTokenSchema.js";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

/**
 * Extract design tokens from a single pharma HTML email (pure-LLM extraction).
 *
 * @param {string} html  The raw email HTML.
 * @param {object} [options]
 * @param {string} [options.sourceName]      Label for the email (used in the prompt + meta).
 * @param {string} [options.resourceName]    Azure resource name (defaults to AZURE_RESOURCE_NAME).
 * @param {string} [options.apiKey]          Azure API key (defaults to AZURE_API_KEY).
 * @param {string} [options.apiVersion]      Azure API version (defaults to AZURE_API_VERSION).
 * @param {string} [options.deployment]      Azure deployment name (defaults to AZURE_DEPLOYMENT).
 * @param {number} [options.temperature=0]   Sampling temperature (0 for deterministic extraction).
 * @returns {Promise<object>} The design tokens object (matches designTokenSchema).
 */
export async function extractDesignTokens(html, options = {}) {
  if (typeof html !== "string" || html.trim() === "") {
    throw new TypeError("extractDesignTokens(html): expected a non-empty HTML string");
  }

  const { sourceName, temperature = 0, ...azureOptions } = options;

  const model = createAzureChatModel(azureOptions);

  const cleaned = cleanHtml(html);

  const { object } = await generateObject({
    model,
    schema: designTokenSchema,
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(cleaned, sourceName),
    temperature,
  });

  // Stamp the source name when the caller provided one and the model left it blank.
  if (sourceName && object?.meta && !object.meta.source) {
    object.meta.source = sourceName;
  }

  return object;
}

export default extractDesignTokens;
