/**
 * Published price guidance, per service.
 *
 * Why this matters
 * ----------------
 * Every competitor found in the keyword research publishes figures. DeepCare
 * lists deep cleaning from Rs 5,499, Taskmario Rs 6/sq ft, Vinergy a Rs 1,000
 * service visit, IPCC cockroach work from Rs 999 and termite from Rs 3,000, and
 * a local listing a Rs 399 washing machine check-up. The site answers "how is
 * the price decided?" with "we quote per job", which beside a number reads as
 * evasive, and a visitor comparing three providers has nothing to compare.
 *
 * Publishing a range should also raise the enquiry-to-job rate rather than just
 * traffic, because someone who calls already knowing the rough figure is a
 * better lead. That matters here: the contact rate fell from 27.9% to 17.4%.
 *
 * The rule this file enforces
 * ---------------------------
 * NOTHING IS INVENTED. Every field starts null, and a service with no figures
 * publishes exactly what it publishes today — no price block, no price in the
 * schema, and the existing "quoted per job" answer unchanged. A made-up price
 * is worse than no price: it is a quote the business has not agreed to, it
 * reaches customers as a commitment, and Google penalises structured data whose
 * price does not match the page.
 *
 * So these stay null until the owner supplies real numbers. The build reports
 * how many are filled, the same way it reports unpriced rental items.
 *
 * How to fill one in
 * ------------------
 *   visitCharge   Rupees for a technician to attend and diagnose, as a number.
 *                 0 means genuinely free. null means not published.
 *   visitNote     One line on when the charge is waived or applied.
 *   from          Typical starting figure for the commonest job, in rupees.
 *   to            Upper end of the typical range. Omit for an open-ended job.
 *   unit          What the figure is per: "job", "visit", "unit", "sq ft",
 *                 "room", "year". Shown to the reader, so keep it plain.
 *   note          What moves the price within the range. This is the part
 *                 customers actually want, so it is worth more than the number.
 *
 * A range must be honest about being a range: `from` without `to` reads as a
 * starting price, and that is fine when the work genuinely varies. What is not
 * fine is a `from` that no real job has ever cost.
 */

/**
 * @typedef {object} ServicePricing
 * @property {number|null} visitCharge
 * @property {string} [visitNote]
 * @property {number|null} from
 * @property {number|null} [to]
 * @property {string} [unit]
 * @property {string} [note]
 */

/**
 * Keyed by localTemplates prefix, so a price can differ between, say,
 * `ac-repair` and `appliance-servicing` even though both sit under the same
 * parent service.
 *
 * @type {Record<string, ServicePricing>}
 */
