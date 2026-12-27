# SEO / AEO / GEO Improvement Plan — Ithihasam

**Written:** 2026-12-27
**Constraint honoured:** no HTML pages are removed. Every recommendation adds or
enriches; nothing is deleted or deindexed.
**Focus services (as directed):** home maintenance, cleaning, interior design,
construction, material supply.

---

## 0. Corrections to the 2026-12-18 competitor report

I verified the live site before writing this plan. Two items in last week's report
were wrong, and one was overstated. Correcting them changes the priority order.

| Last week's claim | Verified reality (live `/plumber-thalassery`) |
|---|---|
| "Malayalam is not declared in structured data" | **Wrong.** `"availableLanguage":["en","ml"]` is already present in `ContactPoint`. |
| "Symptom keywords sit in bullet lists, not headings or FAQs" | **Partly wrong.** They are in `<li>` *and* in the `Service` → `hasOfferCatalog` offers *and* the meta description. The FAQ uses generic questions, not symptom ones — that part stands. |
| "Construction/design pages may not be retrievable" | **Wrong.** `site:` search returns `/decor-products-karunagappally`, `/house-painting-thrissur`, `/property-consultancy-feroke`, `/locations/taliparamba`, `/home-cleaning-tripunithura`. They are indexed and being read. |

**What is actually true:** the technical SEO foundation is strong. Schema is rich
(`HomeAndConstructionBusiness`, `Service`, `FAQPage`, `BreadcrumbList`, `WebPage`,
`SpeakableSpecification`, 36 `areaServed` cities). 3,022 URLs are live across five
sitemaps. Canonicals are clean.

The constraint is **not** technical markup. It is the three things in §1.

---

## 1. Why performance is flat — the real diagnosis

### 1a. AI platforms mostly do not cite business websites

This is the finding that reframes everything. Yext analysed 6.8M citations across
1.6M location queries (Oct 2025):

