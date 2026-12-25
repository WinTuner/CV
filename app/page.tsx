import { Suspense } from "react";
import dynamic from "next/dynamic";
import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { getGithubContributions } from "@/lib/github";
import {
	generateWebsiteStructuredData,
	generatePersonStructuredData,
} from "@/lib/structured-data";
import { toSafeJsonLd } from "@/lib/security";
import { SITE_URL } from "@/lib/site";

/*
 * Below-fold sections ship as separate chunks via `next/dynamic` (ssr: true).
 * Server HTML is unchanged — SEO and first paint are identical — but the
 * client JS for these sections downloads and parses *after* hydration
 * instead of competing with the hero LCP image for bandwidth and main-thread
 * time on throttled connections (lab: LCP == TTI at ~4.4s on Moto-G4
 * throttling). Header + hero stay eager: they own the LCP.
 */
const HighlightsStrip = dynamic(
	() => import("@/components/highlights-strip").then((m) => m.HighlightsStrip),
	{ ssr: true },
);
const SkillsMatrix = dynamic(
	() => import("@/components/skills-matrix").then((m) => m.SkillsMatrix),
	{ ssr: true },
);
const ExperienceTimeline = dynamic(
	() => import("@/components/experience-timeline").then((m) => m.ExperienceTimeline),
	{ ssr: true },
);
const Activities = dynamic(
	() => import("@/components/activities").then((m) => m.Activities),
	{ ssr: true },
);
const GithubContributionGraph = dynamic(
	() =>
		import("@/components/github-contribution-graph").then(
			(m) => m.GithubContributionGraph,
		),
	{ ssr: true },
);
const ProjectsGrid = dynamic(
	() => import("@/components/projects-grid").then((m) => m.ProjectsGrid),
	{ ssr: true },
);
const ContactSection = dynamic(
	() => import("@/components/contact-section").then((m) => m.ContactSection),
	{ ssr: true },
);
const Footer = dynamic(() => import("@/components/footer").then((m) => m.Footer), {
	ssr: true,
});

/*
 * The route is rendered on demand (streaming), so there is no route-level
 * HTML cache: caching lives on the individual fetches in `lib/github.ts`
 * (`next: { revalidate: 3600 }` Data Cache + a 10-minute in-memory cache),
 * which keeps GitHub API round-trips out of the critical path.
 *
 * The contribution calendar is streamed behind Suspense so the rest of the
 * page never waits for the GitHub API. Its fallback is empty because the
 * section only appears when there is a real calendar to show.
 */
async function GithubContributionsSection() {
	const contributions = await getGithubContributions();
	// No calendar without GITHUB_TOKEN: leave the section out.
	if (contributions.weeks.length === 0) return null;
	return <GithubContributionGraph contributions={contributions} />;
}

export default async function Home() {
	const baseUrl = SITE_URL;
	const websiteStructuredData = generateWebsiteStructuredData(baseUrl);
	const personStructuredData = generatePersonStructuredData();

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: toSafeJsonLd(websiteStructuredData),
				}}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: toSafeJsonLd(personStructuredData),
				}}
			/>
			<main id="main" className="relative min-h-screen">
				<div className="relative z-10">
					<Header />
					<HeroSection />
					<HighlightsStrip />
					<ProjectsGrid />
					<ExperienceTimeline />
					<Activities />
					<SkillsMatrix />
					<Suspense fallback={null}>
						<GithubContributionsSection />
					</Suspense>
					<ContactSection />
					<Footer />
				</div>
			</main>
		</>
	);
}
