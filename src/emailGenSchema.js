import { z } from "zod";

/**
 * Zod schema for the email-generation result.
 *
 * `generateObject` returns BOTH the generated MJML document and one style
 * summary per componentData item — produced in the same call so the summaries
 * truthfully describe the MJML that was emitted.
 */

const str = () => z.string().nullable();

/**
 * One style summary per componentData item. Each field is a short, human
 * readable description of the EXACT token values applied to that part of the
 * item (e.g. "Arial 14px/700 #c00000 center; container padding 10px 25px").
 */
const itemSummary = z
  .object({
    index: z.number().int().describe("0-based index of the componentData item."),
    category: str().describe("The item's category (or id) for traceability."),
    keyClaims: str().describe("Styles applied to this item's key claim(s)."),
    supportingClaims: str().describe("Styles applied to this item's supporting claim(s)."),
    reusableTexts: str().describe("Styles applied to this item's reusable text block(s)."),
    images: str().describe("Styles/placement applied to this item's image components."),
    footnotes: str().describe("Styles applied to this item's footnotes."),
    references: str().describe("Styles applied to this item's references."),
    glossary: str().describe("Styles applied to this item's glossary."),
    cta: str().describe("Styles applied to any CTA/button rendered for this item."),
    appliedTokens: z
      .array(z.string())
      .describe("Flat list of the concrete token values used, e.g. ['keyClaim.color=#c00000','button.borderRadius=3px']."),
    summaryText: z
      .string()
      .describe("One-paragraph summary of how the design tokens styled this item."),
  })
  .describe("Style summary for a single componentData item.");

export const emailGenSchema = z.object({
  mjml: z
    .string()
    .describe("The complete, valid MJML document: <mjml><mj-head>…</mj-head><mj-body>…</mj-body></mjml>."),
  summaries: z
    .array(itemSummary)
    .describe("One summary per componentData item, in the same order as the input array."),
});

export default emailGenSchema;
