"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { PostSummary } from "@/lib/blog";
import { localePath, type SupportedLanguageCode } from "@/constants/languages";
import { postCover } from "@/lib/covers";
import { formatPostDate, formatReadTime } from "@/lib/blog-format";

interface BlogListProps {
	posts: PostSummary[];
	language: SupportedLanguageCode;
}

export function BlogList({ posts, language }: BlogListProps) {
	const t = {
		en: { featured: "Latest", readArticle: "Read the article", empty: "No articles found." },
		th: { featured: "ล่าสุด", readArticle: "อ่านบทความ", empty: "ไม่พบบทความ" },
		ja: { featured: "最新", readArticle: "記事を読む", empty: "記事が見つかりません。" },
		zh: { featured: "最新", readArticle: "阅读文章", empty: "没有找到文章。" },
	}[language];

	const [lead, ...rest] = posts;

	const linkProps = (post: PostSummary) =>
		post.externalUrl
			? { href: post.externalUrl, target: "_blank", rel: "noopener noreferrer" }
			: { href: localePath(`/blog/${post.slug}`, language) };

	if (!lead) {
		return <p className="border-t border-border pt-8 text-muted-foreground">{t.empty}</p>;
	}

	return (
		<div>
			{/* Lead story: one post gets a larger picture and bigger type. */}
			<article className="group relative border-t border-border pt-8 pb-10">
				<Link {...linkProps(lead)} className="grid items-center gap-6 focus:outline-none md:grid-cols-2 md:gap-8">
					<div className="relative aspect-[16/10] overflow-hidden border border-border bg-card">
						<Image
							src={lead.image || postCover(lead.slug)}
							alt=""
							fill
							priority
							sizes="(max-width: 768px) 100vw, 430px"
							className="object-cover"
						/>
					</div>
					<div>
						<div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-faint">
							<span className="text-primary">{t.featured}</span>
							<span aria-hidden>·</span>
							<span className="capitalize">{lead.category}</span>
							<span className="ml-auto">
								{formatPostDate(lead.date, language)} · {formatReadTime(lead.readTime, language)}
							</span>
						</div>

						<h2 className="max-w-[26ch] text-2xl font-semibold leading-[1.35] text-foreground">
							{lead.title}
						</h2>

						<p className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
							{lead.excerpt}
						</p>

						<span className="mt-5 inline-flex items-center gap-2 text-sm text-foreground">
							{t.readArticle}
							<ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
						</span>
					</div>
				</Link>
			</article>

			{/* The rest: compact rows with a small cover. */}
			{rest.map((post) => (
				<article
					key={post.slug}
					className="group relative border-t border-border transition-colors duration-200 hover:bg-secondary/40"
				>
					<Link {...linkProps(post)} className="block px-1 py-6 focus:outline-none sm:px-3">
						<div className="flex items-start gap-4 sm:gap-6">
							<div className="relative mt-1 aspect-[16/10] w-24 shrink-0 self-start overflow-hidden border border-border bg-card sm:w-40">
								<Image
									src={post.image || postCover(post.slug)}
									alt=""
									fill
									sizes="160px"
									className="object-cover"
								/>
							</div>
							<div className="min-w-0 flex-1">
								<div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-faint">
									<span className="capitalize">{post.category}</span>
									<span aria-hidden>·</span>
									<span>{formatPostDate(post.date, language)}</span>
									<span aria-hidden>·</span>
									<span>{formatReadTime(post.readTime, language)}</span>
								</div>

								<h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-xl">
									{post.title}
								</h3>

								<p className="mt-2 line-clamp-2 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">
									{post.excerpt}
								</p>

								{post.tags.length > 0 && (
									<p className="mt-3 font-mono text-[11.5px] text-faint">
										{post.tags.join(" / ")}
									</p>
								)}
							</div>


							<ArrowUpRight className="mt-1 hidden h-4 w-4 shrink-0 text-faint transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground sm:block" />
						</div>
					</Link>
				</article>
			))}
		</div>
	);
}
