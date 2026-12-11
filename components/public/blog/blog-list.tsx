"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { BlogLanguage, BlogPost } from "@/lib/blog-data";
import { localePath } from "@/constants/languages";

interface BlogListProps {
	posts: Array<
		Omit<BlogPost, "content"> & {
			content?: string;
			externalUrl?: string;
			image?: string;
		}
	>;
	language: BlogLanguage;
}

export function BlogList({ posts, language }: BlogListProps) {
	const t = {
		en: { featured: "Latest", readArticle: "Read the article", srRead: "Read" },
		th: { featured: "ล่าสุด", readArticle: "อ่านบทความ", srRead: "อ่าน" },
		ja: { featured: "最新", readArticle: "記事を読む", srRead: "読む" },
		zh: { featured: "最新", readArticle: "阅读文章", srRead: "阅读" },
	}[language];

	const [lead, ...rest] = posts;

	const linkProps = (post: BlogListProps["posts"][number]) =>
		post.externalUrl
			? { href: post.externalUrl, target: "_blank", rel: "noopener noreferrer" }
			: { href: localePath(`/blog/${post.slug}`, language) };

	if (!lead) return null;

	return (
		<div>
			{/* Lead story: one post gets the full width and the bigger type. */}
			<article className="group relative border-t border-border pt-8 pb-10">
				<Link {...linkProps(lead)} className="block focus:outline-none">
					<div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-faint">
						<span className="text-primary">{t.featured}</span>
						<span aria-hidden>·</span>
						<span>{lead.category}</span>
						<span className="ml-auto">
							{lead.date} · {lead.readTime}
						</span>
					</div>

					{lead.image ? (
						<div className="relative mb-6 aspect-[16/7] w-full overflow-hidden border border-border">
							<Image
								src={lead.image}
								alt={lead.title}
								fill
								priority
								sizes="(max-width: 1024px) 100vw, 900px"
								className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
							/>
						</div>
					) : null}

					<h2 className="max-w-[24ch] font-serif text-3xl font-normal leading-[1.15] tracking-tight text-foreground sm:text-4xl">
						{lead.title}
					</h2>

					<p className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
						{lead.excerpt}
					</p>

					<span className="mt-5 inline-flex items-center gap-2 text-sm text-foreground">
						{t.readArticle}
						<ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
					</span>
				</Link>
			</article>

			{/* The rest: compact rows with a running index. */}
			{rest.map((post, index) => (
				<article
					key={post.slug}
					className="group relative border-t border-border transition-colors duration-200 hover:bg-secondary/40"
				>
					<Link {...linkProps(post)} className="block px-1 py-6 focus:outline-none sm:px-3">
						<div className="flex items-start gap-4 sm:gap-6">
							<span
								aria-hidden
								className="mt-1 w-6 shrink-0 font-mono text-[11.5px] text-faint"
							>
								{String(index + 2).padStart(2, "0")}
							</span>

							<div className="min-w-0 flex-1">
								<div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-faint">
									<span>{post.category}</span>
									<span aria-hidden>·</span>
									<span>{post.date}</span>
									<span aria-hidden>·</span>
									<span>{post.readTime}</span>
								</div>

								<h3 className="font-serif text-xl font-normal leading-snug tracking-tight text-foreground sm:text-2xl">
									{post.title}
								</h3>

								<p className="mt-2 line-clamp-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
									{post.excerpt}
								</p>

								{post.tags.length > 0 && (
									<p className="mt-3 font-mono text-[11.5px] text-faint">
										{post.tags.join(" / ")}
									</p>
								)}
							</div>

							{post.image ? (
								<div className="relative hidden h-[92px] w-[136px] shrink-0 overflow-hidden border border-border sm:block">
									<Image
										src={post.image}
										alt=""
										fill
										sizes="136px"
										className="object-cover"
									/>
								</div>
							) : null}

							<ArrowUpRight className="mt-1 hidden h-4 w-4 shrink-0 text-faint transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground sm:block" />
						</div>
					</Link>
				</article>
			))}
		</div>
	);
}
