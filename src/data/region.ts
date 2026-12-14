// src/data/region.ts
// Pop-up shown to visitors whose location is outside Thailand, saying this is the
// official Thailand site. Requested by the client 2026-12-14; approved by Ryo for the
// ENGLISH pages only for now (Thai pages untouched until he says otherwise — see
// BaseLayout, which mounts RegionNotice on lang "en"). Ryo 2026-12-14: no top bar —
// everything lives in the pop-up — and no country name or flag in it.
//
// Copy approved by Ryo 2026-12-14 (newly composed chrome, not legacy copy).

/** Where "Go to the global site" sends a visitor. Confirmed by Ryo 2026-12-14. */
export const GLOBAL_SITE_URL = "https://beechoo.com/";

/** ISO 3166-1 alpha-2 code of the country this site serves. */
export const HOME_COUNTRY = "TH";

/** localStorage key holding the visitor's pop-up choice, and how long it lasts. */
export const REGION_CHOICE_KEY = "beechoo_region_choice";
export const REGION_CHOICE_DAYS = 30;

export const REGION_COPY = {
  en: {
    heading: "Bee Choo Herbal Thailand Official Website",
    // One line each, in this order (Ryo, 2026-12-14).
    bodyLines: [
      "It looks like you're visiting from outside Thailand.",
      "This site serves customers in Thailand.",
      "For other countries, please visit Bee Choo Global.",
    ],
    goGlobal: "Go to Bee Choo Global",
    stay: "Stay on the Thailand site",
    close: "Close",
  },
} as const;
