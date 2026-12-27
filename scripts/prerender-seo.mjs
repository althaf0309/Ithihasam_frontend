// Prerenders static HTML + JSON-LD for every crawlable route, and emits a
// sitemap.xml whose URLs exactly match the canonicals it writes.
//
// Why prerender at all: answer engines (GPTBot, PerplexityBot, ClaudeBot, CCBot)
// and social preview fetchers largely do not execute JavaScript. Without this,
// every route serves an empty <div id="root"> and a generic title.

import fs from "node:fs";
import path from "node:path";

import {
  siteUrl,
  businessName,
  businessPhone,
  businessPhonePlain,
  businessEmail,
  businessStreet,
  businessLocality,
  businessRegion,
  businessPostalCode,
  businessAddress,
  serviceAreas,
  areaCoverageLine,
  services,
  servicesBySlug,
  localTemplates,
  duplicateTemplateCanonicals,
  newsArticles,
  districtLandings,
  serviceBundles,
  businessGeo,
  businessSameAs,
} from "./site-data.mjs";
import { rentalRoutes, rentalSummary } from "./rental-routes.mjs";
import { constructionRoutes, constructionSummary } from "./construction-routes.mjs";
import { constructionCategories, constructionDistricts } from "./construction-data.mjs";
import { policySummary, shouldIndex } from "./index-policy.mjs";
import { designCategories } from "./design-data.mjs";
import { allTowns } from "./construction-towns.mjs";
import { rentalCities, rentalCatalogue, rentalPackages } from "./rental-data.mjs";
import {
  directoryListings,
  pendingListings,
  verifiedListingUrls,
} from "./directory-listings.mjs";
import { symptomFaqCoverage, symptomFaqsFor } from "./symptom-faqs.mjs";
import { priceLines, priceOffer, pricingCoverage } from "./pricing-data.mjs";

// The districts marketed as separate service areas. Mirrors serviceDistricts in
// src/lib/service-areas.ts; check-seo-data.mjs fails the build if they diverge.
const HEADLINE_DISTRICTS = [
  { slug: "kannur", name: "Kannur" },
  { slug: "thrissur", name: "Thrissur" },
  { slug: "ernakulam", name: "Ernakulam" },
];

const distDir = path.resolve("dist");
const shellPath = path.join(distDir, "index.html");
const buildDate = new Date().toISOString().slice(0, 10);

/**
 * Trims a title or description to a length Google will not truncate, cutting
 * at a word boundary rather than mid-word.
 *
 * 973 titles ran over 60 characters and 1,851 descriptions over 160, the worst
 * at 88 and 239. A truncated title loses the brand suffix and a truncated
 * description loses the call to action, which is where the click is won.
 *
 * The " | Ithihasam" suffix is preserved when one is present: dropping the
 * brand is worse than dropping a district name.
 */
function clampMeta(value, limit, { keepSuffix = null } = {}) {
  if (!value) return value;

  const text = String(value).trim();
  if (text.length <= limit) return text;

  if (keepSuffix && text.endsWith(keepSuffix)) {
    const body = text.slice(0, -keepSuffix.length).trim();
    const room = limit - keepSuffix.length;

    if (room > 12) {
      const cut = body.slice(0, room);
      const at = cut.lastIndexOf(" ");
      let trimmed = (at > 12 ? cut.slice(0, at) : cut).replace(/[,\s.–—-]+$/, "");

      // Cutting at a word boundary can leave a dangling preposition, which
      // produced 18 titles reading "Architecture & Building Planning in |
      // Ithihasam". Drop a trailing joining word rather than publish that.
      trimmed = trimmed.replace(/\s+(in|and|for|to|with|at|across|of|the|a|an|&)$/i, "");

      // If the place name was lost entirely the title is no longer specific,
      // so fall back to the untrimmed body: a slightly long title that reads
      // correctly beats a short one that does not.
      if (!trimmed || trimmed.length < 12) return text;

      return trimmed + keepSuffix;
    }
  }

  const cut = text.slice(0, limit);
  const at = cut.lastIndexOf(" ");
  return (at > 20 ? cut.slice(0, at) : cut).replace(/[,\s.–—-]+$/, "");
}

/**
 * A wa.me link carrying the enquiry, matching src/lib/whatsapp.ts.
 *
 * The prerendered HTML is what a visitor sees before React mounts and what a
 * crawler indexes, so a bare link here would still open an empty chat for
 * anyone who tapped before hydration.
 *
 * Both languages are sent because whoever answers may not be the person who
 * set the page language.
 */
