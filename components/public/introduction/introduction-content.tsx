"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ExternalLink, Mail, Printer, X } from "lucide-react";
import {
	awards,
	copy,
	education,
	experiences,
	leadership,
	professionalExperience,
	selfDevelopment,
} from "@/constants/cv-data";
import { useLanguage } from "@/components/language-provider";
import { MergedPrs } from "@/components/merged-prs";
import { UpstreamContributors } from "@/components/contributors-row";
import { GithubIcon } from "@/components/social-icons";
import { renderTextWithLinks } from "@/lib/render-text-with-links";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";
import type { CVCategory, ProjectItem, SelfDevelopmentItem } from "@/types/cv";
import { DownloadResumeButton } from "./download-resume-button";

/** Section name on the left, content on the right; stacked on phones and paper. */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
	return (
		<section
			id={id}
			className="grid gap-6 border-t border-border py-10 sm:py-12 md:grid-cols-[180px_1fr] md:gap-10"
		>
			<h2 className="self-start font-serif text-xl">{title}</h2>
			<div className="min-w-0">{children}</div>
		</section>
	);
}

/** A line of heading text with its dates on the right. */
function Entry({ title, meta, children }: { title: string; meta?: string; children?: ReactNode }) {
	return (
		<article>
			<div className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
				<h3 className="text-lg font-semibold leading-snug">{title}</h3>
				{meta && <span className="shrink-0 text-sm text-muted-foreground">{meta}</span>}
			</div>
			{children}
		</article>
	);
}

