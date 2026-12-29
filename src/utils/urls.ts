export function safeHttpUrl(raw?: string | null): string | null {
  const s = String(raw || "").trim();
  if (!s) return null;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isSafeExternalHref(raw?: string | null): boolean {
  return safeHttpUrl(raw) !== null;
}

export function getSafeHostname(raw?: string | null, fallback = ""): string {
  const safe = safeHttpUrl(raw);
  if (!safe) return fallback;
  try {
    return new URL(safe).hostname.replace(/^www\./, "");
  } catch {
    return fallback;
  }
}