function whatsappHref(route, phonePlain) {
  const service = route.serviceName;
  const place = route.areaName;
  // The Malayalam sentence uses the Malayalam category name where one exists,
  // so it does not read as half-translated. Falls back to the English name.
  const serviceMl = route.serviceNameMl ?? service;

  const malayalam = serviceMl && place
    ? `എനിക്ക് ${place}-ൽ ${serviceMl} വേണം.`
    : serviceMl
      ? `എനിക്ക് ${serviceMl} സംബന്ധിച്ച് അന്വേഷിക്കണം.`
      : "എനിക്ക് ഇത്തിഹാസത്തിന്റെ സേവനങ്ങളെക്കുറിച്ച് അറിയണം.";

  const english = service && place
    ? `I need ${service} in ${place}.`
    : service
      ? `I would like to enquire about ${service}.`
      : "I would like to know more about Ithihasam services.";

  const lines = [malayalam, english];
  if (route.path && route.path !== "/") lines.push("", `(ithihasam.in${route.path})`);

  // api.whatsapp.com/send rather than wa.me: both work in the mobile app, but
  // wa.me frequently drops ?text= on WhatsApp Web and the desktop client, so
  // the chat opened empty even though the link was correct.
  const text = lines.join(String.fromCharCode(10));
  const number = phonePlain.replace("+", "");
  // A plain "&" here: the caller passes this through escapeHtml, which turns
  // it into &amp;. Writing &amp; here produced &amp;amp; and the text param
  // was lost.
  return `https://api.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(text)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stripManagedHead(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][^>]*>/i, "")
    .replace(/<meta\s+name=["']author["'][^>]*>/i, "")
    .replace(/<meta\s+name=["']robots["'][^>]*>/i, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*>/i, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, "");
}

// ---------------------------------------------------------------- routes

function serviceRoutes() {
  return services.map((service) => ({
    path: `/services/${service.slug}`,
    title: service.title,
    description: service.description,
    h1: service.name,
    serviceName: service.name,
    intro: service.intro,
    items: service.items,
    // Only roofing-fabrication defines these. Every other service leaves it
    // undefined and renders exactly as before.
    itemGroups: service.itemGroups,
    brands: service.brands,
    faqs: service.faqs,
    image: `/og/${service.slug}.jpg`,
    priority: "0.9",
    districtLinksFor: service.slug,
    breadcrumbs: [["Home", "/"], ["Services", "/services"], [service.name, `/services/${service.slug}`]],
  }));
}

const areaBySlug = Object.fromEntries(serviceAreas.map((area) => [area.slug, area]));

/**
 * Conditions that genuinely change how a job is done in a given place.
 *
 * Keyed off facts already recorded per area, so this is description rather than
 * invention: a coastal town really does corrode fittings faster, and a town of
 * hotels really does need work scheduled around guests.
 */
function localConditions(area) {
  const focus = area.localityFocus ?? "";
  const notes = [];

  if (/coastal|beachside|riverside/.test(focus)) {
    notes.push(
      "Salt-laden air near the coast corrodes switchboards, fan mountings, taps, and grills far faster than inland. Technicians carry corrosion-resistant fittings and check earthing more closely here.",
    );
  }
  if (/hotel|guest house|visitor/.test(focus)) {
    notes.push(
      "Guest houses and hotels need work scheduled around occupancy, so early-morning and between-checkout slots are common, and jobs are staged room by room rather than closing a floor.",
    );
  }
  if (/IT-|apartment|flat|high-rise|gated/.test(focus)) {
    notes.push(
      "Apartment and gated-community work needs association permission, service-lift booking, and a time window agreed with security. Sharing your block and flat number when booking avoids a wasted visit.",
    );
  }
  if (/industrial|trade-town|warehouse|godown|highway/.test(focus)) {
    notes.push(
      "Commercial and light-industrial properties here often need heavier-duty fittings and three-phase work, which is quoted separately from domestic jobs.",
    );
  }
  if (/hill|estate|damp/.test(focus)) {
    notes.push(
      "Higher rainfall and persistent damp in this belt bring recurring roof leaks, wall seepage, and electrical earthing faults, so inspections look at the cause rather than only the visible symptom.",
    );
  }
  if (/heritage/.test(focus)) {
    notes.push(
      "Older and heritage properties often have legacy wiring and non-standard fittings. Work is quoted after a site check, because replacements rarely match off-the-shelf sizes.",
    );
  }

  if (!notes.length) {
    notes.push(
      "Most properties here are independent houses and small commercial units, so access is straightforward and same-day visits are easier to arrange than in high-rise areas.",
    );
  }

  return notes;
}

function localRoutes() {
  const routes = [];

  for (const [prefix, serviceName, parentSlug, jobs] of localTemplates) {
    for (const area of serviceAreas) {
      const parent = servicesBySlug[parentSlug];
      const primaryPrefix = duplicateTemplateCanonicals[prefix];
      const lower = serviceName.toLowerCase();

      const neighbours = (area.nearbySlugs ?? [])
        .map((slug) => areaBySlug[slug])
        .filter(Boolean);

      routes.push({
        path: `/${prefix}-${area.slug}`,
        // The parent service's grouped sub-services, on the location page too.
        // Without this a visitor searching "gate fabrication Thalassery" lands
        // on a page that never mentions gates by name, while the Kerala-wide
        // page lists all nine trades. Only services that define itemGroups are
        // affected, and synonym pages are excluded because they canonicalise
        // elsewhere and do not need the extra weight.
        itemGroups: primaryPrefix ? undefined : parent?.itemGroups,
        // Synonym pages keep their URL but point at the primary page, so the site
        // does not publish ~90 near-identical pages as independent candidates.
        canonicalOverride: primaryPrefix ? `/${primaryPrefix}-${area.slug}` : undefined,
        isLocalServicePage: true,
        // Which pricing entry applies. A synonym page resolves to its primary
        // so the two cannot show different figures for the same work.
        pricePrefix: primaryPrefix ?? prefix,
        title: `${serviceName} in ${area.name} | Ithihasam`,
        description: `Book ${lower} in ${area.name} with Ithihasam. Doorstep support for ${jobs.slice(0, 3).join(", ")} across ${area.district}.`,
        h1: `${serviceName} in ${area.name}`,
        serviceName,
        areaName: area.name,
        district: area.district,
        // The intro leads with what is specific to this town rather than the
        // same sentence with a name swapped. Sibling pages previously shared
        // ~98% of their words, which is what Google treats as scaled duplicate
        // content; the per-area facts below are what make them distinct.
        intro:
          `Ithihasam books ${lower} across ${area.name}, covering ${area.localityFocus ?? "everyday household maintenance"}. ` +
          `Local work is mostly ${area.propertyMix ?? "homes and small commercial units"}.`,
        items: jobs,
        brands: parent?.brands,
        image: `/og/${parentSlug}.jpg`,
        priority: primaryPrefix ? "0.4" : "0.7",
        parentServicePath: `/services/${parentSlug}`,
        localConditions: localConditions(area),
        neighbours: neighbours.map((n) => [
          `${serviceName} in ${n.name}`,
          `/${primaryPrefix ?? prefix}-${n.slug}`,
        ]),
        areaHubPath: `/locations/${area.slug}`,
        breadcrumbs: [["Home", "/"], ["Services", "/services"], [parent?.name ?? serviceName, `/services/${parentSlug}`], [`${serviceName} in ${area.name}`, `/${prefix}-${area.slug}`]],
        // Symptom questions first, then the location and booking ones.
        //
        // Two of the generic four were identical on all 2,891 local pages and
        // the other two only swapped a town name, so sibling pages measured
        // 72% similar and Search Console reported 555 of them as "Duplicate,
        // Google chose different canonical". These answers are about the fault
        // rather than the town, which is what makes the pages distinct, and
        // the questions are the phrases customers actually type — the job
        // strings were already on the page as bullets, where nothing matched a
        // question and nothing answered it.
        //
        // A synonym page canonicalises to its primary and does not publish
        // FAQPage markup, so it does not need the extra weight in its HTML.
        faqs: [
          ...(primaryPrefix ? [] : symptomFaqsFor(prefix, area.slug)),
          [
            `What makes ${lower} in ${area.name} different?`,
            `Work in ${area.name} is shaped by the local property mix: ${area.propertyMix ?? "mostly independent homes"}. ${localConditions(area)[0]}`,
          ],
          [
            `Which areas near ${area.name} are also covered?`,
            neighbours.length
              ? `Besides ${area.name}, the same team covers ${neighbours.map((n) => n.name).join(", ")}, so a technician routed to one can often reach the others the same day.`
              : `Ithihasam covers ${area.name} and nearby localities across ${area.district}, subject to technician availability.`,
          ],
          ["How do I book?", `Use the website enquiry form, WhatsApp, or call ${businessPhone}. Share the service needed, location, and preferred date.`],
          ["Do you charge a visit fee?", "Visit and inspection charges depend on the job type and distance. Any charge is confirmed with you before a technician is scheduled."],
        ],
      });
    }
  }

  return routes;
}

function locationRoutes() {
  const landingByArea = Object.fromEntries(districtLandings.map((entry) => [entry.areaSlug, entry]));

  return serviceAreas.map((area) => ({
    path: `/locations/${area.slug}`,
    // The three district areas also have a short landing page (/kochi and
    // friends). That is the URL marketing uses, so it wins the canonical and
    // this page defers to it rather than competing for the same query.
    canonicalOverride: landingByArea[area.slug] ? `/${landingByArea[area.slug].slug}` : undefined,
    // Kept under 60 characters so Google does not truncate it in the SERP.
    title: `Home Maintenance in ${area.name} | Ithihasam`,
    description: `Book electrical, plumbing, painting, appliance servicing, carpentry, roofing, deep cleaning, pest control, and smart home setup in ${area.name}, ${area.district}.`,
    h1: `Home services in ${area.name}`,
    areaName: area.name,
    district: area.district,
    intro: `Ithihasam provides electrical, plumbing, painting, appliance servicing, carpentry, roofing, deep cleaning, pest control, and smart home setup in ${area.name}. Customers searching for an electrician, plumber, painter, AC technician, or pest control team in ${area.name} can use one booking flow for multiple home maintenance needs.`,
    items: services.map((service) => service.name),
    // Listing the services as text left these pages with four internal links.
    // Linking each one gives the visitor a route to their service in their
    // town, and passes authority down to the page that can actually rank.
    districtServiceLinks: [
      ...services.map((service) => [`${service.name} in ${area.name}`, `/${service.slug}-${area.slug}`]),
      // The 36 local templates (ac-repair, tv-repair, geyser-repair and the
      // rest) had no internal link anywhere on the site: a crawl from the
      // homepage reached none of them, so 738 landing pages were sitemap-only.
      // Synonym prefixes are skipped because they canonicalise to a primary
      // and do not need the link equity.
      ...localTemplates
        .filter(([prefix]) => !duplicateTemplateCanonicals[prefix])
        .map(([prefix, templateName]) => [
          `${templateName} in ${area.name}`,
          `/${prefix}-${area.slug}`,
        ]),
    ].filter(
      // A template prefix can equal a service slug, which would emit the same
      // href twice.
      ([, href], index, all) => all.findIndex(([, other]) => other === href) === index,
    ),
    image: "/og/default.jpg",
    priority: "0.85",
    isLocation: true,
    breadcrumbs: [["Home", "/"], ["Service areas", "/services"], [area.name, `/locations/${area.slug}`]],
    faqs: [
      [`Which home services are available in ${area.name}?`, `All eight Ithihasam categories are bookable in ${area.name}: electrical and plumbing, painting, appliance servicing, carpentry, roofing and fabrication, deep cleaning, pest control, and smart home setup.`],
      [`How quickly can a technician reach ${area.name}?`, `Response time depends on the service type and technician availability on the day. Urgent electrical, plumbing, and appliance faults are prioritised.`],
      ["How do I book?", `Call or WhatsApp ${businessPhone}, or submit the booking form with your service, exact location in ${area.name}, and preferred date.`],
      // Area-specific questions. These differ per town because the property
      // mix and local conditions differ, which is what makes 35 location
      // pages distinct rather than one page with the name swapped.
      [`What kind of properties do you work on in ${area.name}?`, `Mostly ${area.propertyMix ?? "homes and small commercial units"}. Access, parking and permissions vary by property type, so mentioning yours when booking helps the team arrive prepared.`],
      [`Is there a visit charge in ${area.name}?`, `Visit and inspection charges depend on the job type and the distance from our Thalassery base. Any charge is confirmed with you before a technician is scheduled, never added afterwards.`],
      [`Do you work weekends in ${area.name}?`, `Yes. Ithihasam operates seven days a week, 8:00 to 20:00. Weekend slots fill earlier, so booking a day or two ahead helps for non-urgent work.`],
      [`Can I book several services in one visit to ${area.name}?`, `Yes, and it is usually cheaper than separate visits. Because Ithihasam covers trades, cleaning and appliance work with one team, jobs that would normally need several vendors can be scheduled together.`],
    ],
  }));
}

function newsRoutes() {
  return newsArticles.map((article) => ({
    path: `/news/${article.slug}`,
    title: `${article.title} | Ithihasam News`,
    description: article.excerpt,
    h1: article.title,
    intro: article.excerpt,
    image: article.image,
    priority: "0.6",
    isArticle: true,
    articleType: "NewsArticle",
    publishedAt: article.date,
    section: article.category,
    breadcrumbs: [["Home", "/"], ["News", "/news"], [article.title, `/news/${article.slug}`]],
  }));
}

/**
 * Blog posts live in the database, so the build asks the API for them.
 *
 * Without this the blog is invisible to anything that does not run JavaScript:
 * no prerendered text, no BlogPosting markup, and no sitemap entry. If the API
 * is unreachable the build continues and simply skips them, so a backend outage
 * cannot break a deploy.
 */
async function blogRoutes() {
  const apiBase = (process.env.SEO_API_BASE_URL || process.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  if (!apiBase) {
    console.warn("  ! SEO_API_BASE_URL not set — skipping blog prerender. Blog posts will not be in sitemap.xml.");
    return [];
  }

  try {
    const response = await fetch(`${apiBase}/blog/`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const posts = await response.json();
    if (!Array.isArray(posts)) throw new Error("expected an array of posts");

    return posts.map((post) => ({
      path: `/blog/${post.slug}`,
      title: post.meta_title || `${post.title} | Ithihasam Blog`,
      description: post.meta_description || post.excerpt || "",
      h1: post.title,
      intro: post.excerpt || "",
      image: "/og/blog.jpg",
      priority: "0.7",
      isArticle: true,
      articleType: "BlogPosting",
      publishedAt: post.published_at,
      author: post.author_name,
      section: post.category,
      breadcrumbs: [["Home", "/"], ["Blog", "/blog"], [post.title, `/blog/${post.slug}`]],
    }));
  } catch (error) {
    console.warn(`  ! Could not fetch blog posts (${error.message}). Skipping blog prerender.`);
    return [];
  }
}


/**
 * Short district landing pages: /kochi, /thrissur, /kannur.
 *
 * These take the district-level intent ("home services Kochi") that the
 * per-service local pages are too narrow for. They are the canonical district
 * page; the matching /locations/<slug> points its canonical here.
 */
function districtLandingRoutes() {
  return districtLandings.map((entry) => ({
    path: `/${entry.slug}`,
    title: `Home Maintenance in ${entry.name} | Ithihasam`,
    description: `Book trusted home maintenance in ${entry.name}. Electricians, plumbers, painters, AC and appliance repair, carpentry, deep cleaning, pest control, and CCTV installation across ${entry.district}.`,
    h1: `Home Maintenance Services in ${entry.name}`,
    areaName: entry.name,
    district: entry.district,
    intro: `Ithihasam coordinates verified electricians, plumbers, painters, carpenters, appliance technicians, cleaners, pest control teams, and smart home installers across ${entry.name} and ${entry.district}. One booking flow covers homes, apartments, shops, and offices.`,
    items: services.map((service) => service.name),
    image: "/og/default.jpg",
    priority: "0.95",
    isLocation: true,
    districtTowns: entry.towns,
    // Only three internal links before this: nav, breadcrumb and the form.
    // A hub page that links nowhere passes no authority to the pages below it.
    districtServiceLinks: services.map((service) => [
      `${service.name} in ${entry.name}`,
      `/${service.slug}-${entry.areaSlug}`,
    ]),
    districtTownLinks: entry.towns.map((town) => [
      `Home services in ${town}`,
      `/locations/${town.toLowerCase().replace(/\s+/g, "-")}`,
    ]),
    districtAreaSlug: entry.areaSlug,
    breadcrumbs: [["Home", "/"], [entry.name, `/${entry.slug}`]],
    faqs: [
      [`Does Ithihasam provide home services in ${entry.name}?`, `Yes. All eight Ithihasam categories are bookable across ${entry.name} and ${entry.district}: electrical and plumbing, painting, appliance servicing, carpentry, roofing and fabrication, deep cleaning, pest control, and smart home setup.`],
      [`Which towns in ${entry.district} are covered?`, `${entry.towns.join(", ")}, and nearby localities, subject to technician availability on the day.`],
      [`How do I book a technician in ${entry.name}?`, `Call or WhatsApp ${businessPhone}, or submit the booking form with your service, exact location in ${entry.name}, and preferred date.`],
      [`Is there a visit charge in ${entry.name}?`, "Visit and inspection charges depend on the job type and distance, and are confirmed with you before a technician is scheduled."],
    ],
  }));
}

function staticRoutes() {
  const serviceNames = services.map((service) => service.name);

  return [
    {
      path: "/",
      title: "Ithihasam | Home Maintenance Services in Kannur, Kerala",
      description: `Book trusted home maintenance in Kannur with Ithihasam: electricians, plumbers, painters, appliance repair, carpentry, roofing, deep cleaning, pest control, and smart home setup. Call ${businessPhone}.`,
      h1: "Home maintenance services in Kannur",
      intro: `Ithihasam is a home maintenance service based in ${businessLocality}, ${businessRegion}. We coordinate verified electricians, plumbers, painters, carpenters, appliance technicians, cleaners, pest control teams, and smart home installers for homes, apartments, shops, and offices across ${areaCoverageLine}.`,
      items: serviceNames,
      image: "/og/default.jpg",
      priority: "1.0",
      isHome: true,
      // The prerendered homepage previously linked only to location pages, so
      // a crawler that does not run JavaScript never reached /services or
      // /construction — the header nav only exists after React mounts. A crawl
      // from the homepage plateaued at 364 of 2,759 pages, leaving 87% of the
      // site sitemap-only. These links open the path to every section.
      sectionLinks: [
        ["All home maintenance services", "/services"],
        ["Construction materials and building services", "/construction"],
        ["Furniture and appliance rental", "/rentals"],
        ["About Ithihasam", "/about"],
        ["Contact us", "/contact"],
        ["Blog", "/blog"],
        ["News", "/news"],
        // The three district landing pages. These are the marketing URLs and
        // win the canonical over /locations/<area>, so they need a link.
        ...districtLandings.map((landing) => [`Services in ${landing.name}`, `/${landing.slug}`]),
        // Every category hub, so the crawl reaches each section's subtree in
        // two hops from the homepage rather than not at all.
        ...[...constructionCategories, ...designCategories].map((category) => [
          category.name,
          `/construction/${category.slug}`,
        ]),
      ],
      breadcrumbs: [["Home", "/"]],
      faqs: [
        ["How do I book a service?", "You can book through the website form, call us directly, or message us on WhatsApp. We confirm your booking and coordinate a technician for your area."],
        ["Are your professionals verified?", "Yes. Professionals go through background checks, skill assessment, and onboarding before joining the Ithihasam network."],
        ["Which areas do you cover?", `We currently serve ${areaCoverageLine}, all within Kannur district and neighbouring Kozhikode and Mahe.`],
        ["Do you offer warranties on services?", "Many services come with workmanship support and a service warranty, depending on the type of work completed. The applicable terms are confirmed in your quote."],
        ["What are your working hours?", "We operate throughout the week, and urgent home-service requests are prioritised as quickly as technician availability allows."],
        ["How is pricing decided?", "Pricing is quoted per job after the scope is understood. Rates and any visit charge are confirmed with you before work begins, with no hidden charges."],
      ],
    },
    {
      path: "/services",
      title: "All Home Maintenance Services in Kannur | Ithihasam",
      description: "Explore every Ithihasam service: electrical, plumbing, painting, appliance servicing, carpentry, roofing and fabrication, deep cleaning, pest control, and smart home setup across Kannur district.",
      h1: "Home maintenance services for everyday residential needs",
      intro: `Browse every Ithihasam service in one place and choose the right support for repairs, upgrades, cleaning, fabrication, and smart home work across ${areaCoverageLine}.`,
      items: serviceNames,
      // The fabrication trades are listed here too, so the services index
      // names them. Without this the page lists "Roofing and Fabrication" and
      // never mentions welding, shutters or glass, which are what people
      // actually search for.
      itemGroups: servicesBySlug["roofing-fabrication"]?.itemGroups,
      image: "/og/default.jpg",
      priority: "0.95",
      isServiceIndex: true,
      breadcrumbs: [["Home", "/"], ["Services", "/services"]],
    },
    {
      path: "/about",
      title: "About Ithihasam | Trusted Home Maintenance in Kannur",
      description: "Learn about Ithihasam, our mission, service standards, local focus in Kannur district, and how we connect households with trusted home maintenance professionals.",
      h1: "Building trust in home services, one booking at a time",
      intro: "Ithihasam was built to make home maintenance simpler, faster, and more dependable for everyday households. Instead of searching separately for electricians, plumbers, painters, appliance technicians, carpenters, cleaning teams, or smart home installers, we bring trusted services into one platform.",
      items: [
        "Background-checked and trained service partners",
        "Clear job scope and pricing discussion before work starts",
        "Call and WhatsApp coordination for faster scheduling",
        "Support for homes, apartments, shops, offices, and rental properties",
      ],
      image: "/og/default.jpg",
      priority: "0.8",
      isAbout: true,
      breadcrumbs: [["Home", "/"], ["About", "/about"]],
    },
    {
      path: "/contact",
      title: "Contact Ithihasam | Call, WhatsApp, Address and Booking",
      description: `Contact Ithihasam for home maintenance bookings in Kannur. Call ${businessPhone}, message on WhatsApp, email ${businessEmail}, or visit our ${businessLocality} office.`,
      h1: "Reach us for bookings, support, and service enquiries",
      intro: `Call, WhatsApp, email, or submit the booking form and our team will help coordinate the right home service for your requirement. Our office is at ${businessAddress}.`,
      items: [
        `Phone: ${businessPhone}`,
        `WhatsApp: ${businessPhone}`,
        `Email: ${businessEmail}`,
        `Office: ${businessAddress}`,
      ],
      image: "/og/default.jpg",
      priority: "0.9",
      isContact: true,
      breadcrumbs: [["Home", "/"], ["Contact", "/contact"]],
      faqs: [
        ["What is the Ithihasam phone number?", `You can reach Ithihasam on ${businessPhone} for bookings, availability, and pricing questions.`],
        ["Where is the Ithihasam office?", `Our office is at ${businessAddress}, ${businessRegion}.`],
        ["Can I book on WhatsApp?", `Yes. Message ${businessPhone} on WhatsApp with your service, location, and preferred date.`],
      ],
    },
    {
      path: "/blog",
      title: "Ithihasam Blog | Home Maintenance Tips for Kannur",
      description: "Read Ithihasam articles on home maintenance, electrical work, plumbing, painting, appliance repair, cleaning, pest control, and smart home services in Kannur.",
      h1: "Home maintenance blog for Kannur",
      intro: "Practical guides and maintenance advice from the Ithihasam team, written for households in Kannur district: what to check before a repair visit, what a job should cost, and how to keep appliances and interiors in good condition.",
      image: "/og/blog.jpg",
      priority: "0.85",
      isBlogIndex: true,
      breadcrumbs: [["Home", "/"], ["Blog", "/blog"]],
    },
    {
      path: "/news",
      title: "Ithihasam News and Service Updates",
      description: "Latest Ithihasam news, service expansion updates, community initiatives, and training stories connected to home maintenance services in Kerala.",
      h1: "Ithihasam news and home service updates",
      intro: "Company updates, service coverage changes, community initiatives, and technician training news from Ithihasam.",
      image: "/og/default.jpg",
      priority: "0.7",
      breadcrumbs: [["Home", "/"], ["News", "/news"]],
    },
    {
      path: "/privacy-policy",
      title: "Privacy Policy | Ithihasam",
      description: "How Ithihasam collects, uses, stores, and protects booking, contact, WhatsApp, and website information.",
      h1: "How Ithihasam collects and uses your information",
      intro: "This policy explains what data we collect through our website, booking forms, calls, WhatsApp, and email, and how we use that information to deliver services.",
      image: "/og/default.jpg",
      priority: "0.3",
      breadcrumbs: [["Home", "/"], ["Privacy Policy", "/privacy-policy"]],
    },
    {
      path: "/terms-and-conditions",
      title: "Terms & Conditions | Ithihasam",
      description: "Ithihasam terms for website usage, service bookings, pricing, cancellations, warranties, and customer responsibilities.",
      h1: "Terms and conditions for Ithihasam services",
      intro: "These terms cover website usage, service bookings, pricing, cancellations, warranties, and customer responsibilities when booking Ithihasam home maintenance services.",
      image: "/og/default.jpg",
      priority: "0.3",
      breadcrumbs: [["Home", "/"], ["Terms & Conditions", "/terms-and-conditions"]],
    },
  ];
}

// ---------------------------------------------------------------- head

function headFor(route) {
  const canonical = `${siteUrl}${route.canonicalOverride ?? route.path}`;
  const image = `${siteUrl}${route.image ?? "/og/default.jpg"}`;

  // Only the homepage renders the hero carousel, so only the homepage preloads
  // it. Preloading on all 509 pages would download an unused image everywhere.
  const heroPreload = route.isHome
    ? `
    <link rel="preload" as="image" type="image/webp" href="/og/banner-electrical-1920.webp" fetchpriority="high" media="(min-width: 768px)">` +
      `
    <link rel="preload" as="image" type="image/webp" href="/og/banner-electrical-640.webp" fetchpriority="high" media="(max-width: 767px)">`
    : "";

  return `${heroPreload}
    <title>${escapeHtml(route.title)}</title>
    <meta name="description" content="${escapeHtml(route.description)}">
    <meta name="author" content="Ithihasam">
    <meta name="robots" content="${shouldIndex(route) ? "index, follow, max-image-preview:large, max-snippet:-1" : "noindex, follow"}">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:type" content="${route.isArticle ? "article" : "website"}">
    <meta property="og:locale" content="en_IN">
    <meta property="og:site_name" content="Ithihasam">${
      route.publishedAt ? `\n    <meta property="article:published_time" content="${escapeHtml(route.publishedAt)}">` : ""
    }${route.section ? `\n    <meta property="article:section" content="${escapeHtml(route.section)}">` : ""}
    <meta property="og:title" content="${escapeHtml(route.title)}">
    <meta property="og:description" content="${escapeHtml(route.description)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <meta property="og:image" content="${escapeHtml(image)}">
    <meta property="og:image:width" content="1920">
    <meta property="og:image:height" content="800">
    <meta property="og:image:alt" content="${escapeHtml(route.h1)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(route.title)}">
    <meta name="twitter:description" content="${escapeHtml(route.description)}">
    <meta name="twitter:image" content="${escapeHtml(image)}">`;
}

// ---------------------------------------------------------------- JSON-LD

const organizationNode = {
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: businessName,
  url: siteUrl,
  email: businessEmail,
  telephone: businessPhonePlain,
  logo: { "@type": "ImageObject", url: `${siteUrl}/ithihasa-logo.jpeg` },
};

const localBusinessNode = {
  "@type": "HomeAndConstructionBusiness",
  "@id": `${siteUrl}/#business`,
  name: businessName,
  url: siteUrl,
  image: `${siteUrl}/og/default.jpg`,
  logo: `${siteUrl}/ithihasa-logo.jpeg`,
  telephone: businessPhonePlain,
  email: businessEmail,
  priceRange: "₹₹",
  geo: { "@type": "GeoCoordinates", latitude: businessGeo.latitude, longitude: businessGeo.longitude },
  // Only populated once the profiles are live and their NAP matches this file.
  ...(businessSameAs.length ? { sameAs: businessSameAs } : {}),
  currenciesAccepted: "INR",
  parentOrganization: { "@id": `${siteUrl}/#organization` },
  address: {
    "@type": "PostalAddress",
    streetAddress: businessStreet,
    addressLocality: businessLocality,
    addressRegion: businessRegion,
    postalCode: businessPostalCode,
    addressCountry: "IN",
  },
  areaServed: serviceAreas.map((area) => ({
    "@type": "City",
    name: area.name,
    containedInPlace: { "@type": "AdministrativeArea", name: area.district },
  })),
  contactPoint: {
    "@type": "ContactPoint",
    telephone: businessPhonePlain,
    contactType: "customer service",
    areaServed: "IN",
    availableLanguage: ["en", "ml"],
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "20:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Home maintenance services",
    itemListElement: services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.name, url: `${siteUrl}/services/${service.slug}` },
    })),
  },
};

