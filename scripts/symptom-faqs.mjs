/**
 * Symptom questions, phrased the way a customer with a broken thing types.
 *
 * Why this exists
 * ---------------
 * Local service pages carried four FAQs, and two of them ("How do I book?",
 * "Do you charge a visit fee?") were word-for-word identical across all 2,891
 * pages. The other two swapped in a town name. Measured, two sibling town pages
 * came out 72% similar, and Search Console reports 555 pages under "Duplicate,
 * Google chose different canonical than user" — Google reading them as one page
 * with the name changed.
 *
 * Separately, the phrases people actually search — "MCB keeps tripping", "AC
 * leaking water", "washing machine not spinning" — already existed in the
 * `jobs` array of each localTemplates entry, but only as list items. A bullet
 * reading "MCB tripping issue" does not match the question "why does my MCB
 * keep tripping", and nothing on the page answered it.
 *
 * These entries fix both: a real answer to a real question adds words that are
 * about the fault rather than about the town, so sibling pages stop being
 * near-copies, and the question itself is the phrase being searched.
 *
 * What an answer must be
 * ----------------------
 * True, specific, and useful even to someone who then fixes it themselves.
 * Every cause listed here is ordinary trade knowledge; none of it is invented,
 * and none of it promises a result. Where a fault is genuinely dangerous the
 * answer says so plainly rather than implying a visit is always needed —
 * padding these with sales copy would make them worthless to the reader and,
 * since AI assistants extract FAQ answers verbatim, worthless as citations too.
 *
 * Keys are localTemplates prefixes. A prefix with no entry keeps the generic
 * FAQs alone, which is the current behaviour, so adding a template cannot
 * break the build.
 */

/** @typedef {[question: string, answer: string]} Faq */

/**
 * Kerala-specific notes used in several answers. Monsoon damp and coastal salt
 * air are the two things that genuinely change the diagnosis here, so they are
 * stated once and reused rather than reworded per category.
 */
const MONSOON = "During the monsoon this is more common, because damp walls and higher humidity change how fittings and insulation behave.";
const SALT_AIR = "Within a few kilometres of the coast, salt in the air corrodes contacts and metal parts faster than inland, so this recurs sooner.";

