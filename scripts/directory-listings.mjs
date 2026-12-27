/**
 * Where Ithihasam is listed outside its own site.
 *
 * Why this file exists, and why it is not just a comment block:
 *
 * Roughly half of ChatGPT's local-business citations come from third-party
 * directories rather than from a business's own website (Yext, 6.8M citations
 * over 1.6M local queries). Measured against our own keywords, "best plumber in
 * Thalassery" returned our QuickErala listing and not ithihasam.in. Directories
 * are not a side channel; for AI answers they are the main one.
 *
 * Search engines and assistants connect a site to its listings through the
 * `sameAs` property of the business's structured data. Ours was a list of
 * commented-out placeholders, so the live JSON-LD emitted no `sameAs` at all
 * and nothing tied ithihasam.in to any listing anywhere.
 *
 * Each entry needs a REAL, LIVE url. A guessed or hoped-for profile URL is
 * worse than an omission: `sameAs` pointing at a 404 is a claim that does not
 * check out, and the consistency check across listings is precisely what
 * decides whether an assistant will cite a business at all.
 *
 * To add a listing: claim the profile, make its name, address, phone and hours
 * match `site-data.mjs` EXACTLY, then paste the final URL here with
 * `verified: true`. Leave `verified: false` while a profile is unclaimed or its
 * details still disagree; only verified entries reach `sameAs`.
 */

/**
 * @typedef {object} DirectoryListing
 * @property {string} name      Directory name, for the maintenance report.
 * @property {string} url       The live profile URL. Empty until claimed.
 * @property {boolean} verified Whether the profile is claimed AND its details
 *                              match site-data.mjs. Only these are published.
 * @property {string} [note]    Why it matters, or what still needs doing.
 */

/** @type {DirectoryListing[]} */
export const directoryListings = [
  // --- Highest value: these feed AI assistants directly -------------------
  {
    name: "Google Business Profile",
    url: "",
    verified: false,
    note: "Feeds Gemini, Google AI Overviews and the local pack. The single highest-value listing. Needs every category, service, photo and the Q&A section filled in.",
  },
  {
    name: "Yelp",
    url: "",
    verified: false,
    note: "OpenAI signed a Yelp data deal in July 2026, so Yelp reviews and ratings now feed ChatGPT's local answers directly.",
  },
  {
    name: "Bing Places",
    url: "",
    verified: false,
    note: "Feeds Microsoft Copilot, and ChatGPT's browsing results lean on the Bing index.",
  },
  {
    name: "Apple Business Connect",
    url: "",
    verified: false,
    note: "Feeds Apple Maps and Siri. Free, and most Kerala competitors have not claimed it.",
  },

  // --- India and Kerala directories ---------------------------------------
  {
    name: "QuickErala",
    url: "",
    verified: false,
    note: "ALREADY LISTED and outranking our own site for 'best plumber in Thalassery'. The listing shows hours as 09:00-18:00 while the site says 08:00-20:00, and it disagrees on which districts we cover. Correcting it is the first thing to do here: inconsistent data across listings suppresses AI citation.",
  },
  {
    name: "Justdial",
    url: "",
    verified: false,
    note: "Ranks on page one for local service queries in tier-2 and tier-3 cities. Competitors with reviews here (IFB Care, 4.5 stars from 275) are the ones AI shortlists.",
  },
  {
    name: "Sulekha",
    url: "",
    verified: false,
    note: "Strongest vertical fit for home services. Competitor pages here are stale (the Kannur painting page was last updated ~2,600 days ago), so a current listing stands out.",
  },
  {
    name: "IndiaMART",
    url: "",
    verified: false,
    note: "Where construction material and supply queries land.",
  },
  {
    name: "Facebook Page",
    url: "",
    verified: false,
    note: "A mention source assistants read, and where Kerala customers check that a business is real.",
  },
  {
    name: "Instagram",
    url: "",
    verified: false,
    note: "Completed-work photos. Secondary for search, useful for trust.",
  },
];

/**
 * Profile URLs safe to publish in `sameAs`.
 *
 * Verified and non-empty only. An unclaimed profile contributes nothing, and a
 * broken one actively costs trust.
 */
export const verifiedListingUrls = directoryListings
  .filter((listing) => listing.verified && listing.url.trim())
  .map((listing) => listing.url.trim());

/** Listings still to claim or correct, for the build's reminder line. */
export const pendingListings = directoryListings.filter(
  (listing) => !listing.verified || !listing.url.trim(),
);
