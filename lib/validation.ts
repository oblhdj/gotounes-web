// Input validation / sanitization shared by server actions, repositories and
// rendering. Everything here treats its input as untrusted user data.

const SAFE_URL_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Returns the URL only if it is a well-formed http(s) link, otherwise null.
 * Blocks `javascript:`, `data:`, `vbscript:` and other script-bearing schemes
 * that would execute if rendered into an <a href>.
 */
export function sanitizeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_URL_PROTOCOLS.has(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Escapes a user-supplied value for use inside a PostgREST `or()` filter.
 * Values are wrapped in double quotes by the caller; inside quotes only `"`
 * and `\` are special, so escaping them prevents the value from breaking out
 * and injecting extra filter conditions.
 */
export function escapePostgrestValue(value: string, maxLength = 100): string {
  return value
    .slice(0, maxLength)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
}

/**
 * Guards against open redirects: only same-site absolute paths are allowed.
 * `//evil.com` and `https://evil.com` are rejected in favour of "/".
 */
export function safeInternalPath(path: string | null | undefined): string {
  if (!path) return "/";
  if (!path.startsWith("/") || path.startsWith("//")) return "/";
  return path;
}

// ── Image uploads ─────────────────────────────────────────────────────

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const IMAGE_EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

export type ImageValidationResult =
  | { ok: true; extension: string }
  | { ok: false; message: string };

/**
 * Validates an uploaded image server-side. The `accept` attribute on the input
 * is a client-side hint only, and the original filename is attacker-controlled,
 * so the extension is derived from the (validated) MIME type instead.
 */
export function validateImageUpload(file: File): ImageValidationResult {
  const extension = IMAGE_EXTENSION_BY_TYPE[file.type];

  if (!extension) {
    return { ok: false, message: "Only JPEG, PNG, WebP or HEIC images are allowed." };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, message: "Image is too large — please upload a file under 5 MB." };
  }

  return { ok: true, extension };
}
