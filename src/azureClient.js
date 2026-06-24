import { createAzure } from "@ai-sdk/azure";

/**
 * Build an Azure OpenAI chat model for the AI SDK, with shared env handling.
 *
 * The @ai-sdk/azure v3 provider targets Azure's new /openai/v1/ endpoint, which
 * requires apiVersion === "preview" (dated versions are rejected there).
 *
 * @param {object} [options]
 * @param {string} [options.resourceName] defaults to AZURE_RESOURCE_NAME
 * @param {string} [options.apiKey]       defaults to AZURE_API_KEY
 * @param {string} [options.apiVersion]   defaults to AZURE_API_VERSION || "preview"
 * @param {string} [options.deployment]   defaults to AZURE_DEPLOYMENT (the model deployment name)
 * @returns {import("ai").LanguageModel}
 */
export function createAzureChatModel(options = {}) {
  const {
    resourceName = process.env.AZURE_RESOURCE_NAME,
    apiKey = process.env.AZURE_API_KEY,
    apiVersion = process.env.AZURE_API_VERSION || "preview",
    deployment = process.env.AZURE_DEPLOYMENT,
  } = options;

  if (!resourceName || !apiKey || !deployment) {
    throw new Error(
      "Missing Azure config. Set AZURE_RESOURCE_NAME, AZURE_API_KEY and AZURE_DEPLOYMENT " +
        "(see .env.example), or pass them via options."
    );
  }

  const azure = createAzure({ resourceName, apiKey, apiVersion });
  return azure(deployment);
}

export default createAzureChatModel;