| Source type | Share of ChatGPT local citations |
|---|---|
| Third-party directories & review sites | **~49%** |
| First-party (the business's own site) | ~44% |

A later Yext sample (Sept 2026, 491,972 local queries) put OpenAI at **40.9%
directories / 26.9% first-party** — own-site share *falling*. Gemini is the opposite,
favouring first-party at ~52%.

SOCi's 2026 index found only **~45% overlap** between Google local-3-pack winners and
businesses AI tools recommend. Winning Google does not win AI.

**What this means for us concretely:** last week's search for "best plumber in
Thalassery" returned our **QuickErala listing**, not our site. That was not a failure
of our SEO. That is how the channel works. ChatGPT reaches for directories first.

So the AEO strategy cannot be "make our pages better" alone. It must be
**"be correct and present in the sources AI actually reads."**

### 1b. Reviews are a hard gate, not a soft signal

Multiple sources converge: AI models rarely shortlist businesses below **4.3 stars**,
and one reports ChatGPT using roughly **150 reviews** as a trust baseline. OpenAI
signed a Yelp data deal in July 2026, pulling reviews and ratings directly into local
answers.

Competitors we found: IFB Care 4.5★/275 ratings, Reflex Systems 5.0★/82 reviews.
Us: none visible.

No code I write changes this. It is the hardest gate and it is outside the codebase.

### 1c. We cannot measure which pages or platforms produce leads

`ContactSubmission` (finorabackend/finoraapp/models.py) stores: name, email, phone,
whatsapp, service, city, preferred_date, subject, message, created_at.

**There is no field for the page the enquiry came from, and none for the referrer.**

So when an enquiry arrives we cannot answer: which of our 3,022 pages produced it?
Did it come from Google, ChatGPT, Perplexity, or WhatsApp? Every optimisation below
is unmeasurable until this is fixed. **This is why it is P0.**

---

## 2. Competitor analysis by AI platform

How each platform selects, and what it implies for us.

| Platform | How it picks local businesses | Our exposure | What wins there |
|---|---|---|---|
| **ChatGPT** | ~41–49% directories/review sites; Yelp partnership since Jul 2026; reviews weighted heavily | **Weak** — reached via QuickErala, not our site | Accurate directory listings; review volume |
| **Gemini** | ~52% first-party websites; tied to Google Business Profile & Maps | **Strongest** — our schema and pages suit it | GBP completeness; on-page schema |
| **Perplexity** | Live web search per query; favours vertical/industry directories | **Medium** — indexed, but niche directories win | Being in Kerala-specific trade directories |
| **Claude** | Live web search; reads page content directly | **Good** — our pages are retrievable and well-structured | Clear, factual, well-structured answer content |
| **Google AI Overviews** | Google index + GBP + local pack | **Medium** — only ~45% overlap with 3-pack | GBP + reviews + structured content |

**Strategic read:** we are strong where first-party content matters (Gemini, Claude)
and weak where third-party data matters (ChatGPT, Perplexity). ChatGPT has the largest
consumer share. That asymmetry is the gap to close — and it is closed **off-site**,
not by writing more pages.

---

## 3. Competitors by your five focus services

### Home maintenance (multi-trade) — **position is open**
Ente Karyasthan (service-area pages, states no physical branch), Rajam Properties
(marketing copy), Kaam Ke Bande (directory connecting separate pros), Integrated
Facility Management (Taliparamba).

Not one is a real single local crew covering all trades. **We are.** Nobody credible
holds this position in Kannur.

### Cleaning — **price-transparent field, we publish nothing**
DeepCare (₹5,499 start), Taskmario (₹6/sq ft), Handy sQuad, My Homey, Urban Mop,
Bright House Cochin. One Kerala provider lists a 4–5 BHK villa deep clean at ₹18,499.

### Interior design — **split by district**
Thrissur: D'LIFE (Punkunnam showroom), Faboolux, Saveeto, Wall 2 Wall (Viyyur),
Inddecore, Holly Blue (Poothole), Lemon — eight firms, physical showrooms. **Hard.**
Kannur: **no Kannur-based firm found.** Open field.

### Construction — **fragmented, no SEO-strong player**
No dominant construction-services competitor surfaced. Our stage-wise billing content
already reads well in AI answers (the Karunagappally page was quoted back accurately).

### Material supply — **established incumbents with real trade credibility**
Kannur: JAS Traders (Vilayancode, 25+ yrs), Metro Traders (Taliparamba, authorised
Ambuja dealer), Jasmine Traders (Payyanur), Steelled Cement Agency, Geosand
(Koothuparamba, M-sand), Malabar Construction Materials (₹700/tonne M-sand).
Thrissur: Travancore Buildware (Chavakkad, exclusive ARS TMT wholesaler), JP Trading,
Aiswarya Traders.
Thalassery/Kuthuparamba: Cosmos Building Materials (same-day delivery), V.K. Stores,
Malabar Agencies, Vasudev Traders, National Steels, Soubhagya Tile House.

**Honest assessment:** these are brand-authorised dealers with decades of trade
relationships. We should compete on *coordination and delivery* ("we source and
deliver to your site"), not pretend to be a cement dealer. Our `partner` field in
`construction-data.mjs` already frames this correctly — lean into it.

**Their shared weakness:** almost no reviews, stale pages (Sulekha Kannur painting
~2,600 days, Urban Company cleaning ~2,518 days, 1Repair ~884 days), contradictory
listing data. Freshness and consistency are cheap wins.

---

## 4. The plan

Seven phases, ordered by return per unit of effort. **No pages removed at any step.**

---

### P0 — Make leads attributable *(blocking; nothing else is measurable without it)*

**Problem:** we cannot tell which page or platform produced any enquiry.

**Backend** — add to `ContactSubmission`:
```
source_path      CharField   # "/plumber-thalassery"
referrer         CharField   # raw document.referrer
source_channel   CharField   # derived: google | chatgpt | perplexity | gemini |
                             # claude | whatsapp | direct | other
utm_source/medium/campaign   CharField, blank
```
Derive `source_channel` server-side from referrer host — `chat.openai.com`,
`chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`. Keep the raw
referrer too, so the mapping can be corrected later without data loss.

**Frontend** — the enquiry form posts `window.location.pathname` and
`document.referrer`. Add the same to the WhatsApp prefilled text as a short page tag,
so WhatsApp leads are attributable too (they currently are not at all).

**Admin** — a "Leads by source channel" and "Leads by page" panel beside the existing
analytics tabs.

**Why first:** without this, every later phase is guesswork. With it, within 30 days
you will know whether AI platforms send anyone at all — a number nobody currently has.

**Privacy note:** store the referrer host and path only, not full query strings, which
can carry personal data.

---

### P1 — Off-site presence where ChatGPT and Perplexity actually look

**This is the highest-impact phase and it is mostly not code.** ~49% of ChatGPT local
citations come from directories. We are in QuickErala and little else.

1. **Fix the listings we already have.** QuickErala shows our hours as 09:00–18:00;
   our site and schema say 08:00–20:00. Directory listings also disagree on which
   districts we cover. AI engines cross-check: inconsistent data suppresses citation.
   **Make every listing match the schema exactly** — name, address, phone, hours,
   districts.
2. **Claim the listings we lack:** Justdial, Sulekha, IndiaMART, Bing Places,
   Apple Business Connect (feeds Apple/other assistants), Yelp (now feeds ChatGPT
   directly), plus Kerala-specific directories — Quickerala (have), Keralafind,
   Bizkerala, Karshika.
3. **Google Business Profile to 100% completeness** — every category, service, photo,
   Q&A, and service area. This is the main Gemini and AI Overviews lever.

**Effort:** low per listing, no deployment. **Return:** highest of anything here.

---

### P2 — Symptom-question FAQs *(additive content, no new URLs)*

Verified gap: FAQ questions are generic ("How do I book?", "How is the price
decided?"). The symptom strings exist in `<li>` and in schema offers, but **no FAQ
question is phrased as the problem a customer actually types.**

For each local service page, add 3–4 symptom FAQs drawn from the existing
`localTemplates` arrays:

- "Why does my MCB keep tripping?" → `electrician-*`
- "Why is my AC leaking water?" → `ac-repair-*`
- "Why is my washing machine not spinning?" → `washing-machine-repair-*`
- "Why is my fridge not cooling?" → `fridge-repair-*`
- "What causes pipe leakage in bathroom walls?" → `plumber-*`
- "Why does my roof leak during monsoon?" → `roofing-sheet-work-*`

Each gets a real 2–4 sentence answer: likely causes, what we check, when it needs a
technician. These land in `FAQPage` schema, which is exactly the shape AI engines
extract.

**Keep the generic booking FAQs too** — they serve a different intent. This adds, it
does not replace.

**Effort:** medium, content-heavy, fully automatable in `prerender-seo.mjs`.
**Why it works:** it answers the question in the words it is asked, and it is true.

---

### P3 — Publish price ranges *(needs your real numbers)*

Every competitor publishes figures; we publish "quoted per job." Our own FAQ even
says "Ithihasam quotes per job rather than from a fixed price list" — which reads as
evasive next to DeepCare's ₹5,499.

Benchmarks found (competitors' own published figures, unverified):

| Service | Competitor figure |
|---|---|
| Deep clean (whole house) | from ₹5,499 (DeepCare) |
| Deep clean (4–5 BHK villa) | ₹18,499 one-time |
| Cleaning by area | ₹6/sq ft (Taskmario) |
| AC service visit | ₹1,000 (Vinergy) |
| AC AMC | from ₹2,499/unit/year |
| Cockroach treatment | from ₹999 (IPCC) |
| Termite treatment | from ₹3,000 (IPCC) |
| Painting | ₹3.50–₹95/sq ft (IndiaMART Kannur) |
| Washing machine check-up | ₹399 |
| Washing machine total | ₹800–₹4,500 |
| M-sand | ₹700/tonne (Malabar Construction Materials) |

Add `priceFrom` / `priceRange` per service in the data files, render a "typical range"
block, and emit it in the `Offer` schema (currently `Offer` has no price at all).

**I will not invent these.** Give me the visit charge and an honest range per service
and I will build the data model, the page block, and the schema.

**Secondary benefit:** pre-qualified enquiries. This should raise the enquiry-to-job
rate, not just traffic — which matters more given your contact rate fell 27.9% → 17.4%.

---

### P4 — Claim the multi-trade position *(copy, low effort)*

No credible competitor holds "one local team, every trade, Kannur." Add to the
homepage, district pages and `/locations/*`:

- An explicit "all eight trades, one team, one number" answer block
- A comparison framing: single provider vs. coordinating five separate contractors
- The honest differentiator: we are a local crew, not a national app or a directory
  that forwards your number

This is true, defensible, and currently unclaimed. It also happens to be the exact
shape of answer AI engines like to quote.

---

### P5 — Brand-qualified appliance pages *(largest new build; adds pages)*

1Repair owns brand queries: "Whirlpool Washing Machine Repair in Thalassery
Kuthuparamba Panoor Mattannur…". We have no brand pages at all.

~11 new prefixes: `samsung-washing-machine-repair`, `lg-washing-machine-repair`,
`whirlpool-washing-machine-repair`, `ifb-washing-machine-repair`,
`bosch-washing-machine-repair`, `godrej-refrigerator-repair`, `voltas-ac-service`,
`blue-star-ac-service`, `daikin-ac-service`, `lg-ac-service`, `samsung-ac-service`.

**Mandatory honesty constraint.** 1Repair's pages read as if they were authorised
service centres. We are not, and must not imply it. Every brand page states plainly:

> Independent repair service. We are not a `<brand>` authorised service centre — for
> in-warranty machines, contact `<brand>` directly. For out-of-warranty repairs we are
> usually faster and less expensive.

That is truthful, genuinely useful, and still wins: out-of-warranty is most of the
market, and it is the segment authorised centres serve worst.

**Sequencing:** do this *after* P0 proves pages convert, and after P2 lifts existing
pages. Adding 1,000+ pages while the indexed count sits flat at ~1,518 repeats the
August–December pattern. **Build brand × district first (~77 pages), measure, then
expand to towns if the district pages earn impressions.**

---

### P6 — Freshness and interaction

- **Freshness:** competitor pages are 500–2,600 days stale. Surface a real
  `dateModified` and keep it honest — the blog pipeline already exists for this.
- **Interaction signals:** GBP Q&A, answering reviews, and Kerala Facebook/Reddit
  group participation all generate the third-party mentions AI engines read.
- **Measurement loop:** a fixed prompt set — "best plumber in Thalassery",
  "AC repair Thrissur", "home maintenance Kannur", "building material Thalassery" —
  run monthly across ChatGPT, Gemini, Perplexity and Claude, logging whether we appear
  and whether our details are correct. This is the only honest way to track AEO/GEO,
  since no platform reports impressions.

---

## 5. Sequencing

| Phase | Effort | Code? | Expected return |
|---|---|---|---|
| **P0** Lead attribution | Low-med | Yes | **Blocking** — makes everything measurable |
| **P1** Off-site listings | Low | No | **Highest** — addresses the ~49% directory channel |
| **P2** Symptom FAQs | Medium | Yes | High — matches query phrasing |
| **P3** Price ranges | Medium | Yes + your data | High — lifts conversion, not just traffic |
| **P4** Multi-trade claim | Low | Yes | Medium-high — unclaimed position |
| **P5** Brand pages | High | Yes | High intent, but sequence last |
| **P6** Freshness/loop | Ongoing | Partly | Compounding |

**Suggested order:** P0 → P1 (parallel, no code) → P2 → P3 → P4 → measure 30 days → P5.

---

## 6. What this plan does not fix

Reviews. AI models rarely shortlist below 4.3★, ChatGPT appears to use ~150 reviews as
a trust baseline, and since July 2026 it ingests Yelp ratings directly. Competitors
have 275 and 82 reviews; we have none visible.

Every phase above improves how we are *found and described*. Reviews determine whether
we are *chosen* — and increasingly whether we are shortlisted at all. P0 through P6
will not substitute for them.

That remains your work, and on this evidence it is still the highest-return action
available to the business.

---

## Sources

**AI citation behaviour**
- [Where ChatGPT gets business information](https://revflows.com/blog/where-does-chatgpt-get-its-information)
- [Why AI cites third-party sites instead of your homepage](https://www.launchscaler.com/blog/why-ai-cites-third-party-sites)
- [How much does your own site matter for AI citations](https://siftserve.com/blog/how-much-does-your-own-site-matter-for-ai-citations)
- [Which directories multiply AI citation rate](https://sourcepull.ca/blog/directories-ai-citation-multipliers)
- [AI citation source statistics 2026](https://marketsplash.com/ai-citation-source-statistics/)
- [How ChatGPT, Gemini & Perplexity pick local businesses](https://searchcounselco.com/how-ai-chooses-local-businesses/)
- [How local businesses appear in AI search answers 2026](https://semnexus.com/how-local-businesses-appear-in-ai-search-answers-2026)
- [Beyond the map pack: how AI picks local businesses](https://f9xr.github.io/articles/2026/08/16/how-ai-picks-local-businesses-2026.html)
- [Local business AEO: vanishing from AI answers](https://solcrys.com/local-business-aeo/)

**GEO/AEO tactics**
- [GEO for local business visibility 2026](https://blog.digitalnexa.com/how-to-use-generative-engine-optimization-for-local-business-visibility)
- [GEO for small business on a small budget](https://blog.hubspot.com/marketing/generative-engine-optimization-small-business)
- [Local lead gen: AEO & GEO playbook](https://innovaitai.com/whitepaper-on-ai-for-local-lead-generation/)
- [GEO & local lead generation 2026](https://groupfractal.com/geo-local-lead-generation-2026/)
- [Local citation building for Kerala businesses](https://sanaledison.com/local-citation-building-for-kerala-businesses/)

**Material supply competitors**
- [JAS Traders, Kannur](https://jastraders.co.in/)
- [Metro Traders, Taliparamba](https://metrotraders.co/)
- [Travancore Buildware, Chavakkad](https://travancorebuildware.com/)
- [JP Trading Company, Thrissur](http://jptradingcompany.in/)
- [Aiswarya Traders, Thrissur](https://aiswaryatraders.vercel.app/)
- [Geosand — M-sand Kannur](https://www.geosand.in/)
- [Sulekha — Thrissur construction material dealers](https://www.sulekha.com/construction-material-dealers/thrissur)
- [QuickErala — Kannur cement & building materials](https://www.quickerala.com/kannur/building-and-construction/cement-and-building-materials/sbct-5449-dt-5)
- [Justdial — Thalassery building material wholesalers](https://www.justdial.com/Thalassery/Building-Material-Wholesalers/nct-10059457)
- [Cosmos Building Materials, Thalassery](https://in.worldorgs.com/catalog/thalassery/home-builder/cosmos-building-materials)

**Interior design competitors**
- [D'LIFE Interiors — Thrissur](https://dlifeinteriors.com/location/thrissur/)
- [Faboolux — Thrissur](https://faboolux.com/locations/interior-designers-in-thrissur/)
- [Wall 2 Wall Interiors](https://wall2wallinteriors.co.in/)

**Pricing benchmarks**
- [DeepCare — Kochi deep cleaning](https://deepcareclean.com/cleaning-services-in-kochi/)
- [Taskmario — Kochi house cleaning](https://www.taskmario.com/kochi/house-cleaning-service-125)
- [Vinergy India — Thrissur AC service](https://vinergyindia.com/ac-service-installation-repair-thrissur/)
- [Indian Pest Control Company — Thrissur](https://www.indianpestcontrolcompany.com/pest-control/thrissur/)
- [Yogi Fixes — villa AMC](https://www.yogifixes.com/annual-maintainance-contract-amc-villas/)
- [Solar after-service & maintenance costs in Kerala](https://sunsenz.com/blogs/solar-after-service-maintenance-cost-kerala/)

**Home maintenance competitors**
- [Ente Karyasthan — Kannur home maintenance](https://entekaryasthan.com/locations/kerala/kannur/kannur/services/home-maintenance)
- [Kaam Ke Bande — Kannur](https://www.kaamkebande.com/kannur/)
- [Rajam Properties — home repair & maintenance](https://www.rajamproperty.com/home-repair-and-maintenance)