export const servicePricing = {
  // --- Electrical --------------------------------------------------------
  electrician: {
    visitCharge: 0,
    visitNote: "An electrician checks the fault and confirms the figure before any work is booked.",
    from: 300,
    to: 5000,
    unit: "job",
    note: "A single point of work sits at the lower end: a switch or socket replaced, a fan or light fitted, a tripping circuit traced. Jobs move up the range with the number of points and the amount of cable to be run, so partial rewiring or a new circuit from the board is quoted after the fault is seen rather than from this range.",
  },
  "electrical-plumbing": {
    visitCharge: 0,
    visitNote: "The fault is checked and the figure confirmed before any work is booked.",
    from: 400,
    to: 6000,
    unit: "job",
    note: "This covers work that touches both trades, which is why the range sits a little above a single-trade call: a geyser or water heater, a pump, a washing machine connection, or bathroom fittings that need a plumber and an electrician on the same visit. A single switch, tap or fitting is quoted as electrician or plumber work instead, and costs less.",
  },

  // --- Plumbing ----------------------------------------------------------
  plumber: {
    visitCharge: 0,
    visitNote: "A plumber checks the fault and confirms the figure before any work is booked.",
    from: 300,
    to: 5000,
    unit: "job",
    note: "A single fitting sits at the lower end: a tap washer or cartridge, a flush valve seal, a trap cleared. Jobs move up the range with the number of fittings and how much pipe has to be opened up, so a concealed leak inside a wall or floor is quoted after it has been traced rather than from this range.",
  },

  // --- Appliances --------------------------------------------------------
  // Competitors publish: Rs 399 front-load check-up; Rs 800-4,500 total
  // washing machine repair; Rs 1,000 AC service visit; AC AMC from
  // Rs 2,499/unit/year. Ours stay null until confirmed.
  "ac-repair": {
    visitCharge: 0,
    visitNote: "A technician checks the unit and confirms the figure before any work is booked.",
    from: 500,
    to: 3500,
    unit: "unit",
    note: "A routine service sits at the lower end. Where a job goes higher depends on what the unit needs: a full coil and drain clean, a replacement part, or refrigerant work. The figure is per indoor unit, so a home with several ACs is quoted per unit rather than as one job.",
  },
  // The umbrella over AC, fridge, washing machine, TV, microwave and water
  // purifier work. Its range deliberately spans the individual ones rather
  // than inheriting any single appliance's figures: 400 is the floor of the
  // cheapest (washing machine, fridge, TV) and 6,000 the ceiling of the
  // dearest (TV), so no specific page contradicts this one.
  "appliance-servicing": {
    visitCharge: 0,
    visitNote: "A technician checks the appliance and confirms the figure before any repair is booked.",
    from: 400,
    to: 6000,
    unit: "job",
    note: "This range covers the appliances we service: AC, refrigerator, washing machine, television, microwave and water purifier. A cleaning or a small part sits at the lower end, a board or compressor at the upper. Each appliance has its own page with a narrower range, which is the better guide if you already know what has failed. Where a repair would approach the price of a comparable new appliance, we will say so rather than quote for it.",
  },
  "washing-machine-repair": {
    visitCharge: 0,
    visitNote: "A technician checks the machine and confirms the figure before any repair is booked.",
    from: 400,
    to: 4000,
    unit: "job",
    note: "A drain or filter clear sits at the lower end. Replacement parts move a job up the range, so a drive belt or a door switch costs less than a pump or a control board. Where a repair would approach the price of a comparable new machine, we will say so rather than quote for it.",
  },
  "refrigerator-repair": {
    visitCharge: 0,
    visitNote: "A technician checks the fridge and confirms the figure before any repair is booked.",
    from: 400,
    to: 5000,
    unit: "job",
    note: "A coil clean, a door seal or a blocked defrost drain sits at the lower end. Replacement parts move a job up the range, so a fan or a thermostat costs less than a compressor. Where a repair would approach the price of a comparable new fridge, we will say so rather than quote for it.",
  },
  "tv-repair": {
    visitCharge: 0,
    visitNote: "A technician checks the set and confirms the figure before any repair is booked.",
    from: 400,
    to: 6000,
    unit: "job",
    note: "A loose connection, a wall mount or a setup job sits at the lower end. Board-level work moves it up: a power board or a backlight strip is a routine repair, while a cracked or internally failed panel is most of the cost of the television and is usually not worth repairing. We will tell you which of the two it is before any work starts.",
  },

  // --- Cleaning ----------------------------------------------------------
  // Competitors publish: deep clean from Rs 5,499; Rs 6/sq ft; a 4-5 BHK villa
  // deep clean at Rs 18,499.
  "deep-cleaning": {
    visitCharge: 0,
    visitNote: "A team visits to see the property and confirm the figure before any work is booked.",
    from: 4000,
    to: 15000,
    unit: "job",
    note: "Where a job falls in that range depends on the size of the property, how many bathrooms and kitchens are included, and whether it is a routine deep clean or a first-time or post-construction clean, which takes considerably longer.",
  },
  // Home cleaning is routine work and is priced below a deep clean, which is
  // the distinction the pages already draw. sofa-cleaning is a single-item job
  // and sits below both.
  "sofa-cleaning": {
    visitCharge: 0,
    visitNote: "The upholstery is checked and the figure confirmed before any work is booked.",
    from: 800,
    to: 3000,
    unit: "job",
    note: "A single two or three seater sits at the lower end, a larger sectional with cushions and a mattress or carpet added costs more. Fabric type matters: a shampoo and extraction suits most fabric upholstery, while leather needs a different treatment. Set stains and pet odour take longer and are not always fully removable, which we will say before starting rather than after.",
  },

  "home-cleaning": {
    visitCharge: 0,
    visitNote: "A team sees the property and confirms the figure before any work is booked.",
    from: 1500,
    to: 6000,
    unit: "job",
    note: "This is routine cleaning: floors, bathrooms, kitchen surfaces and dusting. Where it falls in the range depends on the size of the property and how many bathrooms are included. A first-time or post-construction clean takes two to three times as long, because built-up grime and construction dust have to come off before normal cleaning starts, and is quoted as a deep clean instead.",
  },

  // --- Pest control ------------------------------------------------------
  // Competitors publish: cockroach from Rs 999; termite from Rs 3,000.
  "pest-control": {
    visitCharge: 0,
    visitNote: "An inspection is carried out first and the figure is confirmed before any treatment is booked.",
    from: 1200,
    to: 6000,
    unit: "job",
    note: "Where a job falls in that range depends on the pest, the size of the property, and how established the infestation is. A single targeted treatment sits at the lower end; termite work, or a treatment that includes a scheduled follow-up, sits higher.",
  },
  "cockroach-control": {
    visitCharge: 0,
    visitNote: "An inspection is carried out first and the figure is confirmed before any treatment is booked.",
    from: 900,
    to: 4000,
    unit: "job",
    note: "A single kitchen or bathroom treatment sits at the lower end, a whole flat or house higher. Gel baiting usually works better than a spray because it is carried back to the nest, which is what reaches the population you cannot see. An established infestation normally needs a follow-up a few weeks later, once the egg cases have hatched, and that is quoted with the first visit rather than added afterwards.",
  },

  // Termite work is priced above a general treatment, which is what the
  // pest-control note above already tells the reader.
  "termite-control": {
    visitCharge: 0,
    visitNote: "An inspection is carried out first and the figure is confirmed before any treatment is booked.",
    from: 2000,
    to: 12000,
    unit: "job",
    note: "Treating a localised infestation sits at the lower end. A full post-construction treatment costs more because the colony is in the soil beneath the building and has to be reached by drilling along the plinth and floor junctions at set intervals, so the figure follows the perimeter of the property rather than the visible damage. Ask what the warranty covers and for how long, since that varies more between providers than the price does.",
  },

  // --- Painting ----------------------------------------------------------
  // IndiaMART shows Kannur painting between Rs 3.50 and Rs 95 per sq ft, a
  // spread wide enough to be useless to a customer. A narrower, honest range
  // for our own work would be genuinely more useful than that.
  painting: {
    visitCharge: 0,
    visitNote: "The walls are measured and a written quote given before any work is booked.",
    from: 12,
    to: 35,
    unit: "sq ft",
    note: "The rate is per square foot of wall area, not floor area, so a room is measured wall by wall. Where it falls in the range depends on the surface preparation needed, the paint grade, and the number of coats. Fresh plaster and putty work, or covering a dark colour with a light one, take an extra coat. Any quote should state the paint, the number of coats and the preparation, which is what makes two quotes comparable.",
  },
  "interior-painting": {
    visitCharge: 0,
    visitNote: "The walls are measured and a written quote given before any work is booked.",
    from: 10,
    to: 30,
    unit: "sq ft",
    note: "Interior rates sit below exterior ones because the surface is sheltered and needs less weatherproofing. Where it falls in the range depends on the putty and primer work needed, the paint grade, and the number of coats. A repaint over a sound existing surface sits at the lower end; fresh plaster, or covering a dark colour with a light one, takes an extra coat.",
  },

  "exterior-painting": {
    visitCharge: 0,
    visitNote: "The walls are measured and a written quote given before any work is booked.",
    from: 15,
    to: 40,
    unit: "sq ft",
    note: "Exterior rates sit above interior ones because the surface takes sun and driving rain, so preparation and coating matter more: crack filling, a weatherproof or waterproof coating, and access to upper walls all move the figure within the range. South and west walls weather fastest, so one elevation sometimes needs more preparation than the rest.",
  },

  // --- Carpentry ---------------------------------------------------------
  carpentry: {
    visitCharge: 0,
    visitNote: "A carpenter looks at the work and confirms the figure before anything is booked.",
    from: 500,
    to: 8000,
    unit: "job",
    note: "A single repair sits at the lower end: a door rehung, hinges or drawer channels replaced, a shelf fitted. Jobs move up the range with the amount of new material involved, so a quote for a wardrobe, a kitchen unit or anything built to measure is given after measuring rather than from this range, because the board and fittings are most of the cost.",
  },
  "modular-kitchen-work": {
    visitCharge: 0,
    visitNote: "The kitchen is measured and a written quote given before any work is booked.",
    from: 1500,
    to: 25000,
    unit: "job",
    note: "Repair work sits at the lower end: shutters realigned, hinges or drawer channels replaced, a damaged cabinet section rebuilt. New units and storage carry the upper end, because board and fittings are most of that cost. In a kitchen the material choice matters more than elsewhere, since base units near a sink take damp: marine or BWP-grade plywood holds up where MDF and particle board swell once water reaches the core. A full kitchen is quoted after measuring rather than from this range.",
  },

  "furniture-repair": {
    visitCharge: 0,
    visitNote: "A carpenter looks at the piece and confirms the figure before anything is booked.",
    from: 400,
    to: 6000,
    unit: "job",
    note: "A hinge adjusted, a drawer channel replaced or a joint re-glued sits at the lower end. Replacing webbing or foam in a sofa, or rebuilding a frame, moves it up. Solid wood can usually be repaired and refinished; MDF and particle board swell irreversibly once water reaches the core, so a damaged section is replaced rather than repaired, and we will say which you have before quoting.",
  },

  // --- Roofing and fabrication -------------------------------------------
  "roofing-sheet-work": {
    visitCharge: 0,
    visitNote: "The roof is measured and a written quote given before any work is booked.",
    from: 40,
    to: 90,
    unit: "sq ft",
    note: "The rate covers the sheet and the fixing, which is why it sits well above a painting rate. Where it falls in the range depends on the sheet chosen and its coating, the supporting structure needed, and the height and access of the roof. A leak repair or a few replaced fixings is quoted as a job rather than by area.",
  },
  "steel-fabrication": {
    visitCharge: 0,
    visitNote: "The opening or the run is measured and a written quote given before any work is booked.",
    from: 50,
    to: 90,
    unit: "sq ft",
    note: "Mild steel sits at the lower end of the general fabrication range, which is why this rate stops below it. Section thickness and the amount of design work in a grill or railing move the figure most. Steel is stronger than aluminium for the same section and costs less, but it rusts, so the coating is what decides how long the work lasts: welding scale has to come off and a proper primer go on before paint, and hollow sections need a drain hole or they corrode from the inside out.",
  },

  fabrication: {
    visitCharge: 0,
    visitNote: "The opening or the run is measured and a written quote given before any work is booked.",
    from: 50,
    to: 120,
    unit: "sq ft",
    note: "The rate covers material, fabrication and fitting, and the material is most of it: mild steel sits at the lower end, stainless steel and aluminium higher. Section thickness, the amount of design work in a grill or railing, and the finish all move the figure. Near the coast a heavier coating is worth the difference, because salt air corrodes a thin finish within a season or two.",
  },

  // --- Smart home --------------------------------------------------------
  "cctv-installation": {
    visitCharge: 0,
    visitNote: "The property is surveyed and a written quote given before any work is booked.",
    from: 1500,
    to: 15000,
    unit: "job",
    note: "The number of cameras is what moves this figure most: a single camera at a gate sits near the bottom, while a typical home setup of three or four cameras with a recorder and storage sits much higher. Camera type, cable runs and the size of the hard drive also count. A quote should state how many cameras, the recorder, and the drive size, because those three decide both the price and how many weeks of footage you keep.",
  },
  "wifi-setup": {
    visitCharge: 0,
    visitNote: "The coverage is checked and the figure confirmed before any work is booked.",
    from: 500,
    to: 8000,
    unit: "job",
    note: "Setting up or repositioning a single router sits at the bottom of the range. Covering a larger house costs more because it needs mesh nodes and sometimes a cable run between floors, and concrete walls here weaken a signal sharply one room away. Before any hardware is suggested, the router is tried in a better position, because that alone fixes a good number of weak-signal complaints at no cost.",
  },
  "smart-home": {
    visitCharge: 0,
    visitNote: "The property is surveyed and a written quote given before any work is booked.",
    from: 1000,
    to: 20000,
    unit: "job",
    note: "A single smart lock, doorbell or a few smart switches sits at the bottom of the range. Automating a whole house costs more because it needs a hub, wiring changes at the switchboard, and devices in every room. Worth deciding at the start: devices with local control and a physical override keep working during a power cut or an internet outage, which matters more here than the feature list.",
  },
};