/** @type {Record<string, Faq[]>} */
export const symptomFaqs = {
  // --- Electrical --------------------------------------------------------
  electrician: [
    [
      "Why does my MCB keep tripping?",
      `An MCB trips to protect the circuit, so repeated tripping is a symptom, not a fault in itself. The usual causes are an overloaded circuit (too many high-draw appliances on one line), a short circuit in a fitting or appliance, or an earth leakage from damp. A quick test: unplug everything on that circuit and reset. If it holds, add appliances back one at a time to find the culprit. If it trips with nothing connected, the wiring itself needs checking. ${MONSOON} Do not tape, wedge or replace an MCB with a higher-rated one to stop it tripping — that removes the protection and is how wiring fires start.`,
    ],
    [
      "Why do my lights flicker or dim when an appliance starts?",
      "A brief dim when a motor starts — fridge, pump, AC — is normal, because the motor draws a surge current. Persistent flickering is not. It usually means a loose connection at a switchboard, joint or neutral, and a loose connection heats up where it is loose. If flickering is new, affects several points at once, or comes with a burning smell or warm switch plate, stop using that circuit and have it checked rather than waiting.",
    ],
    [
      "Why do I get a mild shock from a tap or appliance body?",
      "A tingle from a metal tap, washing machine body or geyser nearly always means the earth connection is missing or broken, and a live leakage is finding a path through you instead of to earth. It can be an appliance fault or an earthing fault in the installation. This is the one electrical symptom worth treating as urgent, not inconvenient: stop using the appliance, switch that circuit off at the board, and get it checked. A mild shock on a damp floor or with wet hands can be far from mild.",
    ],
    [
      "How do I know if my house wiring needs rewiring?",
      "Age alone is not the test. The signs that matter are repeated MCB tripping on more than one circuit, warm or discoloured switch plates, a burning smell near the board, cloth or rubber-sheathed cable instead of PVC, and no earth at socket points. Houses wired before the 1990s often have no dedicated earth and too few circuits for modern loads. A wiring inspection can tell you whether the problem is the whole installation or two or three circuits, which is a very different cost.",
    ],
    [
      "Why does one room have no power when the rest of the house is fine?",
      "That points to one circuit rather than the supply: usually a tripped MCB for that circuit, a loose neutral at the distribution board, or a failed joint in the run. Check the board first — one MCB down while the others are up confirms it. If resetting it holds, something on that circuit caused a momentary overload; if it trips again immediately, the fault is still present and the circuit should be left off.",
    ],
  ],


  // --- Plumbing ----------------------------------------------------------
  plumber: [
    [
      "How do I find a hidden water leak in a wall or floor?",
      "The standard check is the meter test: turn off every tap and water-using appliance, note the meter reading, and leave it for an hour or two. If the reading moves, water is going somewhere it should not. Damp patches, paint blistering, a persistently warm or cold spot on a floor, or a sudden rise in your bill point the same way. Finding the exact point usually needs a pressure test on the line rather than opening the wall at a guess.",
    ],
    [
      "Why does my tap keep dripping even when closed tight?",
      "In a conventional tap, a worn rubber washer or a scored seat means the tap cannot seal however hard it is turned — and forcing it accelerates the wear. In a quarter-turn or ceramic-disc tap, the cartridge is the part that fails. Both are inexpensive parts. A dripping tap wastes far more water than it looks: a steady drip runs into thousands of litres a year.",
    ],
    [
      "Why is my water pressure suddenly low?",
      "If it is low at every outlet, look upstream: supply timing, a partly closed main valve, a failed pump, or an empty or airlocked tank. If only one tap or shower is weak, the cause is almost always local — a clogged aerator or shower rose, which unscrews and rinses clean in minutes. Pressure that fell gradually over months usually means scale or sediment build-up in the line.",
    ],
    [
      "What causes a bad smell from a drain or floor trap?",
      "Almost always a dry or missing water seal. A trap holds a small amount of water that blocks sewer gas; in a bathroom or kitchen that goes unused, that water evaporates and the gas comes straight up. Pouring a mug of water down the trap fixes it if that is the cause. If the smell persists with the trap filled, the likely causes are a blocked vent, a damaged trap, or a partial blockage holding waste in the line.",
    ],
    [
      "Why does my toilet keep running after flushing?",
      "A continuously running cistern is usually the flush valve seal or the inlet float valve. The seal lets water trickle from cistern to pan, so the cistern never finishes filling; the float valve fails to shut off at the right level and water escapes down the overflow. Both are cheap parts, and both waste water continuously until replaced. A quick test: add a little colour to the cistern and wait without flushing — colour appearing in the pan confirms the flush valve seal.",
    ],
  ],


  "electrical-plumbing": [
    [
      "Why is there no hot water from my geyser?",
      "The common causes are a tripped MCB or ELCB on the geyser circuit, a failed heating element, a failed thermostat, or heavy scale on the element insulating it from the water. If the indicator does not light, the fault is on the electrical side; if it lights but the water stays cold, the element or thermostat is the likely cause. Water that is hot but noticeably slower to heat than it used to be usually means scale rather than failure.",
    ],
    [
      "Why does my geyser or washing machine trip the ELCB?",
      "An ELCB trips on earth leakage, and in a water-heating appliance that usually means moisture has reached something it should not — a degraded element, damaged insulation, or water in a connection. Unlike a nuisance overload trip, this one is doing exactly its job. Do not keep resetting it to get through a wash or a shower: an appliance leaking current to earth with water and bare feet nearby is the scenario the ELCB exists to prevent.",
    ],
  ],

  // --- Appliance: AC -----------------------------------------------------
  "ac-repair": [
    [
      "Why is my AC leaking water indoors?",
      "An indoor unit produces condensate, and it leaks inside when that water cannot get out: a blocked drain pipe (the most common cause by far, usually dust and algae), a drain line that has lost its downward slope, or a dirty filter causing the coil to ice and then overflow when it melts. Switch the unit off to stop the leak, and check the filter first — a clogged filter causes several AC faults and cleaning it is a ten-minute job.",
    ],
    [
      "Why is my AC running but not cooling?",
      "Work through it in order of likelihood: a dirty filter or coil restricting airflow, a set temperature or mode that is not actually calling for cooling (fan mode cools nothing), an outdoor unit that is not running, or low refrigerant. Low refrigerant matters because a sealed system does not consume gas — if it is low, there is a leak, and simply refilling it means paying again in a few months. Ask for the leak to be found, not just topped up.",
    ],
    [
      "Why does my AC smell bad when I switch it on?",
      `A musty smell on start-up is moisture and biological growth on the coil and in the drain tray, which is why it is strongest after the unit has sat unused. A proper service cleans the coil and tray rather than masking it. A burning or electrical smell is different and should be treated seriously — switch the unit off and have it checked. ${MONSOON}`,
    ],
  ],

  "appliance-servicing": [
    [
      "How often should a home appliance actually be serviced?",
      "For an AC in regular use, a clean before the hot season and a filter rinse every few weeks is the realistic baseline. Refrigerators mostly need the condenser coil kept free of dust and the door seal checked. Washing machines benefit from the inlet filter being cleaned and a drum cycle run occasionally. Most appliance failures we see are not sudden: they are a cheap maintenance item left until it damaged an expensive part.",
    ],
    [
      "Is it worth repairing an old appliance or replacing it?",
      "A rough rule: if the repair costs more than about a third of a comparable new unit and the appliance is past two-thirds of its expected life, replacement usually wins. The exception is a single failed part on an otherwise sound machine — a pump, a belt, a thermostat — which is often worth doing at almost any age. An honest technician will tell you which of the two you are looking at before any work starts.",
    ],
  ],

  // --- Appliance: washing machine ----------------------------------------
  "washing-machine-repair": [
    [
      "Why is my washing machine not spinning?",
      "The usual causes, in order: an unbalanced load, which makes the machine refuse to spin as a safety measure (redistribute the clothes and retry); a drain fault, since most machines will not spin until the water is out; a worn drive belt; a failed lid or door switch, which tells the machine it is unsafe to spin; or worn motor brushes. Try a redistributed load and a drain check first, because those two cost nothing and account for a large share of cases.",
    ],
    [
      "Why is my washing machine not draining?",
      "Nearly always a blockage rather than a failure: the drain pump filter clogged with lint, coins and hair, a kinked or raised drain hose, or a blocked standpipe. Most front-loaders have an accessible filter behind a small panel at the bottom front — clearing it solves a large share of drainage complaints. Keep a shallow tray handy, because water will come out with it.",
    ],
    [
      "Why does my washing machine shake or walk across the floor?",
      "Three causes account for most of it: transit bolts never removed after installation (on a new machine this is the first thing to check), feet that are not level or not locked, and an uneven or flexing floor. Persistent violent shaking on a correctly installed machine points at worn drum bearings, which is a larger repair and is usually accompanied by a loud rumbling during spin.",
    ],
  ],

  // --- Appliance: refrigerator -------------------------------------------
  "refrigerator-repair": [
    [
      "Why is my fridge not cooling but the light still works?",
      "Light and cooling are separate systems, so a working light only tells you the fridge has power. The common causes are a condenser coil thick with dust, a failed cooling fan, a door seal that no longer seals, a frost build-up blocking airflow from the freezer section, or a failed thermostat or compressor. Start with the two free checks: pull it out and clean the coils at the back, and test the seal by closing the door on a sheet of paper — if it slides out easily, the seal is letting cold out and humid air in.",
    ],
    [
      "Why is water collecting inside or under my fridge?",
      "Usually a blocked defrost drain. Every fridge melts frost periodically and routes that water to a tray above the compressor to evaporate; when the drain hole blocks, the water backs up inside or runs onto the floor. Clearing the drain hole at the back of the fridge compartment resolves it. Water only in the vegetable drawer is often condensation from produce stored uncovered, which is not a fault.",
    ],
    [
      "Why is my fridge running constantly or making a loud noise?",
      `A fridge that never cycles off is working harder than it should — dusty coils, a poor door seal, a thermostat set colder than necessary, or ambient heat around the unit. Loud noise narrows it down: a buzzing or rattling that changes when you touch the back panel is usually the compressor mount or fan, while a sharp clicking that repeats every few minutes often means the compressor is trying to start and failing. ${SALT_AIR}`,
    ],
  ],

  // --- Appliance: TV -----------------------------------------------------
  "tv-repair": [
    [
      "Why won't my TV turn on at all?",
      "Check the cheap possibilities before assuming a board failure: a standby light that is on means the TV has power and the fault is further in, while no light at all points at the supply, the cable, or the power board. Try a different socket, and try the TV's own buttons in case the remote is the problem. A TV that clicks or flashes the standby light in a repeating pattern is reporting an internal fault, and that pattern is genuinely useful information for whoever repairs it, so note it.",
    ],
    [
      "Why does my TV have sound but no picture?",
      "Sound without picture usually means the panel, backlight or the board driving them, rather than the input. A quick test that narrows it a long way: shine a torch close to the dark screen with the TV on. If you can faintly see a picture, the panel and processing are fine and the backlight has failed, which is a much smaller repair than a dead panel.",
    ],
  ],

  // --- Roofing -----------------------------------------------------------
  "roofing-sheet-work": [
    [
      "Why does my roof leak only during heavy rain?",
      `A roof that holds in light rain and leaks in heavy rain is usually not holed — it is being overwhelmed. Wind-driven rain pushes water sideways under sheet overlaps, gutters and valleys back up when they cannot clear the volume, and fixings that have loosened let water track along the screw. ${MONSOON} The leak also rarely appears below the entry point: water travels along a purlin or sheet before it drops, so the wet patch on your ceiling is often a metre or more from the actual gap.`,
    ],
    [
      "Why has my roofing sheet rusted around the screws?",
      `Rust that starts at fixings usually means the washer under the screw head has hardened and no longer seals, or the screw was overtightened and dimpled the sheet so water now pools around it. Once the coating is broken at that point, corrosion spreads under it. ${SALT_AIR} Replacing the fixings and sealing early is cheap; replacing a corroded sheet is not.`,
    ],
  ],

  fabrication: [
    [
      "Why has my metal gate or grill started rusting so quickly?",
      `Rust that returns within a year or two usually traces to preparation rather than paint quality: welding scale and mill finish left on the metal, no primer or the wrong primer, or paint applied over a surface that was already lightly rusted. Water also sits where it cannot drain — the inside of a hollow section with no drain hole will rust from within while the outside still looks sound. ${SALT_AIR}`,
    ],
    [
      "Why does my sliding gate jam or come off its track?",
      "The usual causes are debris in the track, a wheel bearing that has seized, a track that has shifted as the ground settled, or a gate frame that has racked out of square. Forcing a jammed gate tends to bend the guide, which turns an adjustment into a fabrication job. If the gate began catching at one specific point, check that point for a lifted track section or a stone before anything else.",
    ],
  ],

  // --- Cleaning ----------------------------------------------------------
  "deep-cleaning": [
    [
      "What is actually included in a deep clean, and how is it different from regular cleaning?",
      "Regular cleaning covers visible surfaces: floors, counters, bathrooms, dusting. A deep clean goes to the places a weekly clean never reaches — inside and on top of cabinets, behind and under appliances, fan blades, grouting, window tracks, switch plates, and skirting. It takes several hours rather than one, and most of the time goes on surfaces you do not normally see. It is worth asking any provider for the actual checklist before booking, because the term is used loosely.",
    ],
    [
      "How do I get rid of black mould on bathroom grouting and walls?",
      `Surface mould on grout and silicone can be cleaned, but it returns within weeks unless the moisture is addressed, because mould is a symptom of a damp surface that never dries. Ventilation during and after bathing matters more than the cleaning product. Recurring mould on a wall away from the shower usually means water is coming from somewhere else — a leaking pipe, a failed seal, or rising damp — and cleaning it is treating the stain rather than the cause. ${MONSOON}`,
    ],
  ],

  "home-cleaning": [
    [
      "How long does cleaning a house actually take?",
      "For a routine clean, roughly an hour to an hour and a half per bedroom-equivalent is a realistic guide, so a 3BHK is around half a day. A first-time or post-construction clean takes substantially longer — often two to three times — because built-up grime, paint specks and construction dust have to be removed before normal cleaning can start. Any quote given without knowing which of the two it is should be treated as a rough figure.",
    ],
  ],

  // --- Pest control ------------------------------------------------------
  "pest-control": [
    [
      "Why do cockroaches come back after treatment?",
      "Usually one of three reasons: the treatment killed the visible adults but not the egg cases, which hatch weeks later; the harbourage was never found, so the population simply re-emerged from behind a cabinet or in a drain void; or they are re-entering from a neighbouring unit, which is common in apartments and terraced buildings. A single spray is almost never enough for an established population — gel baiting works because it is carried back to the nest. Ask whether a follow-up is included before comparing prices.",
    ],
    [
      "How do I know if I have termites?",
      "The signs are specific: mud tubes about the width of a pencil running up a wall or plinth, timber that sounds hollow when tapped but looks sound, a thin paint surface that bubbles in a line, discarded wings near windows after rain, and door or window frames that have become soft at the base. Termites avoid light, so visible damage usually means a well-established colony. Treating one affected item does nothing if the colony is in the soil beneath the building.",
    ],
    [
      "Is pest control treatment safe with children or pets at home?",
      "Professional treatments use regulated products at prescribed concentrations, but safe use depends on following the re-entry interval — the time before the treated area can be occupied — and that varies by product and method. A gel bait in a kitchen cabinet and a space spray are not comparable. Ask which product is being used, what the re-entry period is, and what needs covering or removing beforehand. A provider who cannot answer that precisely is worth avoiding.",
    ],
  ],

  "termite-control": [
    [
      "What is the difference between pre-construction and post-construction termite treatment?",
      "Pre-construction treatment chemically treats the soil and foundation before and during building, creating a barrier beneath the structure — it is far cheaper and more thorough, but only possible before the floor goes down. Post-construction treatment works on a completed building by drilling at intervals along the plinth and floor junctions and injecting into the soil below. Post-construction can be very effective, but it is reaching the colony through a finished building rather than treating open ground, so it depends heavily on how carefully the drilling pattern is followed.",
    ],
  ],

  // --- Painting ----------------------------------------------------------
  painting: [
    [
      "Why is my paint peeling or blistering?",
      `Paint fails at the surface underneath it, not in the can. The usual causes are moisture in the wall, painting over a damp or dusty surface, skipping primer, or applying a new coat over an old one that had already lost its grip. Peeling in a defined patch rather than generally almost always means water is reaching that spot. Repainting over it without fixing the damp gives you the same patch again within a season. ${MONSOON}`,
    ],
    [
      "How long should an interior paint job actually last?",
      "On a properly prepared interior wall, a good emulsion should hold five to seven years before it looks tired, and exterior work typically less because of sun and rain. If a paint job fails within a year or two, preparation is the usual reason rather than the paint grade: putty applied too thick, no primer, or painting onto a surface that was never allowed to dry. Ask any quote to state the surface preparation, the primer, and the number of coats, not just the brand.",
    ],
  ],

  "exterior-painting": [
    [
      "Why do cracks keep reappearing on my exterior wall after painting?",
      "Hairline surface cracks in plaster can be filled and will stay filled. Cracks that return in the same place are structural movement or shrinkage, and paint cannot bridge them — the coating simply tears again at the same line. Diagonal cracks from the corners of windows and doors are the common pattern. Filling and repainting without addressing a moving crack is a repeating cost, so it is worth knowing which kind you have before paying for the same work twice.",
    ],
  ],

  // --- Carpentry ---------------------------------------------------------
  carpentry: [
    [
      "Why does my wooden door stick or stop closing properly?",
      `A door that sticks in some months and not others is absorbing moisture and swelling, which is normal behaviour for timber and worst in the monsoon. A door that has started sticking permanently is usually dropping instead — loose or worn hinges let the leaf sag until the top corner catches the frame. Tightening or replacing hinge screws fixes a surprising number of these. Planing a swollen door in the wet season is the common mistake, because it leaves a gap for the rest of the year. ${MONSOON}`,
    ],
    [
      "Can water-damaged or swollen furniture be repaired?",
      "It depends on the material. Solid wood tolerates damp and can usually be dried, sanded and refinished. Plywood can often be saved if the damage is caught early. MDF and particle board swell irreversibly once water reaches the core — the board itself breaks down, so the swollen section has to be replaced rather than repaired. If the damaged part is a cabinet shutter or a single panel, replacing that piece is usually far cheaper than the whole unit.",
    ],
  ],

  "furniture-repair": [
    [
      "Why have my cabinet or wardrobe doors stopped closing flush?",
      "Modern hinges are adjustable in three directions, and most misalignment is corrected with a screwdriver rather than new parts — a door sitting proud at one corner is usually a depth screw that has worked loose. If the hinge cup itself has pulled out of the board, the fixing hole has failed rather than the hinge, and it needs plugging and re-drilling to hold again. Doors that have sagged over time on a heavy wardrobe may need a third hinge rather than adjustment.",
    ],
  ],

  // --- Smart home / CCTV -------------------------------------------------
  "cctv-installation": [
    [
      "How many CCTV cameras does a typical home actually need?",
      "For most independent houses, coverage matters more than count: the main entrance, the approach or gate, and any secondary access such as a back door or terrace stair. That is usually three or four cameras. Placing them to cover approach paths rather than open ground is what makes footage useful — a camera showing a face at a gate is worth more than four showing a general view of a compound. Mounting height matters too: high enough to be out of reach, low enough to capture a recognisable face.",
    ],
    [
      "How long does CCTV footage stay stored?",
      "Storage duration depends on hard drive size, number of cameras, resolution and whether recording is continuous or motion-triggered. A common home setup with a 1TB drive and four cameras records roughly two to three weeks before overwriting the oldest footage. If you need longer retention, the options are a larger drive, motion-only recording, or lower resolution — and it is worth deciding that at installation rather than discovering the limit when you need footage from last month.",
    ],
  ],

  "wifi-setup": [
    [
      "Why is my Wi-Fi slow in some rooms but fine near the router?",
      "Wi-Fi weakens with distance and with what it passes through, and concrete walls, water tanks and metal attenuate it heavily — which is why signal often drops sharply one room away in a typical Kerala house. Before buying hardware, try moving the router: central, elevated and in the open usually beats a corner behind a TV by a large margin. If coverage is still short, a mesh node placed where the signal is still good (not where it is already weak) extends it properly, whereas a cheap repeater placed at the dead spot simply rebroadcasts a weak signal.",
    ],
    [
      "Why does my internet keep disconnecting at the same time each day?",
      "A disconnection that repeats on a schedule is rarely the router hardware. The common causes are an ISP-side session reset, a scheduled firmware update, interference from a neighbour's network or appliance on the same channel at a predictable time, or a power dip. Noting the exact times gives the ISP something to check against their logs, which gets you further than reporting that the internet is slow.",
    ],
  ],

  "smart-home": [
    [
      "What happens to my smart devices when the internet or power goes out?",
      "It depends on the device, and it is worth knowing before you buy. Smart locks and switches that keep local control continue working from a wall switch or key during an outage; cloud-only devices stop responding until the connection returns. Cameras stop recording unless the recorder is on a UPS. For an area with regular outages, the practical rule is to prefer devices with local control and a physical override, and to put the router and recorder on a small UPS.",
    ],
  ],
};

