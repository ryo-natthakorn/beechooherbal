// src/data/region.ts
// "This is the official Thailand site" chrome: the slim bar above the header and the
// pop-up shown to visitors whose location is outside Thailand. Requested by the client
// 2026-12-14; approved by Ryo for the ENGLISH pages only for now (Thai pages untouched
// until he says otherwise — see BaseLayout, which mounts both components on lang "en").
//
// ⚠ Newly composed chrome, not legacy copy — Crispin sign-off on the wording.

/** Where "Go to the global site" sends a visitor. Confirmed by Ryo 2026-12-14. */
export const GLOBAL_SITE_URL = "https://beechoo.com/";

/** ISO 3166-1 alpha-2 code of the country this site serves. */
export const HOME_COUNTRY = "TH";

/** localStorage key holding the visitor's pop-up choice, and how long it lasts. */
export const REGION_CHOICE_KEY = "beechoo_region_choice";
export const REGION_CHOICE_DAYS = 30;

export const REGION_COPY = {
  en: {
    officialBar: "Official website of Bee Choo Herbal Thailand",
    // {country} is filled client-side with the visitor's country name and flag.
    noticeHeading: "Your location appears to be {country}",
    noticeHeadingFallback: "You appear to be visiting from outside Thailand",
    noticeBody:
      "This website is for Bee Choo Herbal Thailand only. For other countries, please visit our global site.",
    goGlobal: "Go to the global site",
    stay: "Continue to the Thai website",
    close: "Close",
  },
} as const;
