"use client";

import { experiences } from "@/constants/cv-data";
import { useLanguage } from "./language-provider";
import { renderTextWithLinks } from "@/lib/render-text-with-links";

const t = {
	en: {
		kicker: "Journey",
		title: "Experience",
		desc: "Where I've been and what I've been building — a timeline of roles, projects, and the lessons that came with them.",
	},
	th: {
		kicker: "เส้นทาง",
		title: "ประสบการณ์",
		desc: "เส้นทางและสิ่งที่ได้สร้างมา — ไทม์ไลน์ของบทบาท โปรเจกต์ และบทเรียนที่ได้เรียนรู้",
	},
	ja: {
		kicker: "Journey",
		title: "Experience",
		desc: "Where I've been and what I've been building — a timeline of roles, projects, and the lessons that came with them.",
	},
	zh: {
		kicker: "Journey",
		title: "Experience",
		desc: "Where I've been and what I've been building — a timeline of roles, projects, and the lessons that came with them.",
	},
} as const;

export function ExperienceTimeline() {
	const { language } = useLanguage();
	const copy = t[language];
	const items = experiences[language];

	return (
		<section
			id="experience"
			className="px-4 sm:px-6 py-20 sm:py-28 border-t border-border content-visibility-auto"
		>
			<div className="mx-auto max-w-7xl">
				<div className="mb-10 space-y-4 sm:mb-14">
					<p className="section-kicker">
						{copy.kicker}
					</p>
					<h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
						{copy.title}
					</h2>
					<p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
						{copy.desc}
					</p>
				</div>

				<div className="relative">
					{/* Vertical hairline, centered under the 14px dots */}
					{items.length > 0 && (
						<span
							aria-hidden="true"
							className="absolute left-[7px] top-1.5 bottom-2 w-px bg-border/80"
						/>
					)}

					<div className="space-y-12 sm:space-y-14">
						{items.map((exp) => (
							<article
								key={exp.title}
								className="group relative pl-8 sm:pl-12"
							>
								{/* Timeline dot (14px, centered on the hairline at 7px) */}
								<span
									aria-hidden="true"
									className="absolute left-0 top-1.5 flex h-3.5 w-3.5 items-center justify-center"
								>
									<span
										aria-hidden="true"
										className="h-1.5 w-1.5 bg-line-strong"
									/>
								</span>

								<div className="flex flex-col gap-1.5">
									<div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4">
										<h3 className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-foreground">
											{exp.title}
										</h3>
										<span className="shrink-0 font-mono text-xs text-muted-foreground">
											{exp.period}
										</span>
										{exp.badge && (
											<span className="shrink-0 border border-border px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
												{exp.badge}
											</span>
										)}
									</div>

									<ul className="mt-3 space-y-2.5">
										{exp.points.map((point) => (
											<li
												key={point}
												className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
											>
												<span
													aria-hidden="true"
													className="mt-[9px] h-px w-3 shrink-0 bg-border"
												/>
												<span>{renderTextWithLinks(point)}</span>
											</li>
										))}
									</ul>
								</div>
							</article>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
