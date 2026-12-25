"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import {
	Home,
	FileText,
	FolderGit2,
	Newspaper,
	Search,
	Loader2,
	CornerDownLeft,
	X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "./language-provider";
import { fuzzySearch } from "@/lib/fuzzy";
import type { SupportedLanguageCode } from "@/constants/languages";
import { localePath } from "@/constants/languages";

import type { Project } from "@/lib/github";
import type { PostSummary } from "@/lib/blog";

type PaletteItem = {
	id: string;
	section: string;
	title: string;
	subtitle?: string;
	url: string;
	icon: typeof Home;
};

type SearchResult = {
	projects: Project[];
	posts: PostSummary[];
};

const pageItems: Array<{
	href: string;
	icon: typeof Home;
	label: Record<SupportedLanguageCode, string>;
	subtitle: Record<SupportedLanguageCode, string>;
}> = [
	{
		href: "/",
		icon: Home,
		label: { en: "Home", th: "หน้าแรก", ja: "ホーム", zh: "首页" },
		subtitle: { en: "Overview", th: "ภาพรวม", ja: "概要", zh: "概览" },
	},
	{
		href: "/introduction",
		icon: FileText,
		label: { en: "Resume", th: "เรซูเม่", ja: "履歴書", zh: "简历" },
		subtitle: { en: "Experience and education", th: "ประสบการณ์และการศึกษา", ja: "職務経験と学歴", zh: "工作经历与教育" },
	},
	{
		href: "/projects",
		icon: FolderGit2,
		label: { en: "Projects", th: "โปรเจกต์", ja: "プロジェクト", zh: "项目" },
		subtitle: { en: "All my work on GitHub", th: "ผลงานทั้งหมดบน GitHub", ja: "GitHub 上のすべての作品", zh: "GitHub 上的全部作品" },
	},
	{
		href: "/case-study/muanjai",
		icon: FileText,
		label: { en: "Muanjai case study", th: "กรณีศึกษา Muanjai", ja: "Muanjai ケーススタディ", zh: "Muanjai 案例研究" },
		subtitle: { en: "How the AI assistant was built", th: "เบื้องหลังการพัฒนาผู้ช่วย AI", ja: "AI アシスタントの開発事例", zh: "AI 助手的开发过程" },
	},
	{
		href: "/blog",
		icon: Newspaper,
		label: { en: "Blog", th: "บล็อก", ja: "ブログ", zh: "博客" },
		subtitle: { en: "Articles and notes", th: "บทความและบันทึก", ja: "記事とメモ", zh: "文章与笔记" },
	},
];

const SECTION_LABELS: Record<string, Record<SupportedLanguageCode, string>> = {
	pages: { en: "Pages", th: "หน้า", ja: "ページ", zh: "页面" },
	projects: { en: "Projects", th: "โปรเจกต์", ja: "プロジェクト", zh: "项目" },
	posts: { en: "Posts", th: "บทความ", ja: "記事", zh: "文章" },
};

const UI_TEXT = {
	en: {
		placeholder: "Search pages, projects, posts…",
		hint: "Type to search the site",
		empty: "No results found.",
		close: "Close",
	},
	th: {
		placeholder: "ค้นหาหน้า โปรเจกต์ บทความ…",
		hint: "พิมพ์เพื่อค้นหาในเว็บไซต์",
		empty: "ไม่พบผลการค้นหา",
		close: "ปิด",
	},
	ja: {
		placeholder: "ページ、プロジェクト、記事を検索…",
		hint: "キーワードを入力してください",
		empty: "見つかりませんでした。",
		close: "閉じる",
	},
	zh: {
		placeholder: "搜索页面、项目、文章…",
		hint: "输入关键词搜索本站",
		empty: "没有找到结果。",
		close: "关闭",
	},
} as const;

function buildPageItems(language: SupportedLanguageCode): PaletteItem[] {
	return pageItems.map((item) => ({
		id: `page:${item.href}`,
		section: SECTION_LABELS.pages[language],
		title: item.label[language],
		subtitle: item.subtitle[language],
		url: localePath(item.href, language),
		icon: item.icon,
	}));
}

function buildProjectItems(
	projects: Project[],
	query: string,
	section: string,
): PaletteItem[] {
	const matches = query
		? fuzzySearch(query, projects, (p) => `${p.title} ${p.description} ${p.tags.join(" ")}`).slice(0, 6)
		: projects.slice(0, 4).map((item) => ({ item }));
	return matches.map(({ item }) => ({
		id: `project:${item.id}`,
		section,
		title: item.title,
		subtitle: item.description,
		url: item.url,
		icon: FolderGit2,
	}));
}

function buildPostItems(
	posts: PostSummary[],
	query: string,
	section: string,
	language: SupportedLanguageCode,
): PaletteItem[] {
	const matches = query
		? fuzzySearch(query, posts, (p) => `${p.title} ${p.excerpt} ${p.tags.join(" ")}`).slice(0, 6)
		: posts.slice(0, 4).map((item) => ({ item }));
	return matches.map(({ item }) => ({
		id: `post:${item.slug}`,
		section,
		title: item.title,
		subtitle: item.excerpt,
		url: item.externalUrl ?? localePath(`/blog/${item.slug}`, language),
		icon: FileText,
	}));
}

/**
 * Site search dialog. Mount it once: the header owns `open`, so its search
 * buttons and the Ctrl/Cmd+K shortcut all share one dialog.
 */
