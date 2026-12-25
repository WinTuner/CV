import {
  ProjectsHero,
  ProjectsPageContent,
} from "@/components/public/projects/projects-page-content";
import { getGithubRepos } from "@/lib/github";
import { Suspense } from "react";
import type { Metadata } from "next";
import { PROJECTS_META } from "@/constants/page-meta";
import { withLocaleAlternates } from "@/lib/seo";

import { SITE_URL } from "@/lib/site"
import { absoluteImg } from "@/lib/images"

export async function generateMetadata(): Promise<Metadata> {
	return withLocaleAlternates(pageMetadata, "/projects", PROJECTS_META);
}

export const revalidate = 3600

const baseUrl = SITE_URL;

const pageMetadata: Metadata = {
  keywords: ["open source", "projects", "web development", "AI"],
  openGraph: {
    url: `${baseUrl}/projects`,
    type: "website",
    images: [
      {
        url: absoluteImg("/og-image-projects.png", baseUrl),
        width: 1200,
        height: 630,
        alt: "WinTuner Projects",
      },
    ],
  },
};

async function ProjectsList() {
  const projects = await getGithubRepos();
  return <ProjectsPageContent projects={projects} />;
}

function ProjectsSkeleton() {
  return (
    <section className="px-4 sm:px-6 pb-12 sm:pb-20">
      <div className="mx-auto max-w-7xl">
        {/* Skeleton Search and Filters */}
        <div className="mb-10 space-y-6 animate-pulse">
          <div className="h-10 w-full max-w-md bg-muted rounded-md" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-8 w-20 bg-muted rounded-md" />
            ))}
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-6 w-16 bg-muted rounded-md" />
            ))}
          </div>
        </div>

        {/* Skeleton Projects Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Highlight card (spans 2 columns on desktop) */}
          <div className="sm:col-span-2 lg:col-span-2 h-72 bg-muted/60 animate-pulse rounded-lg" />
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 bg-muted/40 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProjectsPage() {
  return (
    <div id="main" className="pt-24">
      <ProjectsHero />
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectsList />
      </Suspense>
    </div>
  );
}
