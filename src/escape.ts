const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '"': '&quot;',
  "'": '&#39;',
  '<': '&lt;',
  '>': '&gt;',
};

/** Escape text for use in HTML content or a quoted HTML attribute value. */
export const escapeHtml = (value: string): string =>
  value.replace(/[&"'<>]/g, (char) => HTML_ESCAPES[char] ?? char);

/**
 * Serialize a value as a JavaScript literal that is safe to embed in an inline <script>:
 * `<` is escaped so the data can never close the script element or open a comment,
 * and U+2028/U+2029 are escaped for older JS parsers.
 */
export const serializeForScript = (value: unknown): string =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
