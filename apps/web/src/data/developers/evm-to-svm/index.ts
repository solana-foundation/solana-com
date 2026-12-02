export const META = {
  seoImage:
    "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fc49d029e85c04eed926bbee89b868317.png",
} as const;

export const HERO_BUTTONS = [
  {
    hierarchy: "primary",
    size: "md",
    iconSize: "md",
    url: "#evm-guides",
  },
  {
    hierarchy: "outline",
    size: "md",
    iconSize: "md",
    url: "#cosmos-guide",
  },
] as const;

export const EVM_GUIDES_HEADING = {
  variant: "floatingButton",
};

export const COSMOS_GUIDES_HEADING = {
  variant: "floatingButton",
};

export const COSMOS_CARD_DECK = {
  numCols: 2,
  featured: true,
  cards: [
    {
      type: "image",
      headingAs: "h2",
      backgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Ff1d4c0384bf94fd4bd51807305310e9e.png",
      },
      backgroundGradient: "aqua",
      callToAction: {
        url: "/developers/migrate-to-solana/cosmos/cosmwasm",
        size: "md",
        hierarchy: "primary",
      },
      mobileBackgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fdfb1773873354d118d134beca2334288.png",
      },
      isFeatured: true,
    },
  ],
};

export const FAQ_COUNT = 4;

export const SECONDARY_CARD_DECK = {
  numCols: 3,
  featured: true,
  cards: [
    {
      type: "image",
      headingAs: "h3",
      backgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fdfb1773873354d118d134beca2334288.png",
      },
      callToAction: {
        url: "/developers/docs/quickstart",
        endIcon: "arrow-right",
        hierarchy: "outline",
      },
    },
    {
      type: "image",
      headingAs: "h3",
      backgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fdfb1773873354d118d134beca2334288.png",
      },
      callToAction: {
        url: "https://solana.com/skills",
        endIcon: "arrow-right",
        hierarchy: "outline",
      },
    },
    {
      type: "image",
      headingAs: "h3",
      backgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fdfb1773873354d118d134beca2334288.png",
      },
      callToAction: {
        url: "https://solana.com/developers/bootcamp",
        endIcon: "arrow-right",
        hierarchy: "outline",
      },
    },
    {
      type: "image",
      headingAs: "h3",
      backgroundImage: {
        src: "/src/img/landings/assets_2Fce0c7323a97a4d91bd0baa7490ec9139_2Fdfb1773873354d118d134beca2334288.png",
      },
      callToAction: {
        url: "/developers",
        endIcon: "arrow-right",
        hierarchy: "outline",
      },
    },
  ],
} as const;
