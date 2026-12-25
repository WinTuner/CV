"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { professionalExperience } from "@/constants/cv-data";
import { localePath } from "@/constants/languages";
import { SOCIAL_LINKS } from "@/lib/site";
import type { ProjectItem } from "@/types/cv";
import { MergedPrs } from "./merged-prs";
import { useLanguage } from "./language-provider";
import { GithubIcon } from "./social-icons";

/** Home page selection, in order. The text comes from the resume data. */
const SELECTED: Array<{ name: string; stack: string[]; caseStudy?: string; image?: string }> = [
	{
		name: "Muanjai (ม่วนใจ๋)",
		stack: ["Next.js", "Python · FastAPI", "PostgreSQL", "LINE"],
		caseStudy: "/case-study/muanjai",
		image: "/art/muanjai.svg",
	},
	{ name: "AutoOS", stack: ["C#", "WinUI 3", "Native AOT"] },
	{ name: "SynToolkit", stack: ["C#", "WinUI 3", "WinGet"] },
	{ name: "SynergyOS", stack: ["PowerShell", "AME Wizard"] },
	{ name: "ClassMate-AI", stack: ["Next.js", "Supabase", "RAG"] },
	{ name: "group-deploy-project", stack: ["Docker", "Nginx", "CI/CD"] },
];

const COPY = {
	en: { title: "Selected projects", viewAll: "All projects", caseStudy: "Read the case study", source: "Source code", line: "Open in LINE" },
	th: { title: "ผลงานที่คัดสรร", viewAll: "ดูโปรเจกต์ทั้งหมด", caseStudy: "อ่านกรณีศึกษา", source: "ซอร์สโค้ด", line: "เปิดใน LINE" },
	ja: { title: "主なプロジェクト", viewAll: "すべてのプロジェクト", caseStudy: "ケーススタディを読む", source: "ソースコード", line: "LINE で開く" },
	zh: { title: "精选项目", viewAll: "所有项目", caseStudy: "阅读案例研究", source: "源代码", line: "在 LINE 中打开" },
} as const;

const LINK = "inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground";

export function ProjectsGrid() {
	const { language } = useLanguage();
	const t = COPY[language];
	const projects: ProjectItem[] = Object.values(professionalExperience[language]).flat();

	return (
		<section
			id="projects"
			className="px-4 sm:px-6 py-20 sm:py-24 border-t border-border content-visibility-auto"
		>
			<div className="mx-auto max-w-7xl">
				<div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<h2 className="font-serif text-3xl sm:text-4xl">{t.title}</h2>
					<Link
						href={localePath("/projects", language)}
						className="group inline-flex shrink-0 items-center gap-2 self-start border-b border-line-strong pb-0.5 text-sm font-medium text-foreground transition-colors hover:border-primary sm:self-end"
					>
						{t.viewAll}
						<ArrowRight className="arrow-spring h-3.5 w-3.5" />
					</Link>
				</div>

				<div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
					{SELECTED.map(({ name, stack, caseStudy, image }) => {
						const project = projects.find((item) => item.name === name);
						if (!project) return null;
						const title = "underline-offset-4 decoration-1 hover:underline";
						const picture = image ?? project.image;
						return (
							<article key={name}>
								{picture && (
									<div className="relative mb-5 aspect-video overflow-hidden border border-border bg-card">
										{/* The name and description below say what this shows. */}
										<Image
											src={picture}
											alt=""
											fill
											sizes="(max-width: 768px) 100vw, 620px"
											className="object-cover object-top"
										/>
									</div>
								)}
								<h3 className="text-xl font-semibold leading-snug">
									{caseStudy ? (
										<Link href={localePath(caseStudy, language)} className={title}>
											{project.name}
										</Link>
									) : (
										<a href={project.url} target="_blank" rel="noopener noreferrer" className={title}>
											{project.name}
										</a>
									)}
								</h3>
								<p className="mt-1 text-sm text-foreground/85">
									{project.role}
									<MergedPrs name={project.name} />
								</p>
								<p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
									{project.description}
								</p>
								<p className="mt-3 font-mono text-xs leading-relaxed text-faint">{stack.join(" / ")}</p>
								<div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
									{caseStudy ? (
										<>
											<Link href={localePath(caseStudy, language)} className={LINK}>
												{t.caseStudy}
												<ArrowRight className="h-3.5 w-3.5" />
											</Link>
											<a href={SOCIAL_LINKS.lineOa} target="_blank" rel="noopener noreferrer" className={LINK}>
												{t.line}
												<ArrowUpRight className="h-3.5 w-3.5" />
											</a>
										</>
									) : (
										<a href={project.url} target="_blank" rel="noopener noreferrer" className={LINK}>
											<GithubIcon className="h-3.5 w-3.5" />
											{t.source}
										</a>
									)}
								</div>
							</article>
						);
					})}
				</div>
			</div>
		</section>
	);
}
