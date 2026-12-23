import type { RouteGenerator } from "../types";
import { createLocalizedEntries } from "../utils";

export const breakpointRoutes: RouteGenerator = () => {
  try {
    const options = {
      changeFrequency: "daily" as const,
    };
    return [
      ...createLocalizedEntries("/breakpoint", { ...options, priority: 1 }),
      ...createLocalizedEntries("/breakpoint/registration", {
        ...options,
        priority: 0.8,
      }),
      ...createLocalizedEntries("/breakpoint/mutuals", {
        ...options,
        priority: 0.7,
      }),
      ...createLocalizedEntries("/breakpoint/mutuals/add", {
        ...options,
        priority: 0.5,
      }),
    ];
  } catch (error) {
    console.error("Failed to build breakpoint sitemap routes", error);
    return [];
  }
};
