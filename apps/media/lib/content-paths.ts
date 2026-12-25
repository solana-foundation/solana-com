// Media listings have translated UI. A CMS entry or podcast feed item has
// one source body, regardless of the language selected for the site chrome.
export function hasLocalizedContent(path: string) {
  return !(
    (path.startsWith("/news/") && !path.startsWith("/news/category/")) ||
    path.startsWith("/reports/") ||
    path.startsWith("/upgrades/") ||
    path.startsWith("/podcasts/")
  );
}
