/**
 * Base JSON-LD renderer. Accepts a single schema object or an array and emits
 * a single <script type="application/ld+json"> tag. All schema components in
 * this folder compose this.
 */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  // Escape `<` so a "</script>" sequence inside any backend-driven string
  // (project title/description, etc.) can never break out of the tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
