/**
 * Light, lossless HTML cleanup before sending an email to the LLM.
 *
 * The extraction itself is pure-LLM — we never compute or read token values in
 * code here. We only remove pure Outlook/MSO fallback boilerplate that carries
 * no design-token information, so the ~80-110 KB MJML emails are a bit leaner in
 * the model context:
 *   - Outlook/MSO conditional comments (<!--[if mso]> ... <![endif]-->),
 *   - ordinary HTML comments.
 *
 * The <head> and its <style> blocks are KEPT on purpose: the responsive design
 * tokens (media-query breakpoints such as 321px / 480px, and the mobile
 * font-size / padding overrides) live there. Inline `style="..."` attributes on
 * the body elements — the primary source of the tokens — are left fully intact.
 */
export function cleanHtml(html) {
  if (typeof html !== "string") {
    throw new TypeError("cleanHtml(html): expected an HTML string");
  }

  return html
    // Drop Outlook/MSO conditional comments, e.g. <!--[if mso]> ... <![endif]-->.
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, "")
    // Drop any remaining standalone <!--[if ...]> / <![endif]--> markers.
    .replace(/<!--\[if[\s\S]*?\]>/gi, "")
    .replace(/<!\[endif\]-->/gi, "")
    // Drop the rest of the ordinary HTML comments (but not the <style> CSS,
    // which is not wrapped in HTML comments).
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    // Collapse the runs of blank lines left behind.
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}
