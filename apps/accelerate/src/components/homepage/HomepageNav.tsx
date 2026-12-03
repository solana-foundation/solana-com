import { EventHeader } from "../EventHeader";

/**
 * Homepage header: the shared Accelerate header in its `home` variant. It sits
 * over the hero and leaves the logo slot empty, because the animated logo in
 * HomepageHero lands there as the visitor scrolls.
 */
export function HomepageNav() {
  return <EventHeader variant="home" translationPrefix="accelerate" />;
}
