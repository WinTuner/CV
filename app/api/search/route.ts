import { NextResponse } from "next/server";
import { getAllPosts } from "@/lib/blog";
import { getGithubRepos } from "@/lib/github";

export const dynamic = "force-dynamic";

/**
 * Lightweight search index for the command palette.
 *
 * Returns the current GitHub projects and blog posts so the palette
 * can fuzzy-search them without shipping heavy data to every page. The lib
 * functions underneath keep their own in-memory/ISR caching.
 */
export async function GET() {
	const [projects, posts] = await Promise.all([getGithubRepos(), getAllPosts()]);

	return NextResponse.json({ projects, posts });
}
