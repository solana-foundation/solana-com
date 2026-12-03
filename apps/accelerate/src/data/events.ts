/** Shared routing, branding, and translation settings for event-specific pages. */
export type AccelerateEvent = {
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
  homePath: "/accelerate/hong-kong",
  translations: "accelerate.hongKong2027",
  lumaId: "evt-MHCefm6LjyZvvEe",
  // The Luma event (luma.com/acc-hk) is still a private draft. Set to true once
  // it is public to show the "Request to Join" buttons.
  registrationOpen: false,
} as const;
