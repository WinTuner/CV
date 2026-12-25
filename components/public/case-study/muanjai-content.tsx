"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bot, Clock, FileSearch, MessageSquare, Reply } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { SOCIAL_LINKS } from "@/lib/site";
import { localePath } from "@/constants/languages";
import { MUANJAI_STACK, muanjaiCaseStudy } from "@/constants/case-study-muanjai";

const FLOW_ICONS = [MessageSquare, Clock, FileSearch, Bot, Reply];

export function MuanjaiContent() {
	const { language } = useLanguage();
	const t = muanjaiCaseStudy[language];
	return (
		<article className="px-4 sm:px-6 py-12 sm:py-20">
			<div className="mx-auto max-w-4xl">
				{/* Hero */}
				<div>
					<Link
						href={localePath("/projects", language)}
						className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
					>
						<ArrowLeft className="h-3.5 w-3.5" />
						{t.backToProjects}
					</Link>
					<p className="mt-8 text-sm text-muted-foreground">
						{t.kicker}
					</p>
					<h1 className="mt-3 font-serif text-4xl sm:text-5xl text-balance">
						{t.title}
					</h1>
					<p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-muted-foreground">
						{t.subtitle}
					</p>
					<div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-muted-foreground">
						<span className="text-foreground font-medium">{t.role}</span>
						<span>{t.period}</span>
					</div>
					<div className="relative mt-10 aspect-video overflow-hidden border border-border bg-card">
						<Image
							src="/art/muanjai.svg"
							alt={t.pictureAlt}
							fill
							priority
							sizes="(max-width: 896px) 100vw, 896px"
							className="object-cover"
						/>
					</div>
					{/* Stack */}
					<div className="mt-8">
						<p className="text-sm text-muted-foreground">
							{t.stackLabel}
						</p>
						<div className="mt-3 flex flex-wrap gap-2">
							{MUANJAI_STACK.map((tech) => (
								<span
									key={tech}
									className="border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground"
								>
									{tech}
								</span>
							))}
						</div>
					</div>
					{/* Metrics */}
					<div className="mt-8 grid gap-3 sm:grid-cols-3">
						{t.metrics.map((metric) => (
							<div
								key={metric.label}
								className="border border-border bg-card px-4 py-5"
							>
								<p className="tabular text-4xl text-foreground">
									{metric.value}
								</p>
								<p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
									{metric.label}
								</p>
							</div>
						))}
					</div>
				</div>

				{/* Sections */}
				<div className="mt-14 space-y-12">
					{t.sections.map((section, index) => (
						<section key={section.id} id={section.id} className="scroll-mt-28">
							<div className="flex items-baseline gap-4">
								<span className="font-mono text-[11px] text-faint">
									{String(index + 1).padStart(2, "0")}
								</span>
								<h2 className="font-serif text-2xl sm:text-3xl">
									{section.title}
								</h2>
							</div>
							<div className="mt-4 space-y-4 border-l border-border pl-6 sm:pl-8">
								{section.body.map((paragraph, i) => (
									<p key={i} className="leading-relaxed text-muted-foreground">
										{paragraph}
									</p>
								))}
								{section.id === "architecture" && (
									<figure className="pt-3">
										<ol className="grid gap-2 md:grid-cols-5">
											{t.flow.map((step, i) => {
												const Icon = FLOW_ICONS[i];
												return (
													<li
														key={step}
														className="flex items-center gap-3 border border-border bg-card p-4 md:flex-col md:items-start"
													>
														<Icon aria-hidden="true" className="h-6 w-6 shrink-0 text-primary" />
														<span className="text-sm leading-relaxed text-foreground">
															{i + 1}. {step}
														</span>
													</li>
												);
											})}
										</ol>
										<figcaption className="mt-3 text-sm text-muted-foreground">{t.flowCaption}</figcaption>
									</figure>
								)}
							</div>
						</section>
					))}

					{/* Learnings */}
					<section className="border border-border bg-card px-6 py-8 sm:px-8">
						<h2 className="font-serif text-2xl font-medium tracking-tight">
							{t.learningsLabel}
						</h2>
						<ul className="mt-5 space-y-3">
							{t.learnings.map((lesson) => (
								<li key={lesson} className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground">
									<span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-primary" />
									{lesson}
								</li>
							))}
						</ul>
					</section>

					{/* CTA */}
					<section>
						<h2 className="font-serif text-2xl font-medium tracking-tight">
							{t.ctaTitle}
						</h2>
						<div className="mt-5 flex flex-col gap-3 sm:flex-row">
							<a
								href={SOCIAL_LINKS.lineOa}
								target="_blank"
								rel="noopener noreferrer"
								className="btn-hud group"
							>
								<MessageSquare className="h-4 w-4" />
								{t.ctaLineOa}
								<ArrowRight className="arrow-spring h-4 w-4" />
							</a>
							<Link
								href={localePath("/projects", language)}
								className="btn-hud-outline"
							>
								{t.ctaProjects}
							</Link>
						</div>
					</section>
				</div>
			</div>
		</article>
	);
}
