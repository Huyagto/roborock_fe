export function normalizeVietnameseText(value) {
  if (!value || typeof value !== "string") return value;
  if (!/(Ã.|Â.|Ä.|Å.|Æ.|á»|áº|â€|â€“|â€”|�)/.test(value)) return value;

  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return decoded || value;
  } catch {
    return value;
  }
}
