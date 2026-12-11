import { GitFork, Star, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "./social-icons";
import type { Project } from "@/lib/github";

export type ProjectRowLabels = {
	/** `null` hides the status — home shows it only when it is news (shipped/archived). */
	status: string | null;
	fork: string;
	source: string;
	live: string;
};

/** One hairline row in the project list — no card chrome, no lift on hover. */
export function ProjectRow({ project, labels }: { project: Project; labels: ProjectRowLabels }) {
	return (
		<article className="group -mx-3 border-t border-border px-3 py-6 sm:py-7">
			<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
				<span>{project.year}</span>
				{labels.status && <span className="text-muted-foreground">{labels.status}</span>}
				{project.fork && (
					<span className="inline-flex items-center gap-1">
						<GitFork className="h-3 w-3" />
						{labels.fork}
					</span>
				)}
			</div>

			<h3 className="mt-2 font-serif text-[21px] font-medium leading-snug tracking-tight">
				<a
					href={project.homepage || project.url}
					target="_blank"
					rel="noopener noreferrer"
					className="transition-colors duration-200 "
				>
					{project.title}
				</a>
			</h3>

			<p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
				{project.description}
			</p>

			<p className="mt-3 font-mono text-[11.5px] leading-relaxed text-faint">
				{project.tags.join(" / ")}
			</p>

			<div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11.5px] text-muted-foreground">
				<a
					href={project.url}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-foreground"
				>
					<GithubIcon className="h-3.5 w-3.5" />
					<span className="underline-animate">{labels.source}</span>
				</a>
				{project.homepage && (
					<a
						href={project.homepage}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-foreground"
					>
						<span className="underline-animate">{labels.live}</span>
						<ArrowUpRight className="h-3 w-3" />
					</a>
				)}
				{project.stars > 0 && (
					<span className="inline-flex items-center gap-1 text-faint">
						<Star className="h-3 w-3" /> {project.stars}
					</span>
				)}
				{project.forks > 0 && (
					<span className="inline-flex items-center gap-1 text-faint">
						<GitFork className="h-3 w-3" /> {project.forks}
					</span>
				)}
			</div>
		</article>
	);
}
