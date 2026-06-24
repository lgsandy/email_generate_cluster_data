import mjml2html from "mjml";

/**
 * Compile an MJML document to responsive HTML using the official `mjml` engine.
 *
 * @param {string} mjml
 * @returns {{ html: string, errors: Array<object> }}
 */
export function compileMjml(mjml) {
  if (typeof mjml !== "string" || mjml.trim() === "") {
    throw new TypeError("compileMjml(mjml): expected a non-empty MJML string");
  }

  const { html, errors } = mjml2html(mjml, {
    validationLevel: "soft",
    minify: false,
  });

  return { html, errors: errors || [] };
}

export default compileMjml;