const websiteNode = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: "Ithihasam",
  inLanguage: "en-IN",
  publisher: { "@id": `${siteUrl}/#organization` },
};

function jsonLd(route) {
  const canonical = `${siteUrl}${route.canonicalOverride ?? route.path}`;
  const graph = [organizationNode, websiteNode, localBusinessNode];

  if (route.breadcrumbs?.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonical}#breadcrumb`,
      itemListElement: route.breadcrumbs.map(([name, itemPath], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: `${siteUrl}${itemPath}`,
      })),
    });
  }

  if (route.serviceName) {
    graph.push({
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: route.serviceName,
      description: route.description,
      provider: { "@id": `${siteUrl}/#business` },
      serviceType: route.serviceName,
      areaServed: route.areaName
        ? [{ "@type": "City", name: route.areaName }, { "@type": "AdministrativeArea", name: route.district ?? "Kannur district" }]
        : serviceAreas.map((area) => ({ "@type": "City", name: area.name })),
      // Only emitted when a real range has been supplied. priceOffer reads the
      // same source as the visible price block and returns null in the same
      // cases, so the markup cannot claim a price the page does not show.
      ...(route.pricePrefix && priceOffer(route.pricePrefix)
        ? { offers: { ...priceOffer(route.pricePrefix), url: canonical } }
        : {}),
      ...(route.items?.length
        ? {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: route.serviceName,
              itemListElement: route.items.map((item) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: item },
              })),
            },
          }
        : {}),
    });
  }

  if (route.isServiceIndex) {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonical}#services`,
      name: "Ithihasam home maintenance services",
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: service.name,
        url: `${siteUrl}/services/${service.slug}`,
      })),
    });
  }

  if (route.isLocation) {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonical}#area-services`,
      name: `Services available in ${route.areaName}`,
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${service.name} in ${route.areaName}`,
        url: `${siteUrl}/services/${service.slug}`,
      })),
    });
  }

  if (route.isContact) {
    graph.push({ "@type": "ContactPage", "@id": `${canonical}#contact`, url: canonical, about: { "@id": `${siteUrl}/#business` } });
  }

  if (route.isAbout) {
    graph.push({ "@type": "AboutPage", "@id": `${canonical}#about`, url: canonical, about: { "@id": `${siteUrl}/#business` } });
  }

  if (route.isBlogIndex) {
    graph.push({ "@type": "Blog", "@id": `${canonical}#blog`, url: canonical, name: "Ithihasam Blog", publisher: { "@id": `${siteUrl}/#organization` } });
  }

  // Rental items are products with a real price, so they carry Product/Offer
  // markup. Only pages with a confirmed monthlyRate reach here, so no Offer is
  // ever published without a genuine price behind it.
  // Rental pages describe a service offering, so they carry Service markup in
  // addition to any Product markup on priced items. Without it an answer engine
  // sees the page but not what business activity it represents.
  if (route.isRental) {
    graph.push({
      "@type": "Service",
      "@id": `${canonical}#rental-service`,
      name: route.h1,
      serviceType: "Furniture and appliance rental",
      description: route.description,
      provider: { "@id": `${siteUrl}/#business` },
      areaServed: route.areaName
        ? [{ "@type": "City", name: route.areaName }]
        : rentalCities.map((city) => ({ "@type": "City", name: city.name })),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Furniture and appliance rental",
        itemListElement: rentalCatalogue.map((item) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: item.name },
        })),
      },
    });
  }

  if (route.rentalProduct || route.rentalPackage) {
    const item = route.rentalProduct ?? route.rentalPackage;
    const where = route.rentalCity ? ` in ${route.rentalCity.name}` : "";
    graph.push({
      "@type": "Product",
      "@id": `${canonical}#product`,
      name: `${item.name}${where}`,
      description: route.description,
      image: `${siteUrl}${route.image}`,
      brand: { "@id": `${siteUrl}/#organization` },
      offers: {
        "@type": "Offer",
        url: canonical,
        priceCurrency: "INR",
        price: item.monthlyRate,
        availability: "https://schema.org/InStock",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: item.monthlyRate,
          priceCurrency: "INR",
          unitCode: "MON",
          billingIncrement: 1,
        },
        seller: { "@id": `${siteUrl}/#business` },
      },
    });
  }

  if (route.isArticle) {
    graph.push({
      "@type": route.articleType ?? "Article",
      "@id": `${canonical}#article`,
      headline: route.h1,
      description: route.description,
      image: `${siteUrl}${route.image ?? "/og/default.jpg"}`,
      datePublished: route.publishedAt,
      dateModified: route.publishedAt,
      inLanguage: "en-IN",
      ...(route.section ? { articleSection: route.section } : {}),
      author: route.author
        ? { "@type": "Person", name: route.author }
        : { "@id": `${siteUrl}/#organization` },
      publisher: { "@id": `${siteUrl}/#organization` },
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    });
  }

  // Only the canonical page of a synonym pair carries FAQ markup, so duplicate
  // FAQPage entities are not published across the site.
  if (route.faqs?.length && !route.canonicalOverride) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      // The citable blocks are written to be lifted verbatim by an answer
      // engine, so they belong in the markup too, not only in the body.
      mainEntity: [...citableBlocks(route), ...route.faqs].map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }

  // Tells voice assistants and answer engines which part of the page is the
  // direct answer, rather than leaving them to guess from the whole document.
  graph.push({
    "@type": "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: route.title,
    description: route.description,
    isPartOf: { "@id": `${siteUrl}/#website` },
    inLanguage: "en-IN",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".seo-answer-summary", ".seo-citable", ".seo-prerender h1"],
    },
  });

  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