export function CommandPalette({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { language } = useLanguage();
	const router = useRouter();
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<SearchResult | null>(null);
	const [failed, setFailed] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const fetchRef = useRef<Promise<void> | null>(null);

	// Start fresh next time, whichever way the dialog was closed.
	const [wasOpen, setWasOpen] = useState(open);
	if (open !== wasOpen) {
		setWasOpen(open);
		if (!open) {
			setQuery("");
			setFailed(false);
		}
	}

	// Load on open, however it was opened. A failed load is retried next time.
	useEffect(() => {
		if (!open || results || fetchRef.current) return;
		fetchRef.current = fetch("/api/search")
			.then((res) => {
				if (!res.ok) throw new Error(`Search failed: ${res.status}`);
				return res.json();
			})
			.then((data) => setResults(data as SearchResult))
			.catch(() => {
				fetchRef.current = null;
				setFailed(true);
			});
	}, [open, results]);

	const loading = open && !results && !failed;

	const flatItems = useMemo<PaletteItem[]>(() => {
		const pages = buildPageItems(language);
		if (!results) return pages;

		const q = query.trim();
		return [
			...pages,
			...buildProjectItems(results.projects, q, SECTION_LABELS.projects[language]),
			...buildPostItems(results.posts, q, SECTION_LABELS.posts[language], language),
		];
	}, [language, results, query]);

	const hasQuery = query.trim().length > 0;

	const selectItem = (item: PaletteItem) => {
		onOpenChange(false);
		if (/^https?:\/\//.test(item.url)) {
			window.open(item.url, "_blank", "noopener,noreferrer");
		} else {
			router.push(item.url);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		const keyActions: Record<string, () => void> = {
			ArrowDown: () => setActiveIndex((i) => Math.min(i + 1, flatItems.length - 1)),
			ArrowUp: () => setActiveIndex((i) => Math.max(i - 1, 0)),
			Home: () => setActiveIndex(0),
			End: () => setActiveIndex(flatItems.length - 1),
			Enter: () => {
				const item = flatItems[activeIndex];
				if (item) selectItem(item);
			},
		};
		const action = keyActions[e.key];
		if (action) {
			e.preventDefault();
			action();
		}
	};

	useEffect(() => {
		if (!open) return;
		const timer = setTimeout(() => inputRef.current?.focus(), 50);
		return () => clearTimeout(timer);
	}, [open]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- reset navigation when the result list changes
		setActiveIndex(0);
	}, [query, results, open]);

	useEffect(() => {
		const active = listRef.current?.querySelector<HTMLElement>(
			`[data-index="${activeIndex}"]`,
		);
		active?.scrollIntoView({ block: "nearest" });
	}, [activeIndex]);

	const t = UI_TEXT[language];

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm" />
				<Dialog.Content
					className="fixed left-1/2 top-[15vh] z-[80] w-[min(92vw,42rem)] -translate-x-1/2 rounded-md border border-border bg-card shadow-2xl outline-none"
					aria-describedby={undefined}
					onKeyDown={handleKeyDown}
				>
					<div className="flex items-center gap-3 border-b border-border px-5">
						<Search className="size-4 shrink-0 text-muted-foreground" />
						<Dialog.Title className="sr-only">{t.placeholder}</Dialog.Title>
						<input
							ref={inputRef}
							type="text"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder={t.placeholder}
							className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
							role="combobox"
							aria-expanded="true"
							aria-controls="command-palette-list"
							aria-autocomplete="list"
						/>
						{loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />}
						<kbd className="hidden shrink-0 items-center gap-1 border border-border px-1.5 py-0.5 font-mono text-[10px] text-faint sm:flex">
							<CornerDownLeft className="size-3" />
							{t.hint}
						</kbd>
					</div>

					<div
						ref={listRef}
						id="command-palette-list"
						className="max-h-[50vh] overflow-y-auto p-2"
					>
						{flatItems.length === 0 && (
							<p className="px-4 py-10 text-center font-mono text-sm text-muted-foreground">
								{t.empty}
							</p>
						)}

						{flatItems.map((item, index) => {
							const prev = flatItems[index - 1];
							const showSectionHeader = !prev || prev.section !== item.section;
							return (
								<div key={item.id}>
									{showSectionHeader && (
										<p className="px-4 pb-1 pt-3 font-mono text-[10.5px] text-faint">
											{item.section}
										</p>
									)}
									<button
										type="button"
										data-index={index}
										onClick={() => selectItem(item)}
										onMouseMove={() => setActiveIndex(index)}
										className={cn(
											"flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left transition-colors duration-150",
											activeIndex === index
												? "bg-secondary text-foreground"
												: "text-foreground",
										)}
									>
										<item.icon className="size-4 shrink-0" />
										<span className="min-w-0 flex-1">
											<span className="block truncate text-sm font-medium">
												{item.title}
											</span>
											{item.subtitle && (
												<span className="block truncate text-xs text-muted-foreground">
													{item.subtitle}
												</span>
											)}
										</span>
										{index === activeIndex && (
											<CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground" />
										)}
									</button>
								</div>
							);
						})}

						{hasQuery && loading && flatItems.length === 0 && (
							<div className="space-y-2 px-2 py-2">
								{[0, 1, 2].map((n) => (
									<div key={n} className="h-12 rounded-md bg-secondary" />
								))}
							</div>
						)}
					</div>

					<div className="flex items-center justify-between border-t border-border px-5 py-2.5">
						<p className="font-mono text-[10px] text-muted-foreground">
							↑↓ {language === "th" ? "เลือก" : language === "ja" ? "選択" : language === "zh" ? "选择" : "navigate"} · ↵{" "}
							{language === "th" ? "เปิด" : language === "ja" ? "開く" : language === "zh" ? "打开" : "open"}
						</p>
						<Dialog.Close asChild>
							<button
								type="button"
								className="flex size-7 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
								aria-label={t.close}
							>
								<X className="size-4" />
							</button>
						</Dialog.Close>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
