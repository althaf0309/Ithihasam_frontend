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
    [
      "Why does my water pump run but deliver no water?",
      "A pump that runs without delivering has almost always lost its prime: the casing has air in it instead of water, so the impeller spins against nothing. Refilling the pump casing through the priming plug usually restores it. If it loses prime repeatedly, the cause is air entering the suction line — a cracked foot valve, a leaking joint on the suction side, or a sump level that drops below the inlet. A pump left running dry overheats and damages its seal, so switch it off rather than leaving it to try.",
    ],
    [
      "Why has my bathroom wall become damp on the other side?",
      "Damp appearing on the far side of a bathroom wall is usually a concealed supply or waste line, a failed waterproofing layer behind the tiles, or grout and silicone that have cracked enough to let water through at the joint. The quickest way to narrow it: if the patch worsens only after a shower, it is coming from use; if it is constant, it is a pressurised supply line leaking continuously. Repainting over it without finding which one you have returns the same patch within a season.",
    ],
    [
      "Why do my taps or pipes bang when I turn the water off?",
      "That knock is water hammer: a column of moving water stopping abruptly and sending a shock wave back along the pipe. It is common with quarter-turn taps and solenoid valves in washing machines, which close fast. Loose pipe clips make it louder because the pipe is free to move and strike the wall. It is worth fixing rather than ignoring, since repeated shock loosens joints over time.",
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
    [
      "Why does my AC trip the MCB when it starts?",
      "An AC draws a large surge at start-up, so tripping at exactly that moment usually points to the circuit rather than the unit: an MCB rated too low, a shared circuit also feeding other loads, or a loose connection that cannot carry the surge. If it trips only in hot weather or after running a while, the compressor is working harder and drawing more, which can expose a marginal circuit. Fitting a higher-rated MCB without checking the cable size is the wrong fix — the cable, not the breaker, sets the safe limit.",
    ],
    [
      "How often should an AC be serviced, and what does a service actually include?",
      "For regular use, a thorough clean before the hot season plus a filter rinse every few weeks is the realistic baseline. A proper service cleans the indoor coil and blower wheel, flushes the drain line, washes the outdoor condenser, and checks operating pressures and electrical connections. A visit that only wipes the filter and sprays the front is not a service. Most of the cooling complaints we see are airflow problems from skipped cleaning rather than refrigerant faults.",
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
    [
      "Why does my appliance work intermittently rather than failing completely?",
      "Intermittent faults usually mean a connection or a component that changes with heat or vibration rather than one that has failed outright: a dry solder joint, a loose terminal, a relay with worn contacts, or a thermal cut-out opening as the appliance warms up. The useful thing to record is the pattern — whether it fails after a set running time, only when moved, or only on certain programmes. That pattern narrows the diagnosis more than the symptom alone and saves time on the visit.",
    ],
    [
      "Is it safe to keep using an appliance that smells of burning?",
      "No. A burning or hot-plastic smell from any appliance means something is overheating — a motor winding, a connection, or insulation — and the safe response is to switch it off at the socket and stop using it until it has been checked. New heaters and ovens can give off a mild smell on first use as manufacturing residue burns off, which passes within a few cycles. A smell that appears on an appliance you have used for years is not that, and continuing to run it risks the fault progressing.",
    ],
    [
      "Why does my appliance give a small shock when I touch it?",
      "A tingle from an appliance body means current is leaking to the casing and finding a path through you, which happens when the earth connection is missing, broken, or never present at that socket. It is not a quirk of an old machine and it does not get better. Stop using the appliance, switch that circuit off, and have both the appliance and the socket earthing checked. On a wet floor or with wet hands, the same leakage that feels like a tingle can be far more serious.",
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
    [
      "Why does my washing machine smell musty?",
      `Front-loaders trap water in the door gasket folds and the detergent drawer, and low-temperature washes never get hot enough to clear the residue, so biological growth builds up. Wiping the gasket dry, leaving the door ajar between washes, cleaning the drawer, and running an occasional hot maintenance cycle addresses it. A smell that persists after all that usually means residue in the drain pump filter or a partly blocked waste line rather than the drum. ${MONSOON}`,
    ],
    [
      "Why are my clothes coming out still dirty or covered in residue?",
      "The usual causes are overloading, too much detergent, or a blocked filter. Overloading leaves no room for clothes to move, so they cannot be cleaned properly; excess detergent does not rinse out and leaves white marks that look like residue. A clogged inlet filter reduces water fill so the machine washes with too little. Try a smaller load with the correct detergent dose before assuming a fault — this fixes it more often than any repair.",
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
    [
      "Why is ice building up in my freezer?",
      "Heavy frost usually means humid air is getting in and condensing: a door seal that no longer seals, a door left ajar or blocked by an overfull shelf, or on frost-free models a failed defrost heater or timer. Check the seal first by closing the door on a sheet of paper — if it pulls out easily, the seal is the problem and it is an inexpensive part. Ice build-up is worth clearing early, because it blocks the airflow vents and the fridge compartment stops cooling properly as a result.",
    ],
    [
      "Why is my fridge cold but the freezer is not, or the other way round?",
      "In most modern fridges a single cooling system serves both compartments and air is routed between them, so one section failing while the other works usually means an airflow fault rather than a dead compressor. The common causes are a failed evaporator fan, frost blocking the vent between compartments, or a damper stuck shut. That is useful to know before replacing anything: the compressor is the expensive part, and this symptom usually means it is fine.",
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
    [
      "Why does my TV screen have lines, patches or discoloured areas?",
      "Vertical or horizontal lines usually mean a failed connection between the panel and its driver board, which sometimes responds to reseating the ribbon connector. Dark or cloudy patches that are worse on bright scenes point at the backlight diffuser or a failed LED section. Coloured blotches that move when you press the frame indicate pressure on the panel. Panel faults are the one category where repair cost often approaches replacement, so it is worth getting that assessed before committing.",
    ],
    [
      "Why does my TV keep disconnecting from Wi-Fi or buffering?",
      "TVs usually have weaker Wi-Fi aerials than phones, so a signal your phone handles comfortably can still be marginal at the TV. The common causes are distance and walls, congestion on a crowded 2.4 GHz channel, or a router placed low and enclosed. If the TV is near the router and still drops, try the 5 GHz band; if it is far, a wired connection or a mesh node placed between the two is more reliable than any TV setting.",
    ],
    [
      "Should I repair an old LED TV or replace it?",
      "It depends which part failed. Power boards, main boards and backlight strips are usually economic to repair and the set will give years more use. A cracked or internally failed panel is not: the panel is most of the cost of the television, so the repair approaches the price of a new one. Any technician should be able to tell you which category your fault falls into before work starts, and that single answer decides it.",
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
    [
      "Why does my roof make loud cracking or banging noises?",
      "Metal roofing expands and contracts with temperature, and the noise is sheets moving against their fixings — loudest in the afternoon as the roof heats, and again as it cools. It becomes pronounced when fixings are overtightened so the sheet cannot move, or when the sheet has started to work loose. Occasional ticking is normal thermal movement. Loud banging that has recently started is worth checking, because it often means a fixing has let go.",
    ],
    [
      "Why does water drip from my roof even when it is not raining?",
      "That is almost always condensation, not a leak. Warm moist air rising from inside meets the cold underside of a metal sheet and condenses, then drips. It shows up on clear cold mornings rather than during rain, which is how you tell the two apart. The fix is insulation or an anti-condensation layer under the sheet plus better ventilation, not sealing the roof — sealing it more tightly usually makes condensation worse.",
    ],
    [
      "How long should a metal roofing sheet last here?",
      `In an inland Kerala location, a properly fixed coated steel sheet should give well over a decade before corrosion becomes a concern. Near the coast it is considerably less, and the fixings normally fail before the sheet does. What shortens it most is not the weather but the detail: cut edges left unsealed, overtightened screws dimpling the sheet so water pools, and dissimilar metals in contact, which corrode at the junction. ${SALT_AIR}`,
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
    [
      "Should I choose aluminium or steel for windows, grills and partitions?",
      "Steel is stronger and cheaper for the same section, so it suits gates, grills and structural work — but it rusts and needs its coating maintained. Aluminium does not rust, needs far less maintenance and suits windows, partitions and anything near the coast, but it is weaker section for section and costs more. The practical rule in a coastal or high-rainfall location is steel where strength matters and it can be maintained, aluminium where it cannot be easily reached or repainted.",
    ],
    [
      "Why has my welded joint cracked?",
      "A weld that cracks usually failed in preparation rather than strength: insufficient penetration so only the surface fused, welding over paint, rust or galvanising, or joining sections too thin for the heat used, which burns through and leaves a weak edge. Cracks that appear months later at the same point generally mean the joint is carrying movement it was never designed for — a gate that has dropped, or a frame flexing. Rewelding the same joint without addressing that movement gives you the same crack again.",
    ],
    [
      "How do I stop my grills and railings rusting again after repainting?",
      `Most repainting fails because it goes over the old problem. Rust must be removed back to bare metal rather than painted over, the surface must be dry and free of oil, and a suitable metal primer has to go on before the topcoat. Welding scale and mill finish also need removing, because paint does not grip them. Hollow sections should have a drain hole at the lowest point, since water trapped inside rusts the section from within while the outside still looks sound. ${SALT_AIR}`,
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
    [
      "How often does a home actually need a deep clean?",
      "For most households, two to three times a year is a reasonable rhythm, with the useful points being before a festival season, after the monsoon, and when moving in or out. Homes with young children, pets, heavy cooking or a dusty road outside justify more. The honest answer is that it depends on what regular cleaning already covers: if fans, cabinet tops and bathroom grouting are being done routinely, a deep clean is needed less often than the standard advice suggests.",
    ],
    [
      "Do I need to be at home during a deep clean, and what should I do beforehand?",
      "You do not need to stay throughout, but being there at the start and the end is worth it — the start to point out priorities and anything fragile, the end to check the work before the team leaves. Beforehand, clear valuables and documents away, empty cabinets you want cleaned inside, and say which surfaces need particular care, such as polished wood or a delicate stone counter. Most complaints about cleaning work come from unstated expectations rather than poor work.",
    ],
    [
      "Why do my floors look dull or streaky after cleaning?",
      "Usually too much cleaning product, or the wrong one for the surface. Detergent residue dries to a film that attracts dust and reads as dull, and on polished stone an acidic cleaner can etch the surface permanently. Streaks normally mean a dirty mop or water that was not changed often enough, so soil is being redistributed rather than removed. A plain water rinse pass after washing solves a surprising amount of this.",
    ],
  ],

  "home-cleaning": [
    [
      "How long does cleaning a house actually take?",
      "For a routine clean, roughly an hour to an hour and a half per bedroom-equivalent is a realistic guide, so a 3BHK is around half a day. A first-time or post-construction clean takes substantially longer — often two to three times — because built-up grime, paint specks and construction dust have to be removed before normal cleaning can start. Any quote given without knowing which of the two it is should be treated as a rough figure.",
    ],
    [
      "What is the difference between regular cleaning and a deep clean?",
      "Regular cleaning covers what you see and use: floors, counters, bathrooms, dusting, and the kitchen after cooking. A deep clean reaches what a weekly routine never does — inside and on top of cabinets, behind and under appliances, fan blades, grouting, window tracks, skirting and switch plates. A regular clean is measured in hours, a deep clean in half or full days. It is worth asking any provider for the actual checklist, because both terms are used loosely.",
    ],
    [
      "How do I keep a house clean for longer between visits?",
      "The highest-return habits are the dull ones: dealing with spills immediately before they set, a doormat and shoes-off at the entrance, which keeps most outdoor dust out, wiping the kitchen down after cooking rather than at the end of the week, and keeping bathrooms ventilated so damp does not become mould. None of it is a substitute for a thorough clean, but it noticeably lengthens how long one lasts.",
    ],
    [
      "Why do some rooms get dusty again within a day?",
      "Rooms facing a road or an unpaved surface take in dust continuously through open windows and gaps, and ceiling fans redistribute whatever settles. Fabric — curtains, upholstery, mattresses — holds dust and releases it back into the air with movement, which is why a room can look dusty again by evening. Cleaning soft furnishings and fan blades, not just hard surfaces, is what actually changes it.",
    ],
    [
      "Is it safe to clean with bleach and other products mixed together?",
      "No, and this matters more than it is usually taken to. Bleach mixed with an acidic cleaner, including many toilet and bathroom products, releases chlorine gas; mixed with ammonia-based cleaners, including some glass products, it produces chloramine. Both are genuinely dangerous in a small unventilated bathroom. Use one product at a time, rinse between them, and keep the window open or the fan running.",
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
    [
      "What should I do before and after a pest control treatment?",
      "Beforehand, clear food, utensils and pet bowls away from the treatment areas, empty the cabinets being treated, and cover aquariums with the pump switched off. Afterwards, respect the re-entry interval you were given, and do not mop the treated skirting and corners for the period advised — washing a residual treatment off within days is the most common reason it appears not to have worked. Ask for the re-entry time in hours rather than a vague instruction.",
    ],
    [
      "How do I stop mosquitoes breeding around my house?",
      "The species that matter here breed in clean standing water close to the house, not in distant drains, so the effective action is removing water that stands for more than a few days: plant saucers, discarded containers, blocked gutters, water tanks without proper lids, and the collars of unused pipes. A weekly walk around the property emptying anything holding water does more than any spray, because spraying kills adults while the next generation is already in the water.",
    ],
    [
      "Why do I have rats or mice, and how do they get in?",
      "They are following food and shelter, and they get in through gaps far smaller than people expect — a young rat needs about the width of a thumb. The usual entry points are drain openings without a trap, gaps where pipes and cables pass through walls, roof eaves, and damaged ventilators. Baiting alone rarely settles it if the entry remains, because the space simply gets reoccupied. Sealing entry points matters as much as the treatment.",
    ],
  ],

  "termite-control": [
    [
      "What is the difference between pre-construction and post-construction termite treatment?",
      "Pre-construction treatment chemically treats the soil and foundation before and during building, creating a barrier beneath the structure — it is far cheaper and more thorough, but only possible before the floor goes down. Post-construction treatment works on a completed building by drilling at intervals along the plinth and floor junctions and injecting into the soil below. Post-construction can be very effective, but it is reaching the colony through a finished building rather than treating open ground, so it depends heavily on how carefully the drilling pattern is followed.",
    ],
    [
      "How long does termite treatment last, and does it come with a warranty?",
      "A properly applied post-construction soil treatment generally gives several years of protection, and many providers offer a warranty of five to ten years with periodic inspection. What matters more than the headline number is what the warranty actually covers: re-treatment only, or damage as well, and whether it is void if you alter the drilled plinth with new flooring or landscaping. Ask for those terms in writing before comparing two quotes, because the cheaper one is often the narrower one.",
    ],
    [
      "Can termites be treated without drilling my floor?",
      "Drilling along the plinth and floor junctions is the standard method, because the colony is in the soil beneath the building and the chemical has to reach it. Bait systems placed around the perimeter are the main alternative and avoid drilling, but they work more slowly and need monitoring over months. Surface sprays on visible damage treat the symptom and leave the colony intact, so a quote that involves neither drilling nor baiting is unlikely to resolve an established infestation.",
    ],
    [
      "Does termite damage mean my furniture or door frames have to be replaced?",
      "Not necessarily, and it is worth assessing before discarding anything. Solid wood with surface galleries can often be treated and retained if the structure is sound. What cannot be saved is timber that has been hollowed internally, which is common in door and window frames at the base where they meet damp floor level. Tapping along the piece tells you a lot: a hollow sound where it should be solid means the inside has gone, however intact the surface looks.",
    ],
    [
      "Why have termites come back after a previous treatment?",
      "The usual reasons are that the colony was never reached, only the visible workers were killed; that the treated barrier was broken afterwards by new flooring, plumbing work or landscaping; or that a neighbouring colony has moved in through untreated ground. Termites forage over a wide area underground, so an untreated strip at one side of a building is enough. A reputable re-treatment should start by finding where the barrier failed rather than repeating the same application.",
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
    [
      "How much paint will my house need, and how is that calculated?",
      "Coverage is calculated from wall area, not floor area: height times length for each wall, less major openings, then divided by the paint's stated coverage per litre and multiplied by the number of coats. Fresh plaster and putty absorb considerably more on the first coat, and a dark colour being covered by a light one usually needs an extra coat. A quote that gives you a total without stating the number of coats is not comparable with one that does.",
    ],
    [
      "How long should I wait before painting a newly plastered or repaired wall?",
      "New plaster needs to cure and dry before painting, and the common advice is several weeks rather than days — painting too early traps moisture behind the film and produces peeling and patchy finish within months. The practical test is whether the surface still feels cool and damp to the touch and whether dark patches remain. In the monsoon this takes substantially longer than the same work would in dry weather, which is worth planning around rather than rushing.",
    ],
    [
      "Why does the colour look different on my wall than on the sample card?",
      "Three reasons, all normal. Light changes it — a colour chosen under shop lighting reads differently in a north-facing room or under warm bulbs. Scale exaggerates it, so a shade that looks subtle on a card looks much stronger across a whole wall. And the surface underneath affects it: the same paint over grey putty and over white primer will not match until enough coats cover it. Painting a test patch and looking at it across a full day is the only reliable check.",
    ],
  ],

  "exterior-painting": [
    [
      "Why do cracks keep reappearing on my exterior wall after painting?",
      "Hairline surface cracks in plaster can be filled and will stay filled. Cracks that return in the same place are structural movement or shrinkage, and paint cannot bridge them — the coating simply tears again at the same line. Diagonal cracks from the corners of windows and doors are the common pattern. Filling and repainting without addressing a moving crack is a repeating cost, so it is worth knowing which kind you have before paying for the same work twice.",
    ],
    [
      "When is the best time of year to paint the outside of a house here?",
      "The dry months are the only sensible window. Exterior paint needs the surface dry when it goes on and several hours of dry weather to cure, and a wall that looks dry after the monsoon often still holds moisture deeper in. Painting ahead of the rains without allowing that drying time is the most common reason exterior work fails early. Planning the job for the dry season and accepting a wait is cheaper than repainting a year later.",
    ],
    [
      "How long should exterior paint last, and what makes it fail early?",
      "On well-prepared masonry, a good exterior emulsion typically holds several years before it dulls, less on walls taking direct afternoon sun and driving rain. Early failure is almost always preparation: painting over a damp or chalky surface, skipping primer, or coating over an old film that had already lost its grip. South and west walls weather fastest, so it is normal for one elevation to need attention before the rest.",
    ],
    [
      "Should I waterproof my exterior wall or just repaint it?",
      "They solve different problems. Repainting restores appearance and gives some water resistance; a waterproof coating is thicker, bridges hairline cracks and is meant for walls that actually take water in. If you have damp showing on the inside face, repainting the outside will not stop it. The honest check is whether the damp follows rain. If it does, the wall is letting water through and needs the waterproofing and the cracks addressed first.",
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
    [
      "Which board material should I use for kitchen and wardrobe work here?",
      "In a humid, high-rainfall climate the choice matters more than it does elsewhere. Marine or BWP-grade plywood handles damp best and suits kitchen base units, bathroom vanities and anything near water. Commercial plywood is adequate for dry areas. MDF and particle board give the smoothest finish for shutters but swell irreversibly once water reaches the core, so they are a poor choice at floor level or around a sink. Mixing them sensibly by location usually beats using one material throughout.",
    ],
    [
      "How do I protect wooden furniture from termites and borer?",
      "Keep timber away from direct contact with damp floors and external walls, since that is the usual route in, and deal with leaks promptly. Fine powder collecting beneath a piece means an active borer infestation rather than ordinary dust and is worth acting on early. For new work, treated timber and treated plywood are available and cost noticeably less than replacing a wardrobe. Polish and paint also help, because an unsealed underside is the part that usually gets attacked.",
    ],
    [
      "Why has my wooden furniture developed cracks or gaps at the joints?",
      "Timber moves with humidity, taking in moisture in the wet season and releasing it in the dry, and that cycle opens joints over time — particularly on pieces made from wood that was not properly seasoned. Gaps that appear seasonally and partly close again are normal movement. A joint that has opened permanently usually means the glue has failed or the piece is carrying weight it was not designed for, and re-gluing without addressing the load gives the same result again.",
    ],
  ],

  "furniture-repair": [
    [
      "Why have my cabinet or wardrobe doors stopped closing flush?",
      "Modern hinges are adjustable in three directions, and most misalignment is corrected with a screwdriver rather than new parts — a door sitting proud at one corner is usually a depth screw that has worked loose. If the hinge cup itself has pulled out of the board, the fixing hole has failed rather than the hinge, and it needs plugging and re-drilling to hold again. Doors that have sagged over time on a heavy wardrobe may need a third hinge rather than adjustment.",
    ],
    [
      "Can a sagging sofa or bed be repaired, or does it need replacing?",
      "Sagging is usually the support rather than the frame, and support is repairable. In a sofa it is typically broken webbing or springs under the seat, or foam that has compressed past recovery; both are replaceable at a fraction of the price of new furniture. In a bed it is usually a cracked centre rail or a missing centre leg, which is a straightforward fix. Replacement only really makes sense when the frame itself has failed at several joints.",
    ],
    [
      "Why are my drawers sticking or falling out of line?",
      "On a runner-type drawer, the usual causes are debris in the channel, a bent runner, or screws that have worked loose so the runner is no longer parallel. On an older wooden drawer, seasonal swelling is the common cause and it eases in dry weather. A drawer that has started dropping at the front usually means the cabinet itself has racked slightly out of square, which is worth checking before adjusting the drawer to match a frame that is moving.",
    ],
    [
      "Is it worth repolishing old wooden furniture?",
      "Usually yes, if the piece is solid wood. Sanding back and refinishing removes surface damage, water rings and faded polish, and solid timber can take this several times over its life. Veneered furniture is different: the veneer layer is thin, and aggressive sanding goes straight through it. The deciding question is not the age of the piece but whether it is solid wood or veneer, and that is visible at any exposed edge.",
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
    [
      "Can I view my CCTV cameras on my phone when I am away?",
      "Yes, and that is standard on current recorders. It needs the recorder connected to your router and an app paired to it, and a broadband connection with enough upload speed, since video has to travel out of the house rather than in. Remote viewing stops when the power or internet is out, so a small UPS on the router and recorder is worth considering. Change the default password when it is set up, because recorders left on factory credentials are routinely found and accessed from outside.",
    ],
    [
      "Do CCTV cameras work at night, and how well?",
      "Most home cameras use infrared and produce a usable black-and-white image at night, typically to somewhere between fifteen and thirty metres depending on the model. The common disappointment is not range but reflection: an infrared camera behind glass, or pointed at a nearby wall or a glossy gate, lights up the surface and washes out the picture. Colour night vision needs ambient light, so a camera advertised that way still depends on a porch or street light being on.",
    ],
    [
      "Are there rules about where I can point a security camera?",
      "Covering your own property, entrance and approach is normal and expected. Pointing a camera so it records inside a neighbour's house or windows, or covers a shared space in a way that monitors other residents, is where it becomes a dispute and potentially a legal matter. The practical guidance at installation is to frame your own boundary and entry points, and to angle away from neighbouring windows even where a wider view would be technically possible.",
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
    [
      "Should I use a mesh system or a range extender?",
      "A mesh system is better in almost every case where you can choose. Extenders rebroadcast whatever signal reaches them, so one placed at the dead spot simply repeats a weak signal, and most halve throughput in the process. Mesh nodes are designed to work together, hand devices between them without dropping, and keep one network name throughout. An extender is a reasonable budget fix for one stubborn room; a mesh is the right answer for a whole house.",
    ],
    [
      "Should my devices use the 2.4 GHz or 5 GHz band?",
      "5 GHz is faster but travels less far and is stopped more easily by walls, so it suits devices near the router — a TV, a desktop, a laptop in the same room. 2.4 GHz is slower but reaches further and penetrates better, so it suits a phone moving around the house, a camera at the gate, or anything in a far room. Most routers now publish both under one name and choose automatically, which is usually fine; splitting them manually is worth doing only when a specific device keeps choosing badly.",
    ],
    [
      "How do I know if my Wi-Fi problem is the router or my internet connection?",
      "Run a speed test standing next to the router, then repeat it in the room where it is slow. If it is fast beside the router and slow elsewhere, the problem is Wi-Fi coverage and no amount of upgrading the plan will fix it. If it is slow in both places, the connection or the ISP is the issue and that is a call to them. Doing this one check before buying hardware or changing plan saves most of the money people spend on the wrong fix.",
    ],
  ],

  "smart-home": [
    [
      "What happens to my smart devices when the internet or power goes out?",
      "It depends on the device, and it is worth knowing before you buy. Smart locks and switches that keep local control continue working from a wall switch or key during an outage; cloud-only devices stop responding until the connection returns. Cameras stop recording unless the recorder is on a UPS. For an area with regular outages, the practical rule is to prefer devices with local control and a physical override, and to put the router and recorder on a small UPS.",
    ],
    [
      "Will smart devices from different brands work together?",
      "Not automatically. Devices mostly cooperate through a platform — Google Home, Alexa, Apple Home — or through the newer Matter standard, and anything outside what your chosen platform supports ends up in its own separate app. The practical approach is to pick the platform first and check compatibility before buying each device, rather than accumulating devices and discovering later that three apps are needed to turn the lights off.",
    ],
    [
      "Is a smart lock safe, and what happens if it fails?",
      "A good smart lock is mechanically as strong as a conventional one; the difference is the electronics in front of it. The questions worth asking are whether it has a physical key override, what happens when the batteries die, and whether it can be unlocked from outside without the network. Models with a key override and a low-battery warning are the sensible choice for a main door. Avoid anything whose only way in depends on a working internet connection.",
    ],
    [
      "Do smart devices keep working during a power cut?",
      "Mains-powered devices stop with the power, and anything that depends on the router stops as soon as that loses power even if the device itself has a battery. Battery devices such as sensors and some locks carry on but cannot be reached remotely without the network. For an area with regular outages, the practical setup is a small UPS on the router and recorder, and a preference for devices with local control and a manual override.",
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
