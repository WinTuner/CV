import { MuanjaiContent } from "@/components/public/case-study/muanjai-content";
import type { Metadata } from "next";
import { MUANJAI_META } from "@/constants/page-meta";
import { withLocaleAlternates } from "@/lib/seo";

import { SITE_URL } from "@/lib/site";
import { absoluteImg } from "@/lib/images";
import { toSafeJsonLd } from "@/lib/security";

export async function generateMetadata(): Promise<Metadata> {
	return withLocaleAlternates(pageMetadata, "/case-study/muanjai", MUANJAI_META);
}

const baseUrl = SITE_URL;
const pageUrl = `${baseUrl}/case-study/muanjai`;

const pageMetadata: Metadata = {
	keywords: ["Muanjai", "case study", "RAG", "Thai LLM", "Pathumma", "LINE bot", "PromptPay", "webhook"],
	openGraph: {
		url: pageUrl,
		type: "article",
		images: [
			{
				url: absoluteImg("/og-image-projects.png", baseUrl),
				width: 1200,
				height: 630,
				alt: "Muanjai case study",
			},
		],
	},
};

const structuredData = {
	"@context": "https://schema.org",
	"@type": "TechArticle",
	headline: MUANJAI_META.en.title,
	description: MUANJAI_META.en.description,
	url: pageUrl,
	author: {
		"@type": "Person",
		name: "Thanatphong Tarin",
		url: baseUrl,
	},
};

export default function MuanjaiCaseStudyPage() {
	return (
		<div id="main" className="pt-24">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: toSafeJsonLd(structuredData) }}
			/>
			<MuanjaiContent />
		</div>
	);
}
