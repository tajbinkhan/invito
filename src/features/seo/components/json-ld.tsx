/** A schema.org object or graph, as search engines read it from JSON-LD. */
export type JsonLdData = { "@context": "https://schema.org" } & Record<string, unknown>;

// Escapes "<" so text inside the data can never close the script tag.
function serialize(data: JsonLdData): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Structured data for search engines, rendered as a JSON-LD script. */
export function JsonLd({ data }: { data: JsonLdData }) {
	return (
		<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(data) }} />
	);
}
