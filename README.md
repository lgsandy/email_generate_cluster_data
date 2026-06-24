# Pharma Email Design-Token Extractor

An AI agent that reads a pharmaceutical HTML email (MJML-generated, table-based, with inline styles)
and returns a **design-token JSON** capturing every reusable styling decision — typography, colours,
CTA/buttons, links, footnotes, references, glossary, image placement, and layout structure.

These tokens are the **styling base**: future emails can be rendered from structured content
(`componentData.json`) and styled with the extracted tokens so they look identical to the samples.

Built with **Node.js** and the **AI SDK** (`ai`) using the **Azure OpenAI** provider. Extraction is
**pure-LLM** — the model reads the email's inline styles and emits structured tokens; the code does not
compute token values.

## Setup

```bash
npm install
cp .env.example .env   # then fill in your Azure OpenAI values
```

`.env` keys (see `.env.example`):

| Variable             | Meaning                                                            |
| -------------------- | ----------------------------------------------------------------- |
| `AZURE_RESOURCE_NAME`| Azure OpenAI resource name (`my-resource` from the endpoint URL). |
| `AZURE_API_KEY`      | Azure OpenAI API key.                                             |
| `AZURE_API_VERSION`  | Data-plane API version (e.g. `2024-10-21`).                       |
| `AZURE_DEPLOYMENT`   | Your model **deployment name** (use a gpt-4o / gpt-4.1 deployment).|

## Usage

Process the three bundled samples:

```bash
node index.js
```

Process a specific email:

```bash
node index.js ./ProjectID_00707.html
```

Output goes to `output/<name>.designtokens.json` (one file per input email).

### As a library

```js
import { extractDesignTokens } from "./src/extractDesignTokens.js";

const tokens = await extractDesignTokens(htmlString, { sourceName: "MyEmail.html" });
```

## How tokens are extracted (per element)

The model reads the rendered body and its inline `style="..."` attributes. Every token group carries an
`extraction` note describing **how** that token was derived. Mapping of element → token:

| Element in the email                                              | Token group              | Signal used                                                  |
| ---------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------- |
| `<body>` + outer section wrappers                                | `layout`, `colorPalette` | `max-width:600px`, `background-color`, section padding       |
| Top header text (`~23px`)                                        | `typography.header`      | Largest text block's inline `font-*`/`color`                |
| Key / supporting claims (`14px bold`, `#c00000`, centered)       | `typography.keyClaim` / `supportingClaim`, `components.keyClaims` | `section_claims` class + bold coloured inline style |
| Body / reusable text (`12–13px`)                                 | `typography.reusableText` / `body`, `components.reusableTexts` | `section_reusable_texts` + inline `font-*`        |
| Footnotes / references / glossary (`10px`, muted `#707070`)      | `typography.footnote` / `reference` / `glossary`              | Small font-size + muted colour signature           |
| CTA button (`#CF0A2C`, `border-radius:3px`, `padding:10px 25px`) | `button`                 | `<a>`/`<td bgcolor>` button table inline styles             |
| Inline links (`.blueLink`)                                       | `link`                   | Anchor class + inline colour/decoration                     |
| Figures / logos / charts                                         | `image`, `components.images` | `section_image` + `<img>` alignment/padding             |

The component keys (`keyClaims`, `supportingClaims`, `reusableTexts`, `footnotes`, `references`,
`glossary`, `images`, `cta`) align with `componentData.json` fields so populating a new email is a
direct field mapping.

## Project layout

```
index.js                     CLI: run over samples or a given file, write output JSON
src/extractDesignTokens.js   Core function: extractDesignTokens(html, options)
src/designTokenSchema.js     Zod schema (the design-token contract)
src/prompt.js                System + user prompts
src/preprocess.js            Lossless HTML cleanup (drops <head>/MSO noise)
```
Extract token from file
------------------------
node index.js ProjectID_00707.html 
node index.js ModConTROEmailer.html 

To generate email from design  token
------------------------------------
node generate.js output/ProjectID_00597.designtokens.json
node generate.js output/ModConTROEmailer.designtokens.json
node generate.js output/ProjectID_00707.designtokens.json