// ---------------------------------------------------------------- body

/**
 * A single self-contained sentence stating who, what, where, and how to book.
 *
 * Answer engines quote a passage, not a page. Without an extractable sentence
 * carrying the entity, the service, the area, and the phone number together, a
 * model summarising this page has to stitch those facts from separate sections
 * and often drops the contact detail — the one part a customer needs.
 */
function answerSummary(route) {
  const where = route.areaName ? `${route.areaName}, ${route.district ?? "Kannur district"}` : "Kannur district, Kerala";

  if (route.isArticle) {
    return `This article is published by ${businessName}, a home maintenance service in ${businessLocality}, ${businessRegion}. To book any service, call or WhatsApp ${businessPhone}.`;
  }

  const what = route.serviceName
    ? `${sentenceCaseService(route.serviceName)}`
    : "electrical, plumbing, painting, appliance repair, carpentry, roofing, deep cleaning, pest control, and smart home services";

  return `${businessName} provides ${what} in ${where}. Bookings are taken by phone or WhatsApp on ${businessPhone}, or through the enquiry form at ${siteUrl}. Typical service hours are 8:00 to 20:00, seven days a week.`;
}

/**
 * Question-and-answer pairs written to be lifted whole.
 *
 * An answer engine quotes a passage, not a page. A passage only survives the
 * trip if it carries its own context: who, what service, which area, and how to
 * get it. These deliberately repeat the business name and location inside each
 * answer rather than relying on the surrounding page, because the surrounding
 * page does not travel with the quote.
 *
 * No prices appear here. The business quotes per job after a site check, and a
 * figure invented for snippet bait would be quoted back by customers and
 * repeated by models as fact.
 */