/**
 * A small stable hash of a string.
 *
 * Stable matters: the same town must pick the same questions on every build,
 * or each deploy would rewrite thousands of pages for no reason and look like
 * churn to a crawler. FNV-1a is used because it is short, dependency-free and
 * well spread for inputs this size; nothing here is security-sensitive.
 *
 * @param {string} value
 */
function stableHash(value) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    // FNV prime, via shifts so this stays in 32-bit integer range.
    hash = (hash + ((hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24))) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Symptom FAQs for a local template prefix, rotated per area.
 *
 * Giving every town the same full set made sibling pages MORE alike, not less:
 * measured, two sibling pages went from 72% to 82% similar, because ~2,300
 * identical characters were added to each. The per-page unique content did
 * grow, but the duplicate ratio is what Search Console reports under
 * "Duplicate, Google chose different canonical", and that got worse.
 *
 * So each area gets a rotating subset instead. Every question still reaches
 * readers somewhere, no page carries fewer than two, and two neighbouring
 * towns rarely show the same combination — which is the actual goal, since
 * sibling pages are what Google compares.
 *
 * Synonym prefixes resolve to their canonical page, so the caller passes the
 * primary prefix where one exists; an unknown prefix returns nothing and the
 * page keeps its generic FAQs, unchanged.
 *
 * @param {string} prefix
 * @param {string} [areaSlug] Rotates the selection. Omitted returns them all,
 *   which is what a service-wide page wants.
 * @returns {Faq[]}
 */
export function symptomFaqsFor(prefix, areaSlug) {
  const all = symptomFaqs[prefix] ?? [];
  if (!areaSlug || all.length <= 2) return all;

  // Two or three per page: enough to answer a real question and carry the
  // searched phrasing, few enough that neighbouring towns differ.
  const take = all.length >= 5 ? 3 : 2;
  const offset = stableHash(`${prefix}:${areaSlug}`) % all.length;

  return Array.from({ length: take }, (_, step) => all[(offset + step) % all.length]);
}

/** Count of prefixes covered, for the build report. */
export const symptomFaqCoverage = {
  prefixes: Object.keys(symptomFaqs).length,
  questions: Object.values(symptomFaqs).reduce((total, list) => total + list.length, 0),
};