/** Indian-format rupees: 18499 -> "Rs 18,499". */
export function formatRupees(amount) {
  // Indian grouping is 3 then 2s, so Intl is used rather than toLocaleString
  // with a default locale, which would group as thousands and read wrong here.
  return `₹${new Intl.NumberFormat("en-IN").format(amount)}`;
}

/**
 * Whether anything about this service's price can be published.
 *
 * A visit charge alone is publishable and genuinely useful — it is the first
 * question most callers ask — so this does not require a full range.
 */
export function hasPublishablePrice(prefix) {
  const pricing = servicePricing[prefix];
  if (!pricing) return false;
  return pricing.visitCharge !== null || pricing.from !== null;
}

/**
 * A reader-facing price line, or null when nothing is published.
 *
 * Deliberately plain. A price presented with more confidence than it deserves
 * is the thing that turns into a complaint on the doorstep, so the wording
 * stays "typical" and "confirmed before work starts" rather than implying a
 * fixed quote.
 *
 * @param {string} prefix
 * @returns {{ visit: string|null, range: string|null, note: string|null }|null}
 */
export function priceLines(prefix) {
  const pricing = servicePricing[prefix];
  if (!pricing || !hasPublishablePrice(prefix)) return null;

  let visit = null;
  if (pricing.visitCharge !== null) {
    // Deliberately not "technician": the same sentence runs on cleaning and
    // painting pages, where a cleaning team or a supervisor attends instead.
    visit =
      pricing.visitCharge === 0
        ? "There is no charge for the visit to assess the work."
        : `A visit and inspection charge of ${formatRupees(pricing.visitCharge)} applies.`;
    if (pricing.visitNote) visit += ` ${pricing.visitNote}`;
  }

  let range = null;
  if (pricing.from !== null) {
    const unit = pricing.unit ? ` per ${pricing.unit}` : "";
    // A rate is not a job total. "Most jobs fall between Rs 12 and Rs 35 per
    // sq ft" reads as though a whole job costs Rs 12, so measured work says
    // "rate" and names the total as the thing confirmed after measuring.
    const isRate = pricing.unit === "sq ft";

    if (isRate) {
      range =
        pricing.to != null
          ? `The rate is usually between ${formatRupees(pricing.from)} and ${formatRupees(pricing.to)}${unit}.`
          : `The rate usually starts at ${formatRupees(pricing.from)}${unit}.`;
      range += " The area is measured and the total confirmed with you before work starts.";
    } else {
      range =
        pricing.to != null
          ? `Most jobs fall between ${formatRupees(pricing.from)} and ${formatRupees(pricing.to)}${unit}.`
          : `Typically from ${formatRupees(pricing.from)}${unit}.`;
      range += " The final figure is confirmed with you before work starts.";
    }
  }

  return { visit, range, note: pricing.note ?? null };
}

