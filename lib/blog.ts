import mediumBlogApi from "@/lib/medium-blog";
import { getNotionPosts } from "@/lib/notion-blog";

/** A post with its full text, shown on this site at `/blog/<slug>`. */
export interface BlogPost {
	id: number;
	slug: string;
	title: string;
	excerpt: string;
	content: string;
	date: string;
	readTime: string;
	category: string;
	tags: string[];
	author: {
		name: string;
		avatar: string;
		role: string;
	};
	featured: boolean;
	color: string;
}

/** A post in a list. Medium posts have no text here and link out instead. */
export type PostSummary = Omit<BlogPost, "content"> & {
	content?: undefined;
	externalUrl?: string;
	image?: string;
};

/** Every post from Notion and Medium, newest first. A source that is down adds nothing. */
export async function getAllPosts(): Promise<PostSummary[]> {
	const [notionPosts, mediumPosts] = await Promise.all([
		getNotionPosts(),
		mediumBlogApi.getMediumPosts().catch((error) => {
			console.error("Medium feed failed:", error);
			return [];
		}),
	]);
	const summaries = notionPosts.map((post): PostSummary => ({ ...post, content: undefined }));
	return [...summaries, ...mediumPosts].sort(
		(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
	);
}
