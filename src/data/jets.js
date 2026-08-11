// Central jet configuration — every jet-specific piece of the experience
// (copy, specs, dossier, camera/part-focus rig, model swaps) lives here so
// HeroScene / ScrollSections / SpecCounters / DetailPanel stay generic and
// simply render whichever jet is selected.

export const JETS = [
  {
    id: "f22",
    name: "F-22 Raptor",
    shortName: "F-22",
    manufacturer: "Lockheed Martin · USAF",
    tagline: "Air Superiority · Fifth Generation",
    fleetDesc:
      "The benchmark of air dominance. A fifth-generation stealth fighter that sees first, shoots first, and leaves before it is ever detected.",
    modelPath: "/models/f22.glb",

    // No override — the F-22 glb ships with its own baked textures.
    materialOverride: null,

    // Named mesh groups from the F-22 glb, used to target the spotlight.
    partGroups: {
      airframe: ["F-22-airframe"],
      cockpit: ["F-22-canopy", "F-22-cockpit", "F-22-hud", "F-22-instrGlass"],
      landingGear: ["F-22-landingOff", "F-22-landingOn", "F-22-landingOnLight"],
    },

    // Per-section highlight weight (1 = full brightness, low = dimmed).
    // Index matches the 6 scroll sections below: hero, airframe, cockpit,
    // propulsion, armament, gear.
    focus: [
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
      { airframe: 0.28, cockpit: 1, landingGear: 0.22, other: 0.28 },
      { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
      { airframe: 1, cockpit: 0.22, landingGear: 0.22, other: 1 },
      { airframe: 0.28, cockpit: 0.22, landingGear: 1, other: 0.28 },
    ],

    // One camera viewpoint per section (theta/phi = orbit angle, radiusScale
    // multiplies the whole-jet fit radius, look picks a named anchor point —
    // "center", "cockpit", "rear", or "landingGear" — computed from the
    // model's own bounding boxes, blended toward the jet's overall center).
    cameraPoses: [
      { theta: 0.5, phi: 1.15, radiusScale: 1.0, look: { anchor: "center", blend: 0 } },
      { theta: 1.3, phi: 1.0, radiusScale: 0.95, look: { anchor: "center", blend: 0 } },
      { theta: 0.25, phi: 1.25, radiusScale: 0.5, look: { anchor: "cockpit", blend: 0.7 } },
      { theta: 2.6, phi: 1.05, radiusScale: 0.65, look: { anchor: "rear", blend: 0.6 } },
      { theta: 3.3, phi: 1.2, radiusScale: 0.6, look: { anchor: "center", blend: 0 } },
      { theta: 4.0, phi: 1.85, radiusScale: 0.55, look: { anchor: "landingGear", blend: 0.75 } },
    ],

    // Model swaps, keyed to a scroll section index (into `sections` below).
    swaps: [
      {
        id: "engine",
        modelPath: "/models/engine.glb",
        sectionIndex: 3, // propulsion
        fadeIn: [0.52, 0.57],
        fadeOut: [0.63, 0.68],
        fitMargin: 1.05,
        materialOverride: { color: "#2e3136", metalness: 0.92, roughness: 0.28 },
      },
      {
        id: "missile",
        modelPath: "/models/missile.glb",
        sectionIndex: 4, // armament
        fadeIn: [0.72, 0.77],
        fadeOut: [0.83, 0.88],
        fitMargin: 1.15,
        materialOverride: null, // keep the missile's own textured materials
      },
    ],

    sections: [
      {
        id: "hero",
        label: "Air Superiority · Fifth Generation",
        title: "F-22\nRAPTOR",
        desc: "The benchmark of air dominance. A fifth-generation stealth fighter that sees first, shoots first, and leaves before it is ever detected.",
        align: "left",
      },
      {
        id: "airframe",
        label: "01 — Airframe & Stealth",
        title: "Invisible\nby Design",
        desc: "Faceted, planform-aligned shaping and radar-absorbent materials give the Raptor an exceptionally low radar cross-section from every angle.",
        align: "left",
      },
      {
        id: "cockpit",
        label: "02 — Cockpit & Avionics",
        title: "Total\nAwareness",
        desc: "A glass cockpit fused with the AN/APG-77 radar detects, tracks, and engages multiple targets at long range — one clear tactical picture.",
        align: "right",
      },
      {
        id: "propulsion",
        label: "03 — Propulsion",
        title: "Supercruise\nPower",
        desc: "Two Pratt & Whitney F119 turbofans in the 35,000-lb-thrust class sustain supersonic flight without afterburner — up to Mach 1.8.",
        align: "left",
      },
      {
        id: "armament",
        label: "04 — Armament",
        title: "Silent,\nThen Lethal",
        desc: "All primary weapons ride in internal bays to preserve the Raptor's stealth profile — six AIM-120 AMRAAM and two AIM-9 Sidewinder, released in the split second it takes to fire.",
        align: "right",
      },
      {
        id: "gear",
        label: "05 — Landing Systems",
        title: "Ground\nto Sky",
        desc: "Retractable tricycle landing gear engineered for high-speed operations, deploying and stowing in seconds.",
        align: "right",
      },
    ],

    specs: [
      { label: "Max Speed", value: 2.25, suffix: " Mach", decimals: 2 },
      { label: "Total Thrust", value: 70000, suffix: " lb", decimals: 0 },
      { label: "Service Ceiling", value: 65000, suffix: " ft", decimals: 0 },
      { label: "Supercruise", value: 1.8, suffix: " Mach", decimals: 1 },
      { label: "Rate of Climb", value: 62000, suffix: " ft/min", decimals: 0 },
    ],

    dossier: {
      title: "F-22 Raptor · Full Dossier",
      tabs: [
        {
          id: "overview",
          label: "Overview",
          heading: "Air Dominance, Defined",
          body: "The Lockheed Martin F-22 Raptor is a fifth-generation stealth air-superiority fighter. Combining all-aspect stealth, supercruise, thrust-vectoring agility, and sensor fusion, it can see first, shoot first, and leave before it is ever detected — an undefeated benchmark since entering service in 2005.",
          facts: [
            ["First Flight", "1997"],
            ["Entered Service", "2005"],
            ["Crew", "1 (single seat)"],
            ["Length", "62 ft"],
          ],
        },
        {
          id: "armament",
          label: "Armament",
          heading: "Silent, Then Lethal",
          body: "All primary weapons ride in internal bays to preserve the Raptor's stealth profile — no external stores to betray it on radar. Bay doors open only for the split second it takes to fire.",
          facts: [
            ["Internal Gun", "M61A2 20mm (480 rds)"],
            ["Air-to-Air", "6× AIM-120 AMRAAM"],
            ["Short-Range", "2× AIM-9 Sidewinder"],
            ["Strike Option", "2× GBU-32 JDAM"],
          ],
        },
        {
          id: "systems",
          label: "Systems",
          heading: "The Sensor Advantage",
          body: "The AN/APG-77 AESA radar detects, tracks, and engages multiple targets at long range with a low probability of intercept. Fused avionics present the pilot with one clear tactical picture, enabling first-look, first-kill engagements.",
          facts: [
            ["Radar", "AN/APG-77 AESA"],
            ["Engines", "2× P&W F119-PW-100"],
            ["Thrust (each)", "35,000 lb"],
            ["Thrust Vectoring", "±20° pitch"],
          ],
        },
      ],
    },
  },

  {
    id: "rafale",
    name: "Dassault Rafale",
    shortName: "Rafale",
    manufacturer: "Dassault Aviation · Marine Nationale",
    tagline: "Omnirole · 4.5 Generation",
    fleetDesc:
      "France's do-it-all fighter — air superiority, deep strike, and reconnaissance from a single canard-delta airframe that adapts role to role, sortie to sortie.",
    modelPath: "/models/rafale.glb",

    // The source glb ships with a plain white default material — replace
    // every mesh with a premium dark aircraft-grey metallic finish so it
    // reads as intentional and catches the scene's red rim light.
    materialOverride: { color: "#52565d", metalness: 0.75, roughness: 0.4 },

    // The Rafale glb only carries three reliably distinct named nodes —
    // "cokpit", "reacteur" (engine) and "bombe" (ordnance). Only the
    // cockpit group is used for spotlighting; the rest fall back to
    // "other" and simply stay fully lit (see `focus` below).
    partGroups: {
      airframe: [],
      cockpit: ["cokpit"],
      landingGear: [],
    },

    // 7 sections now: hero, airframe, cockpit, propulsion, armament,
    // deep strike, gear. Cockpit (index 2) is the only group reliably
    // tagged in the source glb, so it's the only row that dims the rest —
    // everywhere else just stays fully lit (see `partGroups` above).
    focus: [
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 0.28, cockpit: 1, landingGear: 0.28, other: 0.28 },
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
      { airframe: 1, cockpit: 1, landingGear: 1, other: 1 },
    ],

    // Same 6 F-22 viewpoints for hero/airframe/cockpit/propulsion/armament/
    // gear, with a bespoke 7th pose inserted before gear for the new Deep
    // Strike (SCALP) section — a fresh orbit angle so it doesn't repeat the
    // armament shot.
    cameraPoses: [
      { theta: 0.5, phi: 1.15, radiusScale: 1.0, look: { anchor: "center", blend: 0 } },
      { theta: 1.3, phi: 1.0, radiusScale: 0.95, look: { anchor: "center", blend: 0 } },
      { theta: 0.25, phi: 1.25, radiusScale: 0.5, look: { anchor: "cockpit", blend: 0.7 } },
      { theta: 2.6, phi: 1.05, radiusScale: 0.65, look: { anchor: "rear", blend: 0.6 } },
      { theta: 3.3, phi: 1.2, radiusScale: 0.6, look: { anchor: "center", blend: 0 } },
      { theta: 3.75, phi: 1.15, radiusScale: 0.62, look: { anchor: "center", blend: 0 } },
      { theta: 4.0, phi: 1.85, radiusScale: 0.55, look: { anchor: "landingGear", blend: 0.75 } },
    ],

    // 3 swaps now, spaced evenly across the 7-section scroll range (markers
    // at i/6: propulsion 0.5, armament 0.667, deep strike 0.833) with the
    // same rise/hold/fall proportions the F-22 uses, scaled down to fit the
    // tighter gaps between sections — each window has room to fully resolve
    // (jet back, camera settled) before the next one starts rising.
    swaps: [
      {
        id: "engine",
        modelPath: "/models/engine.glb",
        sectionIndex: 3, // propulsion
        fadeIn: [0.433, 0.475],
        fadeOut: [0.525, 0.567],
        fitMargin: 1.05,
        materialOverride: { color: "#2e3136", metalness: 0.92, roughness: 0.28 },
      },
      {
        id: "meteor",
        modelPath: "/models/meteor.glb",
        sectionIndex: 4, // armament
        fadeIn: [0.6, 0.642],
        fadeOut: [0.692, 0.733],
        fitMargin: 1.15,
        // meteor.glb ships untextured (plain white) — force the same dark
        // gunmetal finish as the engine so it reads as premium hardware.
        materialOverride: { color: "#2e3136", metalness: 0.9, roughness: 0.3 },
      },
      {
        id: "scalp",
        modelPath: "/models/scalp.glb",
        sectionIndex: 5, // deep strike
        fadeIn: [0.767, 0.808],
        fadeOut: [0.858, 0.9],
        fitMargin: 1.15,
        // scalp.glb is textured, but with Ukraine/UK roundels and "STORM
        // SHADOW" callouts that don't belong on a French Rafale showcase —
        // the dark override conveniently replaces them and matches the
        // engine/meteor finish.
        materialOverride: { color: "#2e3136", metalness: 0.9, roughness: 0.3 },
      },
    ],

    sections: [
      {
        id: "hero",
        label: "Omnirole · 4.5 Generation",
        title: "DASSAULT\nRAFALE",
        desc: "France's do-it-all fighter — air superiority, deep strike, and reconnaissance from a single canard-delta airframe that adapts role to role, sortie to sortie.",
        align: "left",
      },
      {
        id: "airframe",
        label: "01 — Airframe & Aerodynamics",
        title: "Canard\nDelta",
        desc: "A close-coupled canard-delta layout and extensive composite structure give the Rafale exceptional agility across the flight envelope, plus a reduced radar signature from key aspects.",
        align: "left",
      },
      {
        id: "cockpit",
        label: "02 — Cockpit & Avionics",
        title: "Fused\nPicture",
        desc: "The RBE2 active electronically scanned array radar and Spectra electronic-warfare suite feed a glass cockpit that fuses sensor data into a single tactical picture for the pilot.",
        align: "right",
      },
      {
        id: "propulsion",
        label: "03 — Propulsion",
        title: "Twin\nSafran",
        desc: "Two Safran M88 turbofans deliver roughly 11,250 lb dry and 17,000 lb thrust each with afterburner — enough for sustained high-alpha maneuvering and short-field takeoffs.",
        align: "left",
      },
      {
        id: "armament",
        label: "04 — Armament",
        title: "Beyond\nVisual Range",
        desc: "MICA and Meteor missiles cover the full air-to-air spectrum — infrared close-in kills to beyond-visual-range intercepts guided by an active radar seeker with a no-escape zone stretching past 100 km.",
        align: "right",
      },
      {
        id: "deepStrike",
        label: "05 — Deep Strike",
        title: "Deep\nStrike",
        desc: "The SCALP-EG cruise missile gives the Rafale a 250-plus km stand-off strike reach against high-value fixed targets — launched low, fast, and terrain-hugging.",
        align: "left",
      },
      {
        id: "gear",
        label: "06 — Landing Systems",
        title: "Built\nfor Steel",
        desc: "Reinforced, carrier-rated landing gear on the Rafale M withstands the high sink rates of arrested landings, folding away cleanly once airborne.",
        align: "right",
      },
    ],

    specs: [
      { label: "Max Speed", value: 1.8, suffix: " Mach", decimals: 1 },
      { label: "Total Thrust", value: 34000, suffix: " lb", decimals: 0 },
      { label: "Service Ceiling", value: 50000, suffix: " ft", decimals: 0 },
      { label: "Combat Range", value: 1000, suffix: " nmi", decimals: 0 },
      { label: "Rate of Climb", value: 60000, suffix: " ft/min", decimals: 0 },
    ],

    dossier: {
      title: "Rafale · Full Dossier",
      tabs: [
        {
          id: "overview",
          label: "Overview",
          heading: "Omnirole, by Design",
          body: "The Dassault Rafale is a French twin-engine, canard-delta multirole fighter built to perform air superiority, interdiction, reconnaissance, anti-ship strike, and nuclear deterrence missions from a single airframe — swapping roles between sorties, sometimes within the same one. The carrier-capable Rafale M has served with the Marine Nationale since 2004.",
          facts: [
            ["First Flight", "1986"],
            ["Entered Service", "2001"],
            ["Crew", "1 (single seat)"],
            ["Length", "50 ft"],
          ],
        },
        {
          id: "armament",
          label: "Armament",
          heading: "Fourteen Hardpoints, One Airframe",
          body: "The Rafale carries one of the widest weapons mixes in its class — beyond-visual-range and short-range air-to-air missiles, precision-guided ground ordnance, anti-ship weapons, and a stand-off cruise missile — across 14 hardpoints, five of them rated for heavy loads.",
          facts: [
            ["Internal Gun", "GIAT 30/791B 30mm (125 rds)"],
            ["Air-to-Air", "MICA / Meteor BVRAAM"],
            ["Short-Range", "MICA IR"],
            ["Strike Option", "SCALP / AASM Hammer"],
          ],
        },
        {
          id: "systems",
          label: "Systems",
          heading: "Sensor-Fused Battle Picture",
          body: "The RBE2 AESA radar and Spectra electronic-warfare suite fuse radar, infrared search-and-track, and radar-warning data into one picture, letting the Rafale detect, jam, and engage without depending on external support.",
          facts: [
            ["Radar", "RBE2 AESA"],
            ["Engines", "2× Safran M88-2"],
            ["Thrust (each)", "17,000 lb (wet)"],
            ["EW Suite", "Spectra"],
          ],
        },
      ],
    },
  },
];

export function getJet(id) {
  return JETS.find((j) => j.id === id) || JETS[0];
}
