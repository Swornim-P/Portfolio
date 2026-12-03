/**
 * Structured data for search engines and AI agents. Rendered as the script's text content (no raw HTML
 * injection); "<" is escaped so the payload can never close the tag early.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json">{JSON.stringify(data).replace(/</g, '\\u003c')}</script>
}