export function IntroductionContent() {
	const { language } = useLanguage();
	const t = copy[language];
	const [activeImage, setActiveImage] = useState<{ src: string; alt: string } | null>(null);
	const resumeRef = useRef<HTMLDivElement>(null);

	// Close the lightbox with Escape
	useEffect(() => {
		if (!activeImage) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setActiveImage(null);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [activeImage]);

	const photo = (src: string | undefined, alt: string) =>
		src ? (
			<button
				type="button"
				onClick={() => setActiveImage({ src, alt })}
				aria-label={`${t.expandImage}: ${alt}`}
				className="mt-4 block h-[170px] w-full max-w-xs cursor-zoom-in overflow-hidden border border-border p-0 transition-colors hover:border-line-strong"
			>
				<Image src={src} alt={alt} width={640} height={360} sizes="320px" className="h-full w-full object-cover" />
			</button>
		) : null;

	const projects = professionalExperience[language];
	const { certifications, workshops }: SelfDevelopmentItem = selfDevelopment[language];

	return (
		<div ref={resumeRef} className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
			{/* A div: the print styles hide every <header>. */}
			<div className="space-y-5 pb-12 pt-12 sm:pt-16 print:pb-8 print:pt-0">
				<div className="space-y-3">
					<p className="text-sm text-muted-foreground">{t.pageLabel}</p>
					<h1 className="font-serif text-4xl sm:text-5xl">{t.name}</h1>
				</div>
				<p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t.intro}</p>
				<div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
					<a
						href={CONTACT_MAILTO}
						className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
					>
						<Mail className="h-4 w-4" />
						{CONTACT_EMAIL}
					</a>
					<div className="flex flex-wrap items-center gap-6" data-pdf-ignore>
						<button
							type="button"
							onClick={() => window.print()}
							className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground transition-colors hover:text-foreground print:hidden"
						>
							<Printer className="h-4 w-4" />
							{t.printLabel}
						</button>
						<DownloadResumeButton targetRef={resumeRef} language={language} />
					</div>
				</div>
			</div>

			<Section id="experience" title={t.sectionWork}>
				<div className="space-y-10">
					{experiences[language].map((job) => (
						<Entry key={job.company} title={job.role} meta={job.period}>
							<p className="mt-1 text-[15px] text-foreground/85">{job.company}</p>
							<ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-muted-foreground marker:text-faint">
								{job.points.map((point) => (
									<li key={point}>{renderTextWithLinks(point)}</li>
								))}
							</ul>
						</Entry>
					))}
				</div>
			</Section>

			<Section id="education" title={t.sectionEd}>
				<div className="grid gap-8 md:grid-cols-2">
					{education[language].map((item) => (
						<article key={item.school}>
							<h3 className="text-lg font-semibold leading-snug">{item.school}</h3>
							<p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{item.detail}</p>
							<p className="mt-1 text-sm text-muted-foreground">
								{item.period} · {t.gpaLabel} {item.gpa}
							</p>
							{photo(item.image, item.school)}
						</article>
					))}
				</div>
			</Section>

			<Section id="projects" title={t.sectionProjects}>
				<div className="space-y-12">
					{(Object.keys(projects) as CVCategory[]).map((category) => (
						<div key={category}>
							<p className="mb-5 break-after-avoid text-sm text-muted-foreground">{t.categories[category]}</p>
							<div className="grid gap-x-10 gap-y-9 md:grid-cols-2">
								{projects[category].map((project: ProjectItem) => (
									<article key={project.name}>
										<div className="flex items-start justify-between gap-4">
											<h3 className="text-lg font-semibold leading-snug">{project.name}</h3>
											{project.url && (
												<a
													href={project.url}
													target="_blank"
													rel="noopener noreferrer"
													aria-label={project.name}
													className="-m-2 flex h-9 w-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
												>
													{project.url.includes("github.com") ? (
														<GithubIcon className="h-4 w-4" />
													) : (
														<ExternalLink className="h-4 w-4" />
													)}
												</a>
											)}
										</div>
										<p className="mt-1 text-sm text-foreground/85">
											{project.role}
											<MergedPrs name={project.name} />
										</p>
										<p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
											{project.description} {project.work}
										</p>
										{photo(project.image, project.name)}
										<div className="mt-3">
											<UpstreamContributors name={project.name} url={project.url} />
										</div>
									</article>
								))}
							</div>
						</div>
					))}
				</div>
			</Section>

			<Section id="awards" title={t.sectionAwards}>
				<div className="grid gap-8 md:grid-cols-2">
					{awards[language].competitions.map((item) => (
						<article key={item.name}>
							<h3 className="text-lg font-semibold leading-snug">{item.name}</h3>
							<p className="mt-1 text-[15px] text-muted-foreground">
								{item.rank} · {item.theme}
							</p>
							{photo(item.image, item.name)}
						</article>
					))}
					{awards[language].honors.map((item) => (
						<article key={item.name}>
							<h3 className="text-lg font-semibold leading-snug">{item.name}</h3>
							<p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
								{item.detail} · {item.institution}
							</p>
						</article>
					))}
				</div>
			</Section>

			<Section id="certifications" title={t.sectionCerts}>
				<div className="grid gap-8 md:grid-cols-2">
					{[...certifications, ...workshops].map((item) => (
						<article key={item.name}>
							<h3 className="text-lg font-semibold leading-snug">{item.name}</h3>
							<p className="mt-1 text-[15px] text-muted-foreground">{item.institution}</p>
							{photo(item.image, item.name)}
						</article>
					))}
				</div>
			</Section>

			<Section id="leadership" title={t.sectionLead}>
				{leadership[language].map((item) => (
					<Entry key={item.title} title={item.title} meta={item.period}>
						<p className="mt-1 text-[15px] text-foreground/85">{item.role}</p>
						<p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
							{item.description}
						</p>
						<p className="mt-2 text-sm text-muted-foreground">{item.softSkills.join(" · ")}</p>
						{photo(item.image, item.title)}
					</Entry>
				))}
			</Section>

			{/* Lightbox */}
			{activeImage && (
				<div
					onClick={() => setActiveImage(null)}
					role="dialog"
					aria-modal="true"
					aria-label={activeImage.alt}
					className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in"
				>
					<div
						onClick={(e) => e.stopPropagation()}
						className="relative max-h-[95vh] max-w-[95vw] overflow-hidden border border-border bg-card"
					>
						<Image
							src={activeImage.src}
							alt={activeImage.alt}
							width={1600}
							height={1067}
							sizes="95vw"
							className="h-auto max-h-[90vh] w-auto max-w-[95vw] object-contain"
						/>
						<button
							type="button"
							autoFocus
							onClick={() => setActiveImage(null)}
							className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center border border-border bg-background/90 text-foreground transition-colors hover:border-line-strong"
							aria-label={t.closeImage}
						>
							<X className="h-5 w-5" />
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
