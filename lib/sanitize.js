import sanitizeHtml from "sanitize-html";

// Strip all HTML – user-supplied text is stored and rendered as plain text.
export function cleanText(value, max = 2000) {
  if (value == null) return "";
  return sanitizeHtml(String(value), { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

// Keeps line breaks for multi-line fields (descriptions, notes).
export function cleanMultiline(value, max = 5000) {
  if (value == null) return "";
  return sanitizeHtml(String(value), { allowedTags: [], allowedAttributes: {} })
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

// Prevents operator injection ({ $gt: ... }) in query-like inputs.
export function ensureString(value) {
  return typeof value === "string" ? value : "";
}
