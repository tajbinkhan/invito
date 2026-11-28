import { describe, expect, it } from "vitest";

import { faq } from "@/features/home/utils/home-content";
import { homeJsonLd } from "@/features/home/utils/home-json-ld";

type GraphNode = Record<string, unknown> & { "@type": string };

function graphOf(appUrl: string): GraphNode[] {
	return homeJsonLd(appUrl, faq)["@graph"] as GraphNode[];
}

function node(graph: GraphNode[], type: string): GraphNode | undefined {
	return graph.find(item => item["@type"] === type);
}

describe("homeJsonLd", () => {
	it.each([
		["an app URL", "https://invito.test"],
		["an app URL with a trailing slash", "https://invito.test/"]
	])("should build absolute URLs from %s", (_, appUrl) => {
		const graph = graphOf(appUrl);

		expect(node(graph, "Organization")).toMatchObject({
			url: "https://invito.test/",
			logo: "https://invito.test/icons/icon-512.png"
		});
		expect(node(graph, "WebSite")).toMatchObject({ url: "https://invito.test/" });
	});

	it("should send every home page question with its answer", () => {
		const faqPage = node(graphOf("https://invito.test"), "FAQPage");

		expect(faqPage?.mainEntity).toEqual(
			faq.map(item => ({
				"@type": "Question",
				name: item.question,
				acceptedAnswer: { "@type": "Answer", text: item.answer }
			}))
		);
	});

	it("should describe the web app in both card languages", () => {
		expect(node(graphOf("https://invito.test"), "WebApplication")).toMatchObject({
			name: "Invito",
			inLanguage: ["en", "bn"]
		});
	});
});
