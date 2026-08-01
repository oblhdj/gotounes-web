import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_BYTES,
  escapePostgrestValue,
  safeInternalPath,
  sanitizeExternalUrl,
  validateImageUpload,
} from "./validation";

// These functions guard the app against untrusted input. Each test below maps
// to a real attack the code is meant to stop.

describe("sanitizeExternalUrl", () => {
  it("allows normal http(s) links", () => {
    expect(sanitizeExternalUrl("https://maps.google.com/?q=sidi+bou+said")).toBe(
      "https://maps.google.com/?q=sidi+bou+said",
    );
    expect(sanitizeExternalUrl("http://example.com/")).toBe("http://example.com/");
  });

  it("blocks javascript: URLs (stored XSS)", () => {
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("JavaScript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("  javascript:alert(1)  ")).toBeNull();
  });

  it("blocks other script-bearing schemes", () => {
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeExternalUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeExternalUrl("file:///etc/passwd")).toBeNull();
  });

  it("returns null for empty or malformed input", () => {
    expect(sanitizeExternalUrl("")).toBeNull();
    expect(sanitizeExternalUrl("   ")).toBeNull();
    expect(sanitizeExternalUrl(null)).toBeNull();
    expect(sanitizeExternalUrl(undefined)).toBeNull();
    expect(sanitizeExternalUrl("not a url")).toBeNull();
  });
});

describe("escapePostgrestValue", () => {
  it("escapes double quotes so the value cannot break out of the filter", () => {
    expect(escapePostgrestValue('sidi"bou')).toBe('sidi\\"bou');
  });

  it("escapes backslashes before quotes", () => {
    expect(escapePostgrestValue("a\\b")).toBe("a\\\\b");
  });

  it("neutralises an attempt to inject an extra filter condition", () => {
    const attack = '",status.eq.pending,name.ilike."';
    const escaped = escapePostgrestValue(attack);
    // No unescaped quote remains, so the payload stays a literal search string.
    expect(escaped).not.toMatch(/(^|[^\\])"/);
  });

  it("caps length to avoid oversized queries", () => {
    expect(escapePostgrestValue("a".repeat(500))).toHaveLength(100);
    expect(escapePostgrestValue("abc", 2)).toBe("ab");
  });

  it("leaves ordinary search terms untouched", () => {
    expect(escapePostgrestValue("Sidi Bou Said")).toBe("Sidi Bou Said");
  });
});

describe("safeInternalPath", () => {
  it("allows same-site absolute paths", () => {
    expect(safeInternalPath("/submit")).toBe("/submit");
    expect(safeInternalPath("/destinations/123")).toBe("/destinations/123");
  });

  it("blocks protocol-relative open redirects", () => {
    expect(safeInternalPath("//evil.com")).toBe("/");
  });

  it("blocks absolute URLs to other origins", () => {
    expect(safeInternalPath("https://evil.com")).toBe("/");
    expect(safeInternalPath("http://evil.com")).toBe("/");
  });

  it("falls back to root for empty input", () => {
    expect(safeInternalPath(null)).toBe("/");
    expect(safeInternalPath(undefined)).toBe("/");
    expect(safeInternalPath("")).toBe("/");
  });
});

describe("validateImageUpload", () => {
  const makeFile = (type: string, size: number) =>
    ({ type, size, name: "photo.jpg" }) as File;

  it("accepts common image types and returns the matching extension", () => {
    expect(validateImageUpload(makeFile("image/jpeg", 1000))).toEqual({
      ok: true,
      extension: "jpg",
    });
    expect(validateImageUpload(makeFile("image/png", 1000))).toEqual({
      ok: true,
      extension: "png",
    });
    expect(validateImageUpload(makeFile("image/webp", 1000))).toEqual({
      ok: true,
      extension: "webp",
    });
  });

  it("rejects non-image types", () => {
    const result = validateImageUpload(makeFile("application/x-msdownload", 1000));
    expect(result.ok).toBe(false);
  });

  it("rejects scripts disguised by filename", () => {
    // The extension must come from the MIME type, never the filename.
    const result = validateImageUpload(makeFile("text/html", 1000));
    expect(result.ok).toBe(false);
  });

  it("rejects files over the size limit", () => {
    const result = validateImageUpload(makeFile("image/jpeg", MAX_IMAGE_BYTES + 1));
    expect(result.ok).toBe(false);
  });

  it("accepts a file exactly at the limit", () => {
    expect(validateImageUpload(makeFile("image/jpeg", MAX_IMAGE_BYTES)).ok).toBe(true);
  });
});
