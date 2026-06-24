import { z } from "zod";

/**
 * Zod schema for the design tokens extracted from a single pharma HTML email.
 *
 * `generateObject` (AI SDK) validates the model output against this shape, so it
 * doubles as both the contract and the instruction surface — every `.describe()`
 * tells the model exactly what to read out of the HTML.
 *
 * Every group carries an `extraction` string: a short summary of HOW that token
 * was derived from the HTML (which element / style signature and the observed
 * value). This is the "summary per element" requirement.
 *
 * Style values are kept as strings exactly as they appear in the inline CSS
 * (e.g. "14px", "#CF0A2C", "10px 25px") so they can be dropped straight back
 * into new email markup. Use null when a property is genuinely absent.
 */

const str = () => z.string().nullable();

/** A reusable text-style token (one typographic role). */
const textStyle = z
  .object({
    fontFamily: str().describe('e.g. "Arial"'),
    fontSize: str().describe('desktop font-size, e.g. "14px"'),
    fontSizeMobile: str().describe("font-size from the max-width media query, if it differs; else null"),
    lineHeight: str().describe('e.g. "17px" or "1"'),
    fontWeight: str().describe('e.g. "400" or "700"'),
    color: str().describe(
      'TEXT colour as it appears on THIS element, copied verbatim, e.g. "#000000" or "#edebe3". ' +
        "If the text sits inside a filled coloured banner/cell, this MUST be the text colour used " +
        "inside that banner (chosen for contrast — it may be light, e.g. #edebe3), NOT the colour of a " +
        "similar-looking claim elsewhere on a white background.",
    ),
    backgroundColor: str().describe(
      "Background colour of the cell/banner BEHIND this text, if the text sits on a filled background " +
        '(e.g. a key-claim banner with background:#CF0A2C). The `color` value must be legible on this. ' +
        "null when the text sits directly on the page/body background.",
    ),
    textAlign: str().describe('e.g. "left", "center"'),
    textTransform: str(),
    extraction: z
      .string()
      .describe("How this style was identified: the element/class signature and the observed inline values."),
  })
  .describe("A single typographic role.");

/** A component token: its container styling + which text role it uses. */
const componentStyle = z
  .object({
    present: z.boolean().describe("Whether this component type appears in the email."),
    sectionClass: str().describe('Semantic section class if present, e.g. "section_claims"; else null.'),
    background: str().describe("Container background colour, if any."),
    padding: str().describe('Container padding, e.g. "20px 0px 20px 0px".'),
    align: str().describe('Content alignment, e.g. "left", "center".'),
    borderRadius: str(),
    usesTextStyle: str().describe('Name of the typography role used, e.g. "keyClaim", "footnote".'),
    notes: str().describe("Any layout/placement specifics worth reusing."),
    extraction: z
      .string()
      .describe("How this component was identified in the HTML (class, position, inline-style signature)."),
  })
  .describe("Styling for one reusable component type.");

export const designTokenSchema = z.object({
  meta: z
    .object({
      source: str().describe("Source file/email name if inferable, else null."),
      brand: str().describe('Brand guessed from content, e.g. "BIKTARVY / Gilead".'),
      language: str().describe('lang attribute or detected language, e.g. "es", "und".'),
      direction: str().describe('dir attribute, e.g. "auto", "ltr".'),
      extraction: z.string().describe("How these meta values were derived."),
    })
    .describe("Top-level metadata about the email."),

  layout: z
    .object({
      maxWidth: str().describe('Email body width, e.g. "600px".'),
      bodyBackgroundColor: str().describe('<body> background-color, e.g. "#ffffff".'),
      sectionPaddingPattern: str().describe("Typical section padding observed across sections."),
      columnWidths: z
        .array(z.string())
        .describe('Column widths used, e.g. ["100%","50%","33.33%","20%","80%"].'),
      mobileBreakpoints: z
        .array(z.string())
        .describe('Media-query breakpoints referenced, e.g. ["321px","480px"].'),
      extraction: z.string().describe("How layout values were derived from sections/media queries."),
    })
    .describe("Overall layout structure of the email."),

  colorPalette: z
    .object({
      primary: str().describe('Main brand/accent colour, e.g. "#CF0A2C".'),
      claimColor: str().describe('Colour used for key/supporting claims, e.g. "#c00000".'),
      backgrounds: z.array(z.string()).describe('Section background colours, e.g. ["#ffffff","#e4e4e4","#edebe3"].'),
      text: str().describe('Default body text colour, e.g. "#000000".'),
      muted: str().describe('Footnote/reference muted colour, e.g. "#707070".'),
      linkColors: z.array(z.string()).describe("Link colours observed."),
      extraction: z.string().describe("How the palette was collected from inline styles."),
    })
    .describe("Colour palette gathered across the email."),

  typography: z
    .object({
      header: textStyle,
      keyClaim: textStyle,
      supportingClaim: textStyle,
      reusableText: textStyle,
      body: textStyle,
      footnote: textStyle,
      reference: textStyle,
      glossary: textStyle,
    })
    .describe("Typographic roles, mapped to the pharma email component types."),

  button: z
    .object({
      present: z.boolean(),
      background: str().describe('Button background, e.g. "#CF0A2C".'),
      color: str().describe('Button text colour, e.g. "#ffffff".'),
      borderRadius: str().describe('e.g. "3px".'),
      padding: str().describe('e.g. "10px 25px".'),
      fontFamily: str(),
      fontSize: str(),
      fontWeight: str(),
      textTransform: str(),
      display: str().describe('e.g. "inline-block".'),
      extraction: z.string().describe("How the CTA button styling was identified."),
    })
    .describe("CTA / button design tokens."),

  link: z
    .object({
      present: z.boolean(),
      color: str().describe("Link text colour."),
      textDecoration: str().describe('e.g. "underline".'),
      cssClass: str().describe('Class used for links, e.g. "blueLink".'),
      display: str(),
      extraction: z.string().describe("How link styling was identified (class + inline styles)."),
    })
    .describe("Inline link / anchor design tokens."),

  image: z
    .object({
      present: z.boolean(),
      align: str().describe('e.g. "center".'),
      containerPadding: str(),
      responsive: str().describe('Full-width / responsive behaviour, e.g. "width:100% on mobile".'),
      placementNotes: str().describe("How images are placed relative to claims/text."),
      extraction: z.string().describe("How image components were identified and measured."),
    })
    .describe("Image component placement and styling."),

  components: z
    .object({
      keyClaims: componentStyle.describe('Maps to componentData.json "key_claims".'),
      supportingClaims: componentStyle.describe('Maps to "supporting_claims".'),
      reusableTexts: componentStyle.describe('Maps to "reusable_texts".'),
      footnotes: componentStyle.describe('Maps to "footnotes".'),
      references: componentStyle.describe('Maps to "references".'),
      glossary: componentStyle.describe('Maps to "glossary".'),
      images: componentStyle.describe('Maps to "components" (image/figure/logo).'),
      cta: componentStyle.describe("CTA / related-content section."),
    })
    .describe("Per-component tokens, keyed to align with componentData.json fields."),

  extractionSummary: z
    .string()
    .describe("One overall paragraph summarising how the design tokens were extracted from this email."),
});

export default designTokenSchema;
