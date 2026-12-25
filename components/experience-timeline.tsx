"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { experiences } from "@/constants/cv-data";
import { localePath } from "@/constants/languages";
import { renderTextWithLinks } from "@/lib/render-text-with-links";
import { useLanguage } from "./language-provider";

const COPY = {
	en: { title: "Experience", resume: "Full resume" },
	th: { title: "ประสบการณ์", resume: "ดูเรซูเม่ฉบับเต็ม" },
	ja: { title: "職務経験", resume: "履歴書を見る" },
	zh: { title: "工作经历", resume: "查看完整简历" },
} as const;

export function ExperienceTimeline() {
	const { language } = useLanguage();
	const t = COPY[language];

	return (
		<section
			id="experience"
			className="px-4 sm:px-6 py-20 sm:py-24 border-t border-border content-visibility-auto"
		>
			<div className="mx-auto max-w-7xl">
				<div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<h2 className="font-serif text-3xl sm:text-4xl">{t.title}</h2>
					<Link
						href={localePath("/introduction", language)}
						className="group inline-flex shrink-0 items-center gap-2 self-start border-b border-line-strong pb-0.5 text-sm font-medium text-foreground transition-colors hover:border-primary sm:self-end"
					>
						{t.resume}
						<ArrowRight className="arrow-spring h-3.5 w-3.5" />
					</Link>
				</div>

				<div className="divide-y divide-border border-y border-border">
					{experiences[language].map((job) => (
						<article key={job.company} className="grid gap-3 py-8 sm:grid-cols-[200px_1fr] sm:gap-10">
							<p className="text-sm leading-7 text-muted-foreground">{job.period}</p>
							<div>
								<h3 className="text-xl font-semibold leading-snug text-foreground">{job.role}</h3>
								<p className="mt-1 text-[15px] text-foreground/85">{job.company}</p>
								<ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted-foreground marker:text-faint">
									{job.points.map((point) => (
										<li key={point}>{renderTextWithLinks(point)}</li>
									))}
								</ul>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
