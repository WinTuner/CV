"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Mail } from "lucide-react";
import { useLanguage } from "./language-provider";
import { heroCopy } from "@/lib/hero-utils";
import { localePath } from "@/constants/languages";
import { HeroPortrait } from "./hero/hero-portrait";
import { CopyEmailButton } from "./copy-email-button";

export function HeroSection() {
	const { language } = useLanguage();

	const t = heroCopy[language];

	return (
		<section id="hero" className="relative">
			<div className="relative flex min-h-[calc(100svh-3rem)] flex-col">
				<div className="relative z-0 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-16 sm:pt-28 sm:pb-20">
					<div className="relative z-10 grid gap-14 lg:grid-cols-12 lg:gap-12 lg:items-center w-full">
					{/* Left column — display text */}
					<div className="relative lg:col-span-7 space-y-6 sm:space-y-7 border-2 border-line-strong bg-card/70 p-5 sm:p-8 lg:p-10 text-center lg:text-left flex flex-col items-center lg:items-start shadow-[8px_8px_0_0_rgba(0,0,0,0.55)]">
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							fill="currentColor"
							className="soul absolute -top-[11px] left-6 lg:left-8"
						>
							<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
						</svg>
						<p className="text-base font-medium text-foreground">{t.kicker}</p>
						<h1 className="font-display text-[1.45rem] leading-[1.75] text-ink-strong sm:text-[1.85rem] lg:text-[2.2rem] text-balance">
							{t.headlineLead}
							<br />
							<span className="serif-accent">{t.headlineAccent}</span>
						</h1>

						<p className="max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
							{t.intro}
						</p>

						<div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
							<a href="#projects" className="btn-hud group w-full sm:w-auto">
								{t.explore}
								<ArrowRight className="arrow-spring h-4 w-4" />
							</a>
							<Link
								href={localePath("/introduction", language)}
								className="btn-hud-outline group w-full sm:w-auto"
							>
								{t.resume}
								<ArrowRight className="arrow-spring h-4 w-4" />
							</Link>
						</div>

						<div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-1">
							<span className="hud-label inline-flex items-center gap-1.5 text-muted-foreground">
								<MapPin className="h-3.5 w-3.5" />
								{t.location}
							</span>
							<a
								href={`mailto:${t.email}`}
								className="hud-label inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
							>
								<Mail className="h-3.5 w-3.5" />
								{t.email}
							</a>
							<CopyEmailButton
								email={t.email}
								copyLabel={t.copyEmail}
								copiedLabel={t.emailCopied}
								iconClassName="h-3.5 w-3.5"
								className="h-9 w-9 sm:h-6 sm:w-6"
							/>
						</div>
					</div>

					{/* Right column — portrait */}
					<div className="lg:col-span-5 mx-auto w-full max-w-[22rem] lg:max-w-none">
						<HeroPortrait />
					</div>
					</div>
				</div>
			</div>
		</section>
	);
}