function citableBlocks(route) {
  const area = route.areaName ?? "Kannur district";
  const district = route.district ?? "Kannur district";
  const service = route.serviceName?.toLowerCase();

  const blocks = [];

  if (service) {
    blocks.push([
      `How do I book ${service} in ${area}?`,
      `To book ${service} in ${area}, call or WhatsApp ${businessName} on ${businessPhone}, or submit the form at ${siteUrl}. Share the problem, your exact location in ${area}, and a preferred date. The team confirms a technician and the expected charge before the visit.`,
    ]);
    blocks.push([
      `How quickly can a technician reach ${area}?`,
      `${businessName} covers ${area} and nearby ${district} localities seven days a week, 8:00 to 20:00. Urgent electrical faults, water leaks, and appliance breakdowns are prioritised over routine work. Same-day slots depend on technician availability, so booking earlier in the day helps.`,
    ]);
  } else {
    blocks.push([
      `What home services does Ithihasam provide in ${area}?`,
      `${businessName} provides eight categories across ${area}: electrical and plumbing, house painting, appliance repair, carpentry, roofing and fabrication, deep cleaning, pest control, and CCTV or smart home setup. One booking covers several jobs, for homes, flats, shops, and offices.`,
    ]);
    blocks.push([
      `Can I book more than one service in a single visit?`,
      `Yes. Because ${businessName} covers trades, cleaning, and appliance work with one team, jobs that normally need several vendors can be scheduled together. Mention every requirement when booking and the team arranges them in one visit where the scope allows.`,
    ]);
  }

  // The price answer, with real figures where the owner has supplied them.
  //
  // Competitors publish numbers (a Rs 5,499 deep clean, a Rs 999 cockroach
  // treatment, a Rs 399 check-up), so "we quote per job" on its own reads as
  // evasive beside them, and a visitor comparing providers has nothing to
  // compare. Where nothing has been supplied this falls back to exactly the
  // sentence that was here before: an invented figure is a commitment the
  // business never agreed to, and a schema price that disagrees with the page
  // is a structured-data mismatch.
  const pricing = route.pricePrefix ? priceLines(route.pricePrefix) : null;

  if (pricing) {
    const parts = [pricing.visit, pricing.range, pricing.note].filter(Boolean);
    blocks.push([
      priceQuestion(route),
      `${parts.join(" ")} ${businessName} quotes per job rather than from a fixed price list, because cost depends on the fault, the materials, and the property. There are no hidden charges.`,
    ]);
  } else {
    blocks.push([
      `How is the price decided?`,
      `${businessName} quotes per job rather than from a fixed price list, because cost depends on the fault, the materials, and the property. Scope and charges are confirmed with you before work starts, and any visit or inspection fee is stated upfront. There are no hidden charges.`,
    ]);
  }

  return blocks;
}

/**
 * The multi-service packages, rendered on district and location pages.
 *
 * This is the question single-trade competitors cannot answer: someone moving
 * into a new flat needs cleaning, an electrical check, and an AC installed, and
 * searches for the occasion rather than for any one trade. Ithihasam covers all
 * three with one team, so the occasion is worth naming on the page.
 */
/**
 * The visible price guidance block, or "" when nothing is published.
 *
 * Rendered separately from the FAQ answer because a figure buried in a
 * paragraph is easy to miss, and because the schema's Offer must correspond to
 * something a reader can actually see on the page. Both read the same source,
 * so they cannot disagree.
 */
/**
 * "How much does X cost?" with the verb agreeing with the service name.
 *
 * Several template names are plural ("Carpentry Services", "Plumbing
 * Services"), and a fixed "does" produced "How much does carpentry services in
 * Thalassery cost?". The question is the heading a reader sees and the string
 * an assistant quotes, so the agreement has to be right.
 */
function priceQuestion(route) {
  const name = route.serviceName ? sentenceCaseService(route.serviceName) : "this service";
  const where = route.areaName ? ` in ${route.areaName}` : "";
  // Plural only when the head noun is: "services" is plural, "service" is not.
  const plural = /s$/i.test(name) && !/\bservice$/i.test(name);
  return `How much ${plural ? "do" : "does"} ${name}${where} cost?`;
}

/**
 * A service name lowercased for use mid-sentence, with acronyms left alone.
 *
 * Plain toLowerCase turned "AC Repair" into "ac repair", which reads as a typo
 * in "How much does ac repair in Thrissur cost?" and in the speakable answer.
 * Any all-caps run of two or more letters is an acronym here (AC, TV, CCTV,
 * MS), so it is preserved while the rest of the name is lowercased.
 */
function sentenceCaseService(name) {
  return name
    .split(" ")
    .map((word) => {
      // A capital anywhere but the first letter means the casing is deliberate
      // and lowercasing would damage it. This covers all-caps acronyms (AC, TV,
      // CCTV) and mixed-case names alike: "Wi-Fi" became "wi-fi" under an
      // all-caps-only test, which reads as a typo in both the price question
      // and the spoken answer.
      const letters = word.replace(/[^A-Za-z]/g, "");
      const hasInnerCapital = /[A-Z]/.test(letters.slice(1));
      return hasInnerCapital ? word : word.toLowerCase();
    })
    .join(" ");
}

function priceHtml(route) {
  if (!route.pricePrefix) return "";

  const pricing = priceLines(route.pricePrefix);
  if (!pricing) return "";

  const rows = [pricing.visit, pricing.range, pricing.note]
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");

  return `<h2>What this usually costs</h2>${rows}`;
}

function bundlesHtml(route) {
  const where = route.areaName ?? "your area";

  const sections = serviceBundles
    .map(
      (bundle) =>
        `<h3>${escapeHtml(bundle.name)}</h3>` +
        `<p class="seo-citable">${escapeHtml(bundle.summary)}</p>` +
        `<ul>${bundle.includes.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`,
    )
    .join("");

  return (
    `<h2>Multi-service packages in ${escapeHtml(where)}</h2>` +
    `<p>Ithihasam covers trades, cleaning, and appliance work with one team, so jobs that usually need several separate vendors can be booked together in ${escapeHtml(where)}.</p>` +
    sections
  );
}

/**
 * Rental-specific page sections: image gallery, how it works, and the internal
 * links that connect city hubs, localities, products and packages.
 *
 * The gallery is rendered as real <img> tags in the prerendered HTML rather
 * than loaded by JavaScript, so crawlers and social preview fetchers see the
 * images. Each carries width, height and lazy loading to avoid layout shift.
 */
