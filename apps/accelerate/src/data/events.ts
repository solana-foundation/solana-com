/** Shared routing, branding, and translation settings for event-specific pages. */
/** Event pages listed, in this order, in every Accelerate header. */
export const accelerateNavEvents = [
  { key: "hongKong", href: "/accelerate/hong-kong" },
  { key: "miami", href: "/accelerate/miami" },
  { key: "hongKongRecap", href: "/accelerate/hong-kong/2026" },
] as const;

export type AccelerateNavEventKey = (typeof accelerateNavEvents)[number]["key"];

export type AccelerateEvent = {
  /** This event's entry in `accelerateNavEvents`. */
  navKey: AccelerateNavEventKey;
  homePath: string;
  agendaPath: string;
  logoImage: string;
  logoAlt: string;
  navigationTranslations: string;
  pageTranslations: string;
  agendaShowSpeakersNav: boolean;
  logoHomePath?: string;
  agendaDisplay?: {
    filterMode?: "type" | "format";
    exactFormatLabels?: boolean;
  };
  lumaId?: string;
};

export const accelerateEvents = {
  hongKong: {
    navKey: "hongKongRecap",
    // The 2026 recap; /accelerate/hong-kong now hosts the 2027 event.
    homePath: "/accelerate/hong-kong/2026",
    agendaPath: "/accelerate/hong-kong/agenda",
    logoImage: "/images/accelerate-logo.svg",
    logoAlt: "Accelerate APAC",
    navigationTranslations: "accelerate",
    pageTranslations: "accelerate.agendaPage",
    agendaShowSpeakersNav: false,
  },
  miami: {
    navKey: "miami",
    homePath: "/accelerate/miami",
    agendaPath: "/accelerate/miami/agenda",
    logoImage: "/images/accelerate-usa-logo.svg",
    logoAlt: "Accelerate USA",
    navigationTranslations: "accelerate.miami",
    pageTranslations: "accelerate.miami.agendaPage",
    agendaShowSpeakersNav: true,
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
  // Shows the "Apply to Attend" buttons, which open the Luma event
  // (luma.com/acc-hk) in a modal. Set to false to hide them.
  registrationOpen: true,
} as const;
