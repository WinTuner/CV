"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Mail, Rss, Search, Tag, TrendingUp, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";
import { localePath } from "@/constants/languages";
import type { PostSummary } from "@/lib/blog";

interface BlogSidebarProps {
	posts: PostSummary[];
}

export function BlogSidebar({ posts = [] }: BlogSidebarProps) {
	const { language } = useLanguage();
	const router = useRouter();
	const searchParams = useSearchParams();

	const [email, setEmail] = useState("");
	const [subscribeState, setSubscribeState] = useState<
		"idle" | "sending" | "success" | "error"
	>("idle");

	const activeCategory = searchParams.get("category") || "all";
	const activeTag = searchParams.get("tag") || "";
	const searchQuery = searchParams.get("q") || "";

	const [searchValue, setSearchValue] = useState(searchQuery);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync from URL search params
		setSearchValue(searchQuery);
	}, [searchQuery]);

	// Get dynamic counts for categories
	const categories = [
		{ name: "All posts", count: posts.length, slug: "all" },
		{
			name: "AI & Machine Learning",
			count: posts.filter((p) => p.category === "ai").length,
			slug: "ai",
		},
		{
			name: "Frontend",
			count: posts.filter((p) => p.category === "frontend").length,
			slug: "frontend",
		},
		{
			name: "Systems & DevOps",
			count: posts.filter((p) => p.category === "systems").length,
			slug: "systems",
		},
	];

	// Add other dynamic categories (like medium, etc.) if any exist and aren't in the list
	const standardSlugs = ["all", "ai", "frontend", "systems"];
	posts.forEach((post) => {
		if (post.category && !standardSlugs.includes(post.category)) {
			const existing = categories.find((c) => c.slug === post.category);
			if (existing) {
				existing.count++;
			} else {
				categories.push({
					name: post.category.charAt(0).toUpperCase() + post.category.slice(1),
					count: 1,
					slug: post.category,
				});
			}
		}
	});

	const shownCategories = categories.filter((category) => category.count > 0);

	// Compute popular tags dynamically from the actual posts
	const tagCounts: Record<string, number> = {};
	posts.forEach((post) => {
		post.tags?.forEach((tag) => {
			const normalized = tag.toLowerCase();
			tagCounts[normalized] = (tagCounts[normalized] || 0) + 1;
		});
	});

	const popularTags = Object.keys(tagCounts)
		.sort((a, b) => tagCounts[b] - tagCounts[a])
		.slice(0, 15);

	const t = {
		en: {
			search: "Search articles",
			categories: "Categories",
			categoryNames: { all: "All posts", ai: "AI & machine learning", frontend: "Frontend", systems: "Systems & DevOps" },
			tags: "Popular tags",
			clear: "Clear search",
			newsletter: "Newsletter",
			newsletterDesc: "Get an email when a new article is published. You can unsubscribe at any time.",
			email: "Email address",
			subscribe: "Subscribe",
			sending: "Subscribing…",
			subscribed: "You are subscribed.",
			error: "Could not subscribe. Please try again later.",
			rss: "Subscribe via RSS",
		},
		th: {
			search: "ค้นหาบทความ",
			categories: "หมวดหมู่",
			categoryNames: { all: "ทั้งหมด", ai: "AI และแมชชีนเลิร์นนิง", frontend: "Frontend", systems: "ระบบและ DevOps" },
			tags: "แท็กยอดนิยม",
			clear: "ล้างคำค้นหา",
			newsletter: "จดหมายข่าว",
			newsletterDesc: "รับอีเมลเมื่อมีบทความใหม่ ยกเลิกได้ทุกเมื่อ",
			email: "อีเมล",
			subscribe: "ติดตาม",
			sending: "กำลังบันทึก…",
			subscribed: "ติดตามเรียบร้อยแล้ว",
			error: "ติดตามไม่สำเร็จ กรุณาลองใหม่ภายหลัง",
			rss: "ติดตามผ่าน RSS",
		},
		ja: {
			search: "記事を検索",
			categories: "カテゴリー",
			categoryNames: { all: "すべて", ai: "AI・機械学習", frontend: "フロントエンド", systems: "システム・DevOps" },
			tags: "人気のタグ",
			clear: "検索をクリア",
			newsletter: "ニュースレター",
			newsletterDesc: "新しい記事をメールでお知らせします。いつでも解除できます。",
			email: "メールアドレス",
			subscribe: "登録する",
			sending: "登録中…",
			subscribed: "登録しました。",
			error: "登録できませんでした。時間をおいてお試しください。",
			rss: "RSS で購読",
		},
		zh: {
			search: "搜索文章",
			categories: "分类",
			categoryNames: { all: "全部", ai: "AI 与机器学习", frontend: "前端", systems: "系统与 DevOps" },
			tags: "热门标签",
			clear: "清除搜索",
			newsletter: "邮件订阅",
			newsletterDesc: "有新文章时通过邮件通知你，可随时退订。",
			email: "邮箱",
			subscribe: "订阅",
			sending: "正在订阅…",
			subscribed: "订阅成功。",
			error: "订阅失败，请稍后再试。",
			rss: "通过 RSS 订阅",
		},
	}[language];

	const handleCategoryClick = (categorySlug: string) => {
		const params = new URLSearchParams(searchParams.toString());
		if (categorySlug === "all") {
			params.delete("category");
		} else {
			params.set("category", categorySlug);
		}
		// Reset tag when category changes to avoid empty intersection results
		params.delete("tag");
		router.push(`${localePath("/blog", language)}?${params.toString()}`, { scroll: false });
	};

	const handleTagClick = (tag: string) => {
		const params = new URLSearchParams(searchParams.toString());
		if (activeTag.toLowerCase() === tag.toLowerCase()) {
			params.delete("tag");
		} else {
			params.set("tag", tag);
		}
		router.push(`${localePath("/blog", language)}?${params.toString()}`, { scroll: false });
	};

	const handleSearchSubmit = (e: React.SyntheticEvent) => {
		e.preventDefault();
		const params = new URLSearchParams(searchParams.toString());
		if (searchValue.trim()) {
			params.set("q", searchValue.trim());
		} else {
			params.delete("q");
		}
		router.push(`${localePath("/blog", language)}?${params.toString()}`, { scroll: false });
	};

	const clearSearch = () => {
		setSearchValue("");
		const params = new URLSearchParams(searchParams.toString());
		params.delete("q");
		router.push(`${localePath("/blog", language)}?${params.toString()}`, { scroll: false });
	};

	const handleSubscribe = async (e: React.SyntheticEvent) => {
		e.preventDefault();
		const trimmed = email.trim();
		if (!trimmed || subscribeState === "sending") return;

		setSubscribeState("sending");
		try {
			const response = await fetch("/api/subscribe", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: trimmed }),
			});
			if (!response.ok) throw new Error(`Subscribe failed: ${response.status}`);
			setEmail("");
			setSubscribeState("success");
		} catch {
			setSubscribeState("error");
		}
	};

	return (
		<aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
			{/* Search */}
			<div>
				<form onSubmit={handleSearchSubmit} className="relative">
					<Search className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
					<Input
						type="search"
						placeholder={t.search}
						value={searchValue}
						onChange={(e) => setSearchValue(e.target.value)}
						className="h-9 rounded-none border-0 border-b border-border bg-transparent pl-6 pr-10 font-mono text-xs shadow-none focus-visible:border-line-strong focus-visible:ring-0 dark:bg-transparent"
					/>
					{searchValue && (
						<button
							type="button"
							onClick={clearSearch}
							className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
							aria-label={t.clear}
						>
							<X className="h-4 w-4" />
						</button>
					)}
				</form>
			</div>

			{/* Categories, once there is more than one to choose from */}
			{shownCategories.length > 2 && (
				<div>
					<div className="mb-3 flex items-center gap-2">
						<TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
						<h3 className="text-sm text-muted-foreground">
							{t.categories}
						</h3>
					</div>
					<div>
						{shownCategories.map((category) => (
							<button
								key={category.slug}
								onClick={() => handleCategoryClick(category.slug)}
								className={cn(
									"flex min-h-10 w-full items-center justify-between border-b border-border py-2 text-[13px] transition-colors duration-200",
									activeCategory === category.slug
										? "text-foreground"
										: "text-muted-foreground hover:text-foreground",
								)}
							>
								<span>
									{t.categoryNames[category.slug as keyof typeof t.categoryNames] ?? category.name}
								</span>
								<span className="text-xs text-muted-foreground/70">
									{category.count}
								</span>
							</button>
						))}
					</div>
				</div>
			)}

			{/* Popular Tags */}
			{popularTags.length > 0 && (
				<div>
					<div className="mb-3 flex items-center gap-2">
						<Tag className="h-3.5 w-3.5 text-muted-foreground" />
						<h3 className="text-sm text-muted-foreground">
							{t.tags}
						</h3>
					</div>
					<div className="flex flex-wrap gap-x-3 gap-y-1.5">
						{popularTags.map((tag) => {
							const isActive = activeTag.toLowerCase() === tag.toLowerCase();
							return (
								<button
									key={tag}
									onClick={() => handleTagClick(tag)}
									className={cn(
										"font-mono text-[11.5px] transition-colors duration-200",
										isActive
											? "text-foreground"
											: "text-muted-foreground hover:text-foreground",
									)}
								>
									{tag}
								</button>
							);
						})}
					</div>
				</div>
			)}

			{/* Newsletter */}
			<div className="border-t border-border pt-6">
				<div className="mb-3 flex items-center gap-2">
					<Mail className="h-3.5 w-3.5 text-muted-foreground" />
					<h3 className="text-sm text-muted-foreground">
						{t.newsletter}
					</h3>
				</div>
				<p className="mb-4 text-sm leading-relaxed text-muted-foreground">{t.newsletterDesc}</p>
				{subscribeState === "success" ? (
					<div className="space-y-2">
						<div role="status" aria-live="polite" className="pl-3 text-xs text-faint">
							{t.subscribed}
						</div>
						<a
							href="/feed.xml"
							className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground transition-colors hover:text-foreground"
						>
							<Rss className="h-3 w-3" />
							{t.rss}
						</a>
					</div>
				) : (
					<form onSubmit={handleSubscribe} className="space-y-2">
						<Input
							type="email"
							placeholder={t.email}
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={subscribeState === "sending"}
							className="h-9 rounded-none border-0 border-b border-border bg-transparent font-mono text-xs shadow-none focus-visible:border-line-strong focus-visible:ring-0 dark:bg-transparent"
						/>
						<button
							type="submit"
							disabled={subscribeState === "sending"}
							className="btn-hud w-full text-[13px]"
						>
							{subscribeState === "sending" ? t.sending : t.subscribe}
						</button>
						{subscribeState === "error" && (
							<p role="alert" className="text-[10px] leading-snug text-rose-400">
								{t.error}
							</p>
						)}
					</form>
				)}
			</div>

			{/* RSS Feed */}
			<div>
				<a
					href="/feed.xml"
					className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
				>
					<Rss className="h-3.5 w-3.5" />
					<span>{t.rss}</span>
				</a>
			</div>
		</aside>
	);
}