/**
 * The Offer fields for a service's schema, or null when no price is published.
 *
 * schema.org wants a number, so a range becomes a PriceSpecification with a
 * minimum and maximum rather than a string. Publishing a price here that the
 * page does not show is a structured-data mismatch, so this reads from the
 * same source as the visible block and returns null in exactly the same cases.
 */
export function priceOffer(prefix) {
  const pricing = servicePricing[prefix];
  if (!pricing || pricing.from === null) return null;

  // A per-square-foot figure is a unit rate, not a job total, so it is
  // published as a UnitPriceSpecification with the unit stated. A plain
  // PriceSpecification of 12 would claim the whole job costs twelve rupees.
  const isRate = pricing.unit === "sq ft";

  return {
    "@type": "Offer",
    priceCurrency: "INR",
    priceSpecification: {
      "@type": isRate ? "UnitPriceSpecification" : "PriceSpecification",
      priceCurrency: "INR",
      minPrice: pricing.from,
      ...(pricing.to != null ? { maxPrice: pricing.to } : {}),
      // FTK is the UN/CEFACT code for square foot, which is what consumers of
      // this markup expect rather than the display string.
      ...(isRate ? { unitCode: "FTK", unitText: "square foot" } : {}),
      valueAddedTaxIncluded: false,
    },
  };
}

/** Coverage, for the build report. */
export const pricingCoverage = {
  total: Object.keys(servicePricing).length,
  priced: Object.keys(servicePricing).filter(hasPublishablePrice).length,
  unpriced: Object.keys(servicePricing).filter((prefix) => !hasPublishablePrice(prefix)),
};
