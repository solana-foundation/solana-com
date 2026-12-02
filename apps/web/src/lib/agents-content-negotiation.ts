/** Require an explicit Markdown request; wildcard-only clients receive HTML. */
export function prefersAgentsMarkdown(accept: string) {
  const ranges = accept
    .toLowerCase()
    .split(",")
    .map((entry) => {
      const [type, ...parameters] = entry.trim().split(";");
      const weight = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      const quality = weight ? Number(weight.trim().slice(2)) : 1;
      return {
        type: type.trim(),
        quality:
          Number.isFinite(quality) && quality >= 0 && quality <= 1
            ? quality
            : 0,
      };
    });

  const markdown = ranges.find(({ type }) => type === "text/markdown");
  if (!markdown || markdown.quality === 0) return false;

  // The most specific matching range determines HTML's quality.
  const html = ["text/html", "text/*", "*/*"]
    .map((type) => ranges.find((range) => range.type === type))
    .find(Boolean);
  return markdown.quality >= (html?.quality ?? 0);
}
