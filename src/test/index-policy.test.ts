import { describe, expect, it } from "vitest";

import { indexPolicy, shouldIndex } from "../../scripts/index-policy.mjs";

describe("index policy", () => {
  it("keeps the home-service pages indexable", () => {
    // These are the site's best performers at a 20-50% contact rate. The
    // construction and design town pages were withdrawn deliberately; this
    // one must not follow by accident.
    expect(indexPolicy.localServicePages).toBe(true);
  });

  it("records the sections currently withdrawn", () => {
    // Not a judgement that they should be off, but a tripwire: flipping one
    // back should be a decision someone makes, not a silent edit.
    expect(indexPolicy.constructionTownPages).toBe(false);
    expect(indexPolicy.designTownPages).toBe(false);
  });

  it("keeps synonym pages out of the index", () => {
    // They canonicalise elsewhere, so asking Google to index them competes
    // with the page they point at.
    expect(shouldIndex({ canonicalOverride: "/primary-page" })).toBe(false);
  });

  it("honours an explicit noindex on a single route", () => {
    expect(shouldIndex({ noindex: true })).toBe(false);
  });

  it("indexes an ordinary page", () => {
    expect(shouldIndex({ path: "/construction/sand-supply" })).toBe(true);
  });

  it("follows the section flags", () => {
    // Read the flags rather than hardcoding true, so this test still means
    // something after someone flips one.
    expect(shouldIndex({ isConstructionTownPage: true })).toBe(
      indexPolicy.constructionTownPages,
    );
    expect(shouldIndex({ isDesignTownPage: true })).toBe(indexPolicy.designTownPages);
    expect(shouldIndex({ isLocalServicePage: true })).toBe(indexPolicy.localServicePages);
  });
});
