"use client";

import { useRef, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "./social-icons";
import { ArrowRight, Search } from "lucide-react";
import { LanguageToggle } from "./language-toggle";
import { useLanguage } from "./language-provider";
import { localePath, stripLocalePath } from "@/constants/languages";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/site";

const CommandPalette = dynamic(
	() => import("./command-palette").then((m) => m.CommandPalette),
	{ ssr: false },
);

const navItems = [
	{ label: { en: "Home", th: "หน้าแรก", ja: "ホーム", zh: "首页" }, href: "/" },
	{ label: { en: "Resume", th: "เรซูเม่", ja: "履歴書", zh: "简历" }, href: "/introduction" },
	{ label: { en: "Projects", th: "โปรเจกต์", ja: "プロジェクト", zh: "项目" }, href: "/projects" },
	{ label: { en: "Blog", th: "บล็อก", ja: "ブログ", zh: "博客" }, href: "/blog" },
];

const socialLinks = [
	{ label: "GitHub", href: SOCIAL_LINKS.github, icon: GithubIcon },
	{ label: "LinkedIn", href: SOCIAL_LINKS.linkedin, icon: LinkedinIcon },
];

const SEARCH_LABEL = { en: "Search", th: "ค้นหา", ja: "検索", zh: "搜索" } as const;

function SearchButton({ onClick }: { onClick: () => void }) {
	const { language } = useLanguage();
	return (
		<button
			type="button"
			onClick={onClick}
			className="flex size-9 items-center justify-center text-muted-foreground transition-colors duration-200 hover:text-foreground"
			aria-label={SEARCH_LABEL[language]}
		>
			<Search className="size-4" />
		</button>
	);
}

export function Header() {
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	// The search code is only downloaded the first time someone opens it.
	const [isSearchLoaded, setIsSearchLoaded] = useState(false);
	if (isSearchOpen && !isSearchLoaded) setIsSearchLoaded(true);
	const menuToggleRef = useRef<HTMLButtonElement>(null);
	const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
	const mobileMenuRef = useRef<HTMLDivElement>(null);
	const logoClicksRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
	const pathname = usePathname();
	const { language } = useLanguage();
	// The proxy rewrites `/th/projects` to `/projects`; strip the prefix either way.
	const currentPath = stripLocalePath(pathname).path;
	const withLocale = (href: string) => localePath(href, language);

	const isActive = (href: string) => {
		if (href === "/") return currentPath === "/";
		return currentPath.startsWith(href);
	};

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			setIsScrolled(window.scrollY > 20);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
		};
	}, []);

	// Listen here, not in the lazy palette: a press before its code arrives then
	// opens the dialog as soon as it does.
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setIsSearchOpen((open) => !open);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	// Close mobile menu with Escape key + manage focus + trap Tab (a11y)
	useEffect(() => {
		if (!isMobileMenuOpen) {
			// Return focus to the toggle when the menu closes
			if (
				document.activeElement instanceof HTMLElement &&
				(mobileMenuRef.current?.contains(document.activeElement) ||
					document.activeElement.dataset.menuInside === "true")
			) {
				menuToggleRef.current?.focus();
			}
			return;
		}
		// Move focus into the menu when it opens
		firstMenuLinkRef.current?.focus();
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setIsMobileMenuOpen(false);
				return;
			}
			if (e.key !== "Tab" || !mobileMenuRef.current) return;
			const focusable = mobileMenuRef.current.querySelectorAll<HTMLElement>(
				'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
			);
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (e.shiftKey) {
				if (document.activeElement === first) {
					e.preventDefault();
					last.focus();
				}
			} else {
				if (document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isMobileMenuOpen]);

	// A plain link, not <Link>: the home page loads this section late, so a
	// client-side navigation finds no #contact yet and stays at the top.
	const contactHref = withLocale("/#contact");
	const ctaLabel = { en: "Contact", th: "ติดต่อ", ja: "お問い合わせ", zh: "联系" }[language];

	return (
		<header
			className={cn(
				"fixed inset-x-0 top-0 z-50 border-b-2 border-border transition-colors duration-200 print:hidden",
				isScrolled ? "bg-background/95 backdrop-blur-md" : "bg-background/80 backdrop-blur-sm",
			)}
		>
			<div className="mx-auto max-w-[1280px] px-4 sm:px-6">
				<div className="flex h-14 items-center justify-between gap-4">
					<Link
						href={withLocale("/")}
						className="flex shrink-0 items-center"
						onClick={() => {
							const now = Date.now();
							const clicks = logoClicksRef.current;
							if (now - clicks.last > 1200) clicks.count = 0;
							clicks.count += 1;
							clicks.last = now;
							if (clicks.count >= 7) {
								clicks.count = 0;
								window.dispatchEvent(new Event("wintuner:party"));
							}
						}}
						aria-label="WinTuner — home"
					>
						<span className="font-display text-[10.5px] leading-none whitespace-nowrap">
							WIN<span className="text-muted-foreground">TUNER</span>
						</span>
					</Link>

					{/* Desktop Navigation */}
					<nav aria-label="Main" className="hidden min-w-0 items-center gap-5 lg:flex">
						{navItems.map((item) => (
							<Link
								key={item.href}
								href={withLocale(item.href)}
								aria-current={isActive(item.href) ? "page" : undefined}
								className={cn(
									"relative py-1 text-[15px] transition-colors duration-200",
									isActive(item.href)
										? "text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-primary"
										: "text-muted-foreground hover:text-foreground",
								)}
							>
								{item.label[language]}
							</Link>
						))}
					</nav>

					<div className="flex shrink-0 items-center gap-2">
						<div className="hidden items-center gap-3 md:flex">
							{socialLinks.map((link) => (
								<a
									key={link.label}
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={link.label}
									title={link.label}
									className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
								>
									<link.icon className="h-4 w-4" />
								</a>
							))}
							<div className="flex items-center">
								<SearchButton onClick={() => setIsSearchOpen(true)} />
							</div>
							<div className="flex items-center">
								<LanguageToggle />
							</div>
							<a
								href={contactHref}
								className="ml-2 hidden items-center gap-1.5 border-b-2 border-line-strong pb-0.5 text-[15px] font-medium text-foreground transition-colors hover:border-primary sm:inline-flex"
							>
								{ctaLabel}
								<ArrowRight className="h-3.5 w-3.5" />
							</a>
						</div>
						<div className="flex items-center md:hidden">
							<LanguageToggle />
						</div>
						<button
							ref={menuToggleRef}
							onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
							className="flex h-9 w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground lg:hidden"
							aria-label="Toggle menu"
							aria-expanded={isMobileMenuOpen}
							aria-controls="mobile-menu"
						>
							<div className="flex w-5 flex-col gap-1.5">
								<span
									className={cn(
										"h-0.5 bg-current transition-all duration-300 origin-center",
										isMobileMenuOpen ? "w-5 translate-y-1 rotate-45" : "w-5",
									)}
								/>
								<span
									className={cn(
										"h-0.5 bg-current transition-all duration-300",
										isMobileMenuOpen && "opacity-0 translate-x-2",
									)}
								/>
								<span
									className={cn(
										"h-0.5 bg-current transition-all duration-300 origin-center",
										isMobileMenuOpen ? "w-5 -translate-y-1 -rotate-45" : "w-5",
									)}
								/>
							</div>
						</button>
					</div>
				</div>

				{/* Mobile Menu */}
				<div
					id="mobile-menu"
					className={cn(
						"grid overflow-hidden transition-all duration-300 ease-in-out lg:hidden",
						isMobileMenuOpen
							? "grid-rows-[1fr] opacity-100 border-t border-border"
							: "grid-rows-[0fr]",
					)}
				>
					<div className="overflow-hidden">
						{/* Safe-area padding lives on the collapsible content (clipped when closed),
							so phones with gesture bars / home indicators never hide the last row. */}
						<div ref={mobileMenuRef} className="flex flex-col divide-y divide-border/70 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
							{navItems.map((item, index) => (
								<Link
									key={item.href}
									href={withLocale(item.href)}
									onClick={() => setIsMobileMenuOpen(false)}
									ref={index === 0 ? firstMenuLinkRef : undefined}
									data-menu-inside="true"
									className={cn(
										"flex items-center gap-3 py-3 text-base transition-colors duration-200",
										isActive(item.href)
											? "text-foreground"
											: "text-muted-foreground hover:text-foreground",
									)}
								>
									{item.label[language]}
								</Link>
							))}

							<div className="mt-3 flex flex-wrap items-center gap-3 pt-4">
								<SearchButton onClick={() => setIsSearchOpen(true)} />
								{socialLinks.map((link) => (
									<a
										key={link.label}
										href={link.href}
										target="_blank"
										rel="noopener noreferrer"
										aria-label={link.label}
										className="flex h-9 w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
									>
										<link.icon className="h-4 w-4" />
									</a>
								))}
								<a
									href={contactHref}
									onClick={() => setIsMobileMenuOpen(false)}
									className="ml-auto inline-flex h-9 items-center gap-1.5 border-b border-line-strong pb-0.5 text-[15px] font-medium text-foreground"
								>
									{ctaLabel}
									<ArrowRight className="h-3.5 w-3.5" />
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>
			{/* One dialog for both search buttons and the Ctrl/Cmd+K shortcut. */}
			{isSearchLoaded && <CommandPalette open={isSearchOpen} onOpenChange={setIsSearchOpen} />}
		</header>
	);
}
