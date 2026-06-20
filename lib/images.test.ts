/* Run with: npm test  (Node's built-in test runner; Node >= 22 strips TS types).
 *
 * Regression guard for the "images show on laptop but not on mobile" bug:
 * every gallery/card/hero photo must be served from our OWN origin, not an
 * external CDN (images.unsplash.com is filtered/throttled on Iranian mobile
 * networks, so external image URLs render blank on real phones). These tests
 * fail loudly if anyone reintroduces a remote image URL into IMAGES, or points
 * IMAGES at a file that isn't actually committed under /public. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import path from "node:path";

import { IMAGES } from "./data.ts";

const entries = Object.entries(IMAGES);

test("IMAGES: there is at least one image and none are empty", () => {
  assert.ok(entries.length > 0, "IMAGES should not be empty");
  for (const [key, url] of entries) {
    assert.ok(typeof url === "string" && url.length > 0, `${key} must be a non-empty string`);
  }
});

test("IMAGES: every image is a same-origin, root-relative path (no external CDN)", () => {
  for (const [key, url] of entries) {
    assert.doesNotMatch(
      url,
      /^https?:\/\//i,
      `${key} points at an absolute/external URL (${url}); self-host it under /public instead`,
    );
    assert.match(
      url,
      /^\/images\//,
      `${key} must be a root-relative /images/... path (got ${url})`,
    );
  }
});

test("IMAGES: every referenced file actually exists under /public", () => {
  for (const [key, url] of entries) {
    const filePath = path.join(process.cwd(), "public", url);
    assert.ok(
      existsSync(filePath),
      `${key} -> ${url} is missing on disk at ${filePath}`,
    );
  }
});
