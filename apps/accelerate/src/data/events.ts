/** Shared routing, branding, and translation settings for event-specific pages. */
/** Event pages linked from the homepage nav and from each other's headers. */
export const accelerateNavEvents = [
  { key: "hongKong", href: "/accelerate/hong-kong" },
  { key: "miami2026Recap", href: "/accelerate/miami" },
] as const;

export type AccelerateNavEventKey = (typeof accelerateNavEvents)[number]["key"];

export type AccelerateEvent = {
  /** This event's entry in `accelerateNavEvents`, when it has one. */
  navKey?: AccelerateNavEventKey;
  homePath: string;
  agendaPath: string;
  logoImage: string;
  logoAlt: string;
  navigationTranslations: string;
  pageTranslations: string;
  logoHomePath?: string;
  agendaDisplay?: {
    filterMode?: "type" | "format";
    exactFormatLabels?: boolean;
  };
  lumaId?: string;
};

export const accelerateEvents = {
  hongKong: {
    // The 2026 recap; /accelerate/hong-kong now hosts the 2027 event.
    homePath: "/accelerate/hong-kong/2026",
    agendaPath: "/accelerate/hong-kong/agenda",
    logoImage: "/images/accelerate-apac-logo.svg",
    logoAlt: "Accelerate APAC",
    navigationTranslations: "accelerate",
    pageTranslations: "accelerate.agendaPage",
  },
  miami: {
    navKey: "miami2026Recap",
    homePath: "/accelerate/miami",
    agendaPath: "/accelerate/miami/agenda",
    logoImage: "/images/accelerate-usa-logo.svg",
    logoAlt: "Accelerate USA",
    navigationTranslations: "accelerate.miami",
    pageTranslations: "accelerate.miami.agendaPage",
  },
} as const satisfies Record<string, AccelerateEvent>;

/**
 * Hong Kong 2027 event page settings. Dates, venue, and copy live in the
 * `accelerate.hongKong2027` messages.
 */
export const hongKong2027 = {
  navKey: "hongKong",
  homePath: "/accelerate/hong-kong",
  translations: "accelerate.hongKong2027",
  lumaId: "evt-MHCefm6LjyZvvEe",
  lumaUrl: "https://luma.com/acc-hk",
  // Shows the "Apply to Attend" buttons, which open the Luma event
  // (luma.com/acc-hk) in a modal. Set to false to hide them.
  registrationOpen: true,
} as const;