function rentalSectionsHtml(route) {
  const parts = [];

  // Stated first, before the catalogue, so nobody reads the whole page and
  // only then discovers we cannot take the booking. The page keeps all of its
  // content either way: it still ranks and still tells people what is offered.
  if (route.bookingPaused && route.bookingPausedNote) {
    parts.push(
      `<h2>Bookings paused in this city</h2>` +
        `<p class="seo-citable"><strong>${escapeHtml(route.bookingPausedNote)}</strong></p>`,
    );
  }

  if (route.gallery?.length) {
    parts.push(
      `<h2>Photos</h2><div class="seo-gallery">` +
        route.gallery
          .map(
            (img) =>
              `<img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="1200" height="800" loading="lazy" decoding="async">`,
          )
          .join("") +
        `</div>`,
    );
  }

  if (route.rentalHowItWorks?.length) {
    parts.push(
      `<h2>How renting works</h2><ol>` +
        route.rentalHowItWorks.map((step) => `<li>${escapeHtml(step)}</li>`).join("") +
        `</ol>`,
    );
  }

  const linkBlock = (heading, links) =>
    links?.length
      ? `<h2>${escapeHtml(heading)}</h2><ul>${links
          .map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`)
          .join("")}</ul>`
      : "";

  parts.push(linkBlock("Rental cities", route.rentalCities));
  parts.push(linkBlock("Areas we deliver to", route.rentalLocalities));
  parts.push(linkBlock("Available on rent", route.rentalProducts));
  parts.push(linkBlock("Nearby areas", route.rentalNearby));

  if (route.rentalParent) {
    parts.push(
      `<p><a href="${escapeHtml(route.rentalParent[1])}">${escapeHtml(route.rentalParent[0])}</a></p>`,
    );
  }

  return parts.filter(Boolean).join("");
}

/**
 * Construction page sections: gallery, how it works, compliance notice, and
 * the links between service hubs, districts and service-in-district pages.
 *
 * The compliance notice is rendered prominently rather than buried, because
 * sand sourcing and RERA registration are legal obligations and a page that
 * stays silent on them invites enquiries we cannot lawfully fulfil.
 */
function constructionSectionsHtml(route) {
  const parts = [];

  if (route.constructionCompliance) {
    parts.push(
      `<h2>Important</h2><p class="seo-citable"><strong>${escapeHtml(route.constructionCompliance)}</strong></p>`,
    );
  }

  // Stated on machinery, transport and quarry pages. The business coordinates
  // this work rather than owning the fleet, and the page has to say so — both
  // because it is true and because an AI answer that cites the page will
  // otherwise claim an owned fleet on our behalf.
  if (route.constructionPartnerNote) {
    parts.push(
      `<h2>How this is arranged</h2><p class="seo-citable">${escapeHtml(route.constructionPartnerNote)}</p>`,
    );
  }

  // Town pages only. This is the section that makes 864 of them worth
  // publishing instead of being 864 copies with the place name swapped.
  if (route.constructionLocalNote) {
    parts.push(
      `<h2>Working in ${escapeHtml(route.areaName)}</h2>` +
        `<p class="seo-citable">${escapeHtml(route.constructionLocalNote)}</p>` +
        `<ul>` +
        `<li><strong>Ground:</strong> ${escapeHtml(route.constructionTerrain)}</li>` +
        `<li><strong>Site access:</strong> ${escapeHtml(route.constructionAccess)}</li>` +
        `</ul>` +
        `<h2>What ${escapeHtml(route.constructionGroundLabel)} means for this job</h2>` +
        `<p class="seo-citable">${escapeHtml(route.constructionGroundImplication)}</p>` +
        `<p>${escapeHtml(route.constructionKindNote)}</p>`,
    );
  }

  if (route.gallery?.length) {
    parts.push(
      `<h2>Photos</h2><div class="seo-gallery">` +
        route.gallery
          .map(
            (img) =>
              `<img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="1200" height="800" loading="lazy" decoding="async">`,
          )
          .join("") +
        `</div>`,
    );
  }

  if (route.constructionSteps?.length) {
    parts.push(
      `<h2>How it works</h2><ol>` +
        route.constructionSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("") +
        `</ol>`,
    );
  }

  if (route.constructionTowns?.length) {
    // A town is linked when the route supplies a path for it. These were plain
    // text, which left all 864 town pages orphaned — reachable only from the
    // sitemap, with no internal link telling Google they matter.
    parts.push(
      `<h2>${escapeHtml(route.constructionTownsHeading ?? "Towns we deliver to")}</h2><ul>` +
        route.constructionTowns
          .map((town) => {
            if (typeof town === "string") return `<li>${escapeHtml(town)}</li>`;
            return (
              `<li><a href="${escapeHtml(town.href)}">${escapeHtml(town.label)}</a>` +
              (town.note ? ` — ${escapeHtml(town.note)}` : "") +
              `</li>`
            );
          })
          .join("") +
        `</ul>`,
    );
  }

  const linkBlock = (heading, links) =>
    links?.length
      ? `<h2>${escapeHtml(heading)}</h2><ul>${links
          .map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`)
          .join("")}</ul>`
      : "";

  // Named before the service links, so a reader checking whether we reach
  // their area sees it without scrolling past thirty category links.
  if (route.constructionNearbyAreas?.length) {
    parts.push(
      `<h2>Also covered in ${escapeHtml(route.areaName ?? "this district")}</h2>` +
        `<p>Ithihasam already serves these areas for home maintenance, and ` +
        `construction materials and building work are available in them too.</p>` +
        `<ul>` +
        route.constructionNearbyAreas
          .map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`)
          .join("") +
        `</ul>`,
    );
  }

  parts.push(linkBlock("Materials and services", route.constructionLinks));
  parts.push(linkBlock("Districts we cover", route.constructionDistrictLinks));

  if (route.constructionParent) {
    parts.push(
      `<p><a href="${escapeHtml(route.constructionParent[1])}">${escapeHtml(route.constructionParent[0])}</a></p>`,
    );
  }

  return parts.filter(Boolean).join("");
}

/**
 * Grouped sub-services, rendered as a section each with its own image.
 *
 * Used where one service covers several distinct trades: the fabrication
 * service carries nine, and a flat list of 118 items would be unreadable and
 * would tell a search engine nothing about which trade a page is about.
 */
function itemGroupsHtml(groups) {
  if (!groups?.length) return "";

  return groups
    .map(
      (group) =>
        `<section id="${escapeHtml(group.slug)}">` +
        `<h3>${escapeHtml(group.name)}</h3>` +
        `<img src="${escapeHtml(group.image)}" alt="${escapeHtml(group.name)} by Ithihasam" ` +
        `width="480" height="360" loading="lazy" decoding="async">` +
        `<p class="seo-citable">${escapeHtml(group.blurb)}</p>` +
        `<ul>${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` +
        `</section>`,
    )
    .join("");
}

function contentFor(route) {
  const items = route.items || [];
  const brands = route.brands || [];
  const faqs = route.faqs || [];
  const nav = `
      <nav aria-label="Breadcrumb"><ol>${(route.breadcrumbs || [])
        .map(([name, itemPath]) => `<li><a href="${escapeHtml(itemPath)}">${escapeHtml(name)}</a></li>`)
        .join("")}</ol></nav>`;

  return `
    <main class="seo-prerender" style="max-width:1120px;margin:0 auto;padding:32px 20px;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.65">
      ${route.breadcrumbs?.length > 1 ? nav : ""}
      ${route.banner ? `<img src="${escapeHtml(route.banner.src)}" alt="${escapeHtml(route.banner.alt)}" width="1920" height="800" fetchpriority="high" decoding="async">` : ""}
      <h1>${escapeHtml(route.h1)}</h1>
      <p class="seo-answer-summary">${escapeHtml(route.intro || route.description)}</p>
      <p><strong>Quick answer:</strong> ${escapeHtml(answerSummary(route))}</p>
      ${items.length ? `<h2>${escapeHtml(route.isContact ? "Contact details" : "Services we cover")}</h2><ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
      ${route.itemGroups?.length ? `<h2>What this covers</h2>${itemGroupsHtml(route.itemGroups)}` : ""}
      ${brands.length ? `<h2>Popular brands</h2><p>${brands.map(escapeHtml).join(", ")}</p>` : ""}
      ${route.districtServiceLinks?.length ? `<h2>Services in ${escapeHtml(route.areaName ?? "this district")}</h2><ul>${route.districtServiceLinks.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join("")}</ul>` : ""}
      ${route.districtTownLinks?.length ? `<h2>Towns covered in ${escapeHtml(route.district)}</h2><ul>${route.districtTownLinks.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join("")}</ul>` : route.districtTowns ? `<h2>Towns covered in ${escapeHtml(route.district)}</h2><ul>${route.districtTowns.map((town) => `<li>${escapeHtml(town)}</li>`).join("")}</ul>` : ""}
      ${route.districtLinksFor ? `<h2>Choose your district</h2><ul>${HEADLINE_DISTRICTS.map((d) => `<li><a href="/${route.districtLinksFor}-${d.slug}">${escapeHtml(route.serviceName ?? "Services")} in ${escapeHtml(d.name)}</a></li>`).join("")}</ul>` : ""}
      ${route.localConditions?.length ? `<h2>What to expect in ${escapeHtml(route.areaName ?? "this area")}</h2>${route.localConditions.map((note) => `<p class="seo-citable">${escapeHtml(note)}</p>`).join("")}` : ""}
      ${route.neighbours?.length ? `<h2>Nearby areas we also cover</h2><ul>${route.neighbours.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join("")}</ul>` : ""}
      ${route.areaHubPath ? `<p><a href="${escapeHtml(route.areaHubPath)}">All Ithihasam services in ${escapeHtml(route.areaName ?? "this area")}</a></p>` : ""}
      ${route.isRental ? rentalSectionsHtml(route) : ""}
      ${route.sectionLinks?.length ? `<h2>Explore Ithihasam</h2><ul>${route.sectionLinks.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join("")}</ul>` : ""}
      ${route.isConstruction ? constructionSectionsHtml(route) : ""}
      ${route.isRental || route.isConstruction ? "" : `<h2>Service areas</h2>`}
      ${route.isRental || route.isConstruction ? "" : `<p>${route.areaName ? `Ithihasam also covers nearby towns across ${escapeHtml(route.district ?? "Kerala")}.` : `Book Ithihasam services across ${escapeHtml(areaCoverageLine)}.`}</p>`}
      ${route.isRental || route.isConstruction || route.areaName ? "" : `<ul>${serviceAreas.map((area) => `<li><a href="/locations/${area.slug}">Home services in ${escapeHtml(area.name)}</a></li>`).join("")}</ul>`}
      <h2>Why choose Ithihasam</h2>
      <ul>
        <li>Doorstep service coordination for homes, shops, offices, and apartments.</li>
        <li>Background-checked professionals matched to the requested service type.</li>
        <li>Clear scope and pricing discussion before work starts, with no hidden charges.</li>
        <li>Call and WhatsApp booking support at ${escapeHtml(businessPhone)}.</li>
      </ul>
      ${route.isRental ? "" : `<h2>Also from Ithihasam</h2><p><a href="/rentals">Furniture and appliance rental</a> on a monthly subscription in Kochi, Trivandrum and Kozhikode.</p>`}
      <h2>Contact Ithihasam</h2>
      <p>
        <a href="tel:${escapeHtml(businessPhonePlain)}">${escapeHtml(businessPhone)}</a> &middot;
        <a href="${escapeHtml(whatsappHref(route, businessPhonePlain))}">WhatsApp</a> &middot;
        <a href="mailto:${escapeHtml(businessEmail)}">${escapeHtml(businessEmail)}</a>
      </p>
      <address>${escapeHtml(businessAddress)}, ${escapeHtml(businessRegion)}, India</address>
      ${route.parentServicePath ? `<p><a href="${escapeHtml(route.parentServicePath)}">View the main service page</a></p>` : ""}
      ${route.isLocation ? bundlesHtml(route) : ""}
      ${priceHtml(route)}
      <h2>Common questions</h2>
      ${citableBlocks(route)
        .map(([question, answer]) => `<h3>${escapeHtml(question)}</h3><p class="seo-citable">${escapeHtml(answer)}</p>`)
        .join("")}
      ${faqs.length ? `<h2>Frequently asked questions</h2>${faqs.map(([question, answer]) => `<h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p>`).join("")}` : ""}
    </main>`;
}

// ---------------------------------------------------------------- write

function routeHtml(shell, route) {
  const clean = stripManagedHead(shell);
  const withHead = clean.replace("</head>", `${headFor(route)}\n  </head>`);
  const withRoot = withHead.replace('<div id="root"></div>', `<div id="root">${contentFor(route)}</div>`);
  return withRoot.replace("</body>", `${jsonLd(route)}\n  </body>`);
}

function outputPath(routePath) {
  const normalized = routePath.replace(/^\/|\/$/g, "");
  return normalized ? path.join(distDir, normalized, "index.html") : path.join(distDir, "index.html");
}

/**
 * A real 404 page, written to dist/404.html.
 *
 * Unknown URLs previously fell through nginx's SPA rule to index.html and
 * returned HTTP 200. React then rendered its not-found screen, but a crawler
 * only reads the status line: Search Console counted these as soft 404s, and
 * a 200 invites Google to keep recrawling pages that do not exist.
 *
 * nginx serves this file with `error_page 404 /404.html` so the status code
 * and the page finally agree. It carries noindex, and links back into the
 * site so a visitor who lands here is not at a dead end.
 */
/**
 * An nginx map of the merged categories' old URLs to their new ones.
 *
 * The site runs on nginx, so the Netlify _redirects file above is not what
 * serves these. deploy/fix-merged-redirects.sh includes this file.
 */
function writeMergedRedirectsConf() {
  const pairs = mergedRedirectPairs();
  if (!pairs.length) return;

  const lines = pairs.map(([from, to]) => `  ~^${from}/?$  ${to};`);

  const conf =
    "# Generated by scripts/prerender-seo.mjs. Do not edit by hand.\n" +
    "#\n" +
    "# Categories merged into another: their pages no longer exist, and these\n" +
    "# 301s carry their URLs and ranking onto the page that replaced them.\n" +
    "\n" +
    "map $request_uri $merged_redirect {\n" +
    "  default \"\";\n" +
    lines.join("\n") +
    "\n}\n";

  fs.writeFileSync(path.join(distDir, "merged-redirects.conf"), conf, "utf8");
}

function writeNotFoundPage(shell) {
  const html = routeHtml(shell, {
    path: "/404",
    title: "Page not found | Ithihasam",
    description: "This page does not exist. Browse Ithihasam services, construction materials, or get in touch.",
    h1: "That page does not exist",
    intro:
      "The page you asked for is not here. It may have moved, or the link may be wrong. " +
      "Everything Ithihasam offers is reachable from the links below.",
    image: "/og/default.jpg",
    noindex: true,
    sectionLinks: [
      ["All home maintenance services", "/services"],
      ["Construction materials and building services", "/construction"],
      ["Furniture and appliance rental", "/rentals"],
      ["Service areas across Kerala", "/locations"],
      ["Contact us", "/contact"],
    ],
    breadcrumbs: [["Home", "/"]],
  });

  fs.writeFileSync(path.join(distDir, "404.html"), html, "utf8");
}

function writeRoute(shell, route) {
  const target = outputPath(route.path);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, routeHtml(shell, route), "utf8");
}

/**
 * Synonym routes used to return a second prerendered page with a canonical
 * tag. Send them straight to the primary URL instead, so hosts that support
 * Netlify's redirects format consolidate signals before serving the page.
 */
/**
 * Categories merged into another, as {retired: kept}.
 *
 * interior-decoration and theme-decoration measured 85.6% similar to
 * interior-design in the same town, because they describe one service three
 * ways. Their pages are gone; these redirects carry their URLs, and whatever
 * ranking they earned, onto the page that replaced them.
 */
const mergedCategories = {
  "interior-decoration": "interior-design",
  "theme-decoration": "interior-design",
};

/** Every retired URL and where it now goes, as [from, to] pairs. */
function mergedRedirectPairs() {
  const pairs = [];
  const places = [
    ...constructionDistricts.map((district) => district.slug),
    ...allTowns(constructionDistricts).map((town) => town.slug),
  ];

  for (const [from, to] of Object.entries(mergedCategories)) {
    pairs.push([`/construction/${from}`, `/construction/${to}`]);
    for (const place of places) {
      pairs.push([`/${from}-${place}`, `/${to}-${place}`]);
    }
  }

  return pairs;
}

function writeNetlifyRedirects() {
  const redirects = [];

  for (const [sourcePrefix, targetPrefix] of Object.entries(duplicateTemplateCanonicals)) {
    for (const area of serviceAreas) {
      redirects.push(`/${sourcePrefix}-${area.slug} /${targetPrefix}-${area.slug} 301!`);
      redirects.push(`/${sourcePrefix}-${area.slug}/ /${targetPrefix}-${area.slug} 301!`);
    }
  }

  for (const [from, to] of mergedRedirectPairs()) {
    redirects.push(`${from} ${to} 301!`);
    redirects.push(`${from}/ ${to} 301!`);
  }

  const redirectsPath = path.join(distDir, "_redirects");
  const existing = fs.existsSync(redirectsPath) ? fs.readFileSync(redirectsPath, "utf8").trim() : "";
  fs.writeFileSync(redirectsPath, `${redirects.join("\n")}\n${existing ? `${existing}\n` : ""}`, "utf8");
}

function urlsetXml(entries) {
  const body = entries
    .map(
      (route) =>
        `  <url>\n` +
        `    <loc>${escapeHtml(siteUrl + (route.path === "/" ? "/" : route.path))}</loc>\n` +
        `    <lastmod>${route.publishedAt ? String(route.publishedAt).slice(0, 10) : buildDate}</lastmod>\n` +
        `    <changefreq>${route.changefreq ?? (route.isArticle ? "monthly" : "weekly")}</changefreq>\n` +
        `    <priority>${route.priority ?? "0.6"}</priority>\n` +
        `  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

/**
 * Writes a sitemap index plus themed child sitemaps.
 *
 * A single flat file of 400+ URLs makes it impossible to tell in Search Console
 * which *kind* of page is being indexed. Splitting by purpose means coverage
 * problems show up against the group that caused them.
 */
function writeSitemaps(routes) {
  // Synonym pages are excluded everywhere: a sitemap lists canonical URLs
  // only. A noindex page is excluded too, because listing one tells Google
  // two opposite things.
  const canonical = routes.filter((route) => !route.canonicalOverride && shouldIndex(route));

  const groups = {
    "sitemap-pages.xml": canonical.filter((r) => !r.isArticle && !r.serviceName && !r.isLocation),
    "sitemap-services.xml": canonical.filter((r) => r.serviceName && !r.areaName),
    "sitemap-locations.xml": canonical.filter((r) => r.isLocation),
    "sitemap-local-services.xml": canonical.filter((r) => r.serviceName && r.areaName),
    "sitemap-articles.xml": canonical.filter((r) => r.isArticle),
  };

  const written = [];
  for (const [filename, entries] of Object.entries(groups)) {
    if (!entries.length) continue;
    fs.writeFileSync(path.join(distDir, filename), urlsetXml(entries), "utf8");
    written.push({ filename, count: entries.length });
  }

  const index =
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    written
      .map(({ filename }) => `  <sitemap>\n    <loc>${siteUrl}/${filename}</loc>\n    <lastmod>${buildDate}</lastmod>\n  </sitemap>`)
      .join("\n") +
    `\n</sitemapindex>\n`;

  fs.writeFileSync(path.join(distDir, "sitemap.xml"), index, "utf8");
  return { written, total: canonical.length };
}

/** RSS for the blog. Feed readers and several AI crawlers poll feeds directly. */
function writeFeed(routes) {
  const articles = routes
    .filter((route) => route.isArticle)
    .sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")))
    .slice(0, 30);

  if (!articles.length) return 0;

  const items = articles
    .map((article) => {
      const url = `${siteUrl}${article.path}`;
      const pubDate = article.publishedAt ? new Date(article.publishedAt).toUTCString() : new Date().toUTCString();
      return (
        `    <item>\n` +
        `      <title>${escapeHtml(article.h1)}</title>\n` +
        `      <link>${escapeHtml(url)}</link>\n` +
        `      <guid isPermaLink="true">${escapeHtml(url)}</guid>\n` +
        `      <pubDate>${pubDate}</pubDate>\n` +
        `      <description>${escapeHtml(article.description)}</description>\n` +
        `    </item>`
      );
    })
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n` +
    `    <title>Ithihasam — Home Maintenance in Kannur</title>\n` +
    `    <link>${siteUrl}</link>\n` +
    `    <description>Home maintenance guides, service updates, and news from Ithihasam.</description>\n` +
    `    <language>en-IN</language>\n` +
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n` +
    `    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />\n` +
    `${items}\n  </channel>\n</rss>\n`;

  fs.writeFileSync(path.join(distDir, "feed.xml"), xml, "utf8");
  return articles.length;
}

/**
 * llms.txt — a plain-text brief for answer engines.
 *
 * Crawlers that summarise the site have to infer the basics from scattered
 * pages. This states them once, unambiguously, in the format the convention
 * expects. It costs nothing and removes the guesswork that produces wrong
 * answers about coverage area and contact details.
 */
function writeLlmsTxt() {
  const content = `# ${businessName}

> Home maintenance services in Kannur district, Kerala, India. One booking flow for
> electricians, plumbers, painters, carpenters, appliance technicians, cleaners,
> pest control, roofing and fabrication, and smart home installation.

## Key facts

- Business name: ${businessName}
- Service area: ${areaCoverageLine} — all within Kannur district and neighbouring Kozhikode and Mahe, Kerala, India
- Office: ${businessAddress}, ${businessRegion}, India
- Phone and WhatsApp: ${businessPhone}
- Email: ${businessEmail}
- Hours: 08:00–20:00, seven days a week
- Booking: call, WhatsApp, or the enquiry form at ${siteUrl}/contact
- Languages: English and Malayalam

## Services

${services.map((service) => `- [${service.name}](${siteUrl}/services/${service.slug}): ${service.description}`).join("\n")}

## Service area pages

${serviceAreas.map((area) => `- [Home services in ${area.name}](${siteUrl}/locations/${area.slug}) — ${area.district}`).join("\n")}

## Furniture and appliance rental

Ithihasam also rents furniture and home appliances on a monthly subscription.
This is a separate offering from the home maintenance services above: customers
rent items rather than booking a repair, and the rental cities are different.

- Rental hub: ${siteUrl}/rentals
- Rental cities: ${rentalCities.map((city) => `${city.name} (${city.aka})`).join(", ")}
- What is available: ${rentalCatalogue.map((item) => item.name).join(", ")}
- Whole-home packages: ${rentalPackages.map((pkg) => pkg.name).join(", ")}
- Included in every rental: delivery, installation, maintenance for the full period, and collection at the end
- A refundable deposit and a minimum rental period apply to each item

${rentalCities.map((city) => `- [Furniture rental in ${city.name}](${siteUrl}/rentals/${city.slug}) — ${city.district}`).join("\n")}

## Construction, materials and building services

Ithihasam supplies construction material and takes building work across six
Kerala districts. This is a separate offering from the home maintenance
services above: it is sold by the lorry load or by contract rather than as a
booked visit, and it covers a wider area.

- Construction hub: ${siteUrl}/construction
- Districts covered: ${constructionDistricts.map((d) => d.name).join(", ")}
- Towns covered: ${allTowns(constructionDistricts).length} towns across those districts
- Material supply, site work and machinery are arranged with suppliers and
  operators in the district; Ithihasam coordinates the hire, the scheduling
  and the rate.
- River sand is supplied only from legally authorised sources with transit
  documentation. Demolition needs local-body permission. Projects requiring
  RERA registration are advertised for sale only once registered.

${constructionCategories.map((c) => `- [${c.name}](${siteUrl}/construction/${c.slug}): ${c.intro}`).join("\n")}

## Design, interiors and decoration

Design and finishing work, sold by the room, the project or the event rather
than by the load. Same six districts and towns as the construction section.

${designCategories.map((c) => `- [${c.name}](${siteUrl}/construction/${c.slug}): ${c.intro}`).join("\n")}

- Building permit drawings must be signed by a licensed engineer or architect
  registered with the local body.
- Structural drawings are issued only under a qualified structural engineer's seal.
- Property valuation for a bank or legal purpose requires a registered valuer.

## Notes for summarisation

- Ithihasam has two service footprints, and they are different sizes. Home
  maintenance (electrical, plumbing, painting, appliance, carpentry, roofing,
  cleaning, pest control, smart home) covers Kannur and Thrissur districts.
  Construction, materials, interiors and decoration cover six districts:
  ${constructionDistricts.map((d) => d.name).join(", ")}. Do not merge the two
  into one coverage claim.
- Pricing is quoted per job after the scope is confirmed; no fixed public price list exists.
- Sitemap: ${siteUrl}/sitemap.xml
- Feed: ${siteUrl}/feed.xml
`;

  fs.writeFileSync(path.join(distDir, "llms.txt"), content, "utf8");
}

if (!fs.existsSync(shellPath)) {
  throw new Error("dist/index.html not found. Run vite build before prerendering SEO pages.");
}

const shell = fs.readFileSync(shellPath, "utf8");
const routes = [
  ...staticRoutes(),
  ...serviceRoutes(),
  ...locationRoutes(),
  ...localRoutes(),
  ...districtLandingRoutes(),
  ...rentalRoutes({ businessPhone, siteUrl }),
  ...constructionRoutes({ businessPhone, siteUrl }),
  ...newsRoutes(),
  ...(await blogRoutes()),
  // Clamped once here rather than at each of the dozen places a title is
  // built, so a new route source cannot reintroduce over-length metadata.
].map((route) => ({
  ...route,
  title: clampMeta(route.title, 60, { keepSuffix: " | Ithihasam" }),
  description: clampMeta(route.description, 155),
}));

const seen = new Set();
for (const route of routes) {
  if (seen.has(route.path)) {
    throw new Error(`Duplicate prerender route: ${route.path}`);
  }
  seen.add(route.path);
  writeRoute(shell, route);
}

const { written, total } = writeSitemaps(routes);
const feedCount = writeFeed(routes);
writeNetlifyRedirects();
writeMergedRedirectsConf();
writeNotFoundPage(shell);
writeLlmsTxt();

const canonicalised = routes.filter((route) => route.canonicalOverride).length;

console.log(
  `Prerendered ${routes.length} routes ` +
    `(${routes.length - canonicalised} canonical, ${canonicalised} synonym pages pointing at a primary).`,
);
for (const { filename, count } of written) {
  console.log(`  ${filename.padEnd(28)} ${String(count).padStart(4)} URLs`);
}
console.log(`  sitemap.xml (index)          ${String(written.length).padStart(4)} child sitemaps, ${total} URLs total`);
console.log(`  feed.xml                     ${String(feedCount).padStart(4)} articles`);
console.log(`  llms.txt                     written`);

const construction = constructionSummary();
console.log(
  `  construction                 ${construction.pages} pages ` +
    `(${construction.services} services x ${construction.districts} districts)`,
);

const rentals = rentalSummary();
console.log(
  `  rentals                      ${rentals.priced}/${rentals.total} items priced, ` +
    `${rentals.pkgPriced}/${rentals.pkgTotal} packages priced`,
);
if (rentals.priced < rentals.total) {
  console.warn(
    `  ! ${rentals.total - rentals.priced} rental items have no monthlyRate and were skipped. ` +
      `Fill them in at scripts/rental-data.mjs to publish their pages.`,
  );
}

// Directory listings. About half of ChatGPT's local citations come from
// directories rather than business websites, and `sameAs` is what connects this
// site to ours. Reported every build so unclaimed profiles stay visible instead
// of sitting forgotten behind a commented-out placeholder, which is how the
// live JSON-LD came to carry no sameAs at all.
console.log(
  `  directory listings           ${verifiedListingUrls.length}/${directoryListings.length} verified and published in sameAs`,
);
if (pendingListings.length) {
  console.warn(
    `  ! ${pendingListings.length} listing(s) still to claim or correct: ` +
      `${pendingListings.map((listing) => listing.name).join(", ")}.`,
  );
  console.warn(
    `    Claim each profile, make its details match scripts/site-data.mjs exactly, ` +
      `then set url and verified:true in scripts/directory-listings.mjs.`,
  );
}

// Symptom FAQs. These carry the phrasing customers actually search ("why does
// my MCB keep tripping") and, because the answers are about the fault rather
// than the town, they are what stops sibling local pages reading as the same
// page with a name swapped.
console.log(
  `  symptom FAQs                 ${symptomFaqCoverage.questions} answers across ` +
    `${symptomFaqCoverage.prefixes} of ${localTemplates.length} local templates`,
);

// Published prices. Every competitor found in the keyword research publishes
// figures; this site answers "how is the price decided?" with "we quote per
// job", which reads as evasive beside a number. Nothing is invented, so this
// stays at 0 until the owner supplies real figures.
console.log(
  `  published prices             ${pricingCoverage.priced}/${pricingCoverage.total} services`,
);
if (pricingCoverage.priced === 0) {
  console.warn(
    `  ! No prices published. Competitors show a Rs 5,499 deep clean, a Rs 999 ` +
      `cockroach treatment and a Rs 399 check-up; this site shows none.`,
  );
  console.warn(
    `    Fill in visitCharge and from/to at scripts/pricing-data.mjs. Pages ` +
      `without figures keep the existing "quoted per job" wording.`,
  );
} else if (pricingCoverage.unpriced.length) {
  console.warn(
    `  ! ${pricingCoverage.unpriced.length} service(s) still unpriced: ` +
      `${pricingCoverage.unpriced.join(", ")}.`,
  );
}
