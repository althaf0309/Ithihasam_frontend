// Which sections of the site ask Google to index them.
//
// The site carries far more pages than Google indexes: 2,649 canonical URLs
// against roughly 1,500 indexed, a number that has not moved since August
// however many pages were added. Every page competes with the others for
// those slots, so the thin ones crowd out the ones that earn enquiries.
//
// Turning a section off here marks its pages noindex AND drops them from the
// sitemap, which have to agree: a noindex page listed in a sitemap tells
// Google two opposite things.
//
// Nothing is deleted. The pages stay, keep working, stay linked, and keep
// serving anyone who reaches them. Only the request to index is withdrawn,
// and flipping a flag back restores it.
//
// Change a flag, rebuild, then watch Indexing -> Pages in Search Console for
// 30 days. If the indexed count rises, the crowding was real.

export const indexPolicy = {
  // 864 construction pages, one per category per town. Measured 75-90%
  // similar to each other; the dashboard shows 1-3 views each over 30 days.
  // The district and category pages above them are the ones that rank.
  //
  // Withdrawn 2026-12-13. The indexed count had not moved from ~1,518 since
  // August across 1,600 added pages, so these were competing with the pages
  // that earn enquiries rather than adding to them.
  constructionTownPages: false,

  // 576 design, interior and decoration pages, same shape. Near-zero traffic
  // across every category. Withdrawn 2026-12-13 for the same reason.
  designTownPages: false,

  // 1,028 home-service landing pages (electrician-thalassery and so on).
  // These are the site's best performers: 20-50% contact rate. Leave on.
  localServicePages: true,

  // The 248 synonym pages already canonicalise elsewhere and are excluded
  // from sitemaps regardless; this covers the robots tag too.
  synonymPages: false,
};

/**
 * True when a route should ask to be indexed.
 *
 * Returns the decision rather than mutating the route, so the sitemap and the
 * robots tag can both consult it and cannot disagree.
 */
export function shouldIndex(route) {
  if (route.noindex) return false;
  if (route.canonicalOverride) return indexPolicy.synonymPages;

  if (route.isConstructionTownPage) return indexPolicy.constructionTownPages;
  if (route.isDesignTownPage) return indexPolicy.designTownPages;
  if (route.isLocalServicePage) return indexPolicy.localServicePages;

  return true;
}

/** A short line for the build log, so the policy is visible on every build. */
export function policySummary() {
  const off = Object.entries(indexPolicy)
    .filter(([, on]) => !on)
    .map(([name]) => name);

  return off.length
    ? `index policy: ${off.join(", ")} set to noindex`
    : "index policy: every section indexable";
}
