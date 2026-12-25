import {
	GITHUB_API_BASE,
	GITHUB_GRAPHQL_URL,
	GITHUB_USERNAME,
	GITHUB_USER_AGENT,
	githubRepoUrl,
} from "./site";

export interface Project {
	id: number;
	title: string;
	description: string;
	tags: string[];
	status: "shipped" | "in-progress" | "archived";
	category: string;
	year: string;
	stars: number;
	forks: number;
	url: string;
	homepage?: string;
	fork?: boolean;
}

export interface WipItem {
	id: number;
	name: string;
	description: string;
	progress: number;
	lastUpdated: string; // ISO timestamp
	url: string;
	branch: string;
	/** Real commit count from GitHub; null when it could not be read. */
	commits: number | null;
}

export interface ActivityItem {
	type: "commit" | "pr" | "create" | "branch";
	project: string;
	message: { en: string; th: string } | string;
	time: string; // ISO timestamp
	prAction?: "opened" | "closed" | "merged";
	prTitle?: string;
}

export interface ContributionDay {
	date: string; // yyyy-mm-dd
	count: number;
	level: 0 | 1 | 2 | 3 | 4;
}
export interface ContributionWeek {
	days: ContributionDay[];
}

export interface Contributions {
	weeks: ContributionWeek[];
	total: number;
}

export interface Contributor {
	login: string;
	avatarUrl: string;
	profileUrl: string;
	contributions: number;
}

/**
 * Upstream repos the owner contributes to (not owned by GITHUB_USERNAME).
 * Keyed by display title so introduction cards and project grids can look
 * up where to fetch the contributor list from.
 */
export const CONTRIBUTOR_UPSTREAMS: Record<string, { owner: string; repo: string }> = {
	AutoOS: { owner: "tinodin", repo: "AutoOS" },
	SynToolkit: { owner: "Synergy-Tweaks", repo: "SynToolkit" },
	SynergyOS: { owner: "Synergy-Tweaks", repo: "SynergyOS" },
};

/**
 * Forks that hold the owner's own work: merged pull requests upstream, or
 * coursework committed to the fork. Every other fork is only a copy, so the
 * site leaves it out. Add a name here after contributing to a new project.
 */
const FORKS_WITH_OWN_WORK = new Set([
	...Object.keys(CONTRIBUTOR_UPSTREAMS),
	"ProjectPruta",
	"roomy",
	"asg-backend-682110174",
	"lab-web-boot",
	"Kotlin-for-Server-Side-Development-workshop-1",
]);

export function isOwnWork(repo: { name: string; fork: boolean }): boolean {
	// A repository named after the account only holds the GitHub profile text.
	if (repo.name === GITHUB_USERNAME) return false;
	return !repo.fork || FORKS_WITH_OWN_WORK.has(repo.name);
}

/**
 * Parse a `https://github.com/<owner>/<repo>` URL into its parts.
 * Returns null for non-GitHub URLs, short URLs, or extra path segments
 * beyond owner/repo (e.g. `/owner/repo/tree/main` still resolves to
 * owner/repo — only the first two segments matter).
 */
export function parseGithubRepoUrl(url: string | undefined): {
	owner: string;
	repo: string;
} | null {
	if (!url) return null;
	try {
		const parsed = new URL(url.trim());
		if (parsed.hostname.toLowerCase() !== "github.com") return null;
		const [owner, repoRaw] = parsed.pathname.split("/").filter(Boolean);
		if (!owner || !repoRaw) return null;
		// Strip `.git` suffix (`…/repo.git`) if present.
		const repo = repoRaw.replace(/\.git$/, "");
		if (!CONTRIBUTOR_NAME_PATTERN.test(owner) || !CONTRIBUTOR_NAME_PATTERN.test(repo)) {
			return null;
		}
		return { owner, repo };
	} catch {
		return null;
	}
}

/**
 * Resolve where to fetch the contributor list from for any project card.
 *
 * 1. Explicit upstream mapping wins (AutoOS → tinodin/AutoOS, so forks
 *    still show the upstream community).
 * 2. Otherwise parse `url` — every `Project.url` from GitHub is a
 *    `github.com/<owner>/<repo>` link, so every project resolves.
 * 3. Otherwise null → caller renders nothing (non-GitHub links like LINE).
 */
export function resolveContributorSource(
	name: string,
	url?: string,
): { owner: string; repo: string } | null {
	const upstream = CONTRIBUTOR_UPSTREAMS[name];
	if (upstream) return upstream;
	return parseGithubRepoUrl(url);
}

interface GitHubRepo {
	id: number;
	name: string;
	description: string | null;
	language: string | null;
	topics: string[];
	fork: boolean;
	created_at: string;
	pushed_at: string;
	archived: boolean;
	stargazers_count: number;
	forks_count: number;
	size: number;
	homepage: string | null;
	html_url: string;
	default_branch: string;
}

const API_URL = `${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100`;

const globalForGithub = globalThis as unknown as {
	githubReposCache?: { data: Project[]; timestamp: number };
	githubWipCache?: { data: WipItem[]; timestamp: number };
	githubActivityCache?: { data: ActivityItem[]; timestamp: number };
	githubContributorsCache?: Record<string, { data: Contributor[]; timestamp: number }>;
};

const CACHE_DURATION = 10 * 60 * 1000; // 10-minute in-memory cache
// Contributor lists barely change; keep them warm far longer so scrolling a
// long project grid never re-hits the GitHub API.
const CONTRIBUTOR_CACHE_DURATION = 60 * 60 * 1000;

// Upstream main repo for AutoOS — link to tinodin/AutoOS, not the owner's fork.
const AUTOOS_URL = "https://github.com/tinodin/AutoOS";

const REPO_DESCRIPTIONS: Record<string, string> = {
	AutoOS: "Moves you to a clean Windows installation on a separate partition, automatically. Built with WinUI 3 and Native AOT.",
	SynToolkit: "Control panel for SynergyOS: apply tweaks, save profiles and run maintenance from one app.",
	SynergyOS: "Playbook that tunes Windows for gaming and heavy use while keeping it stable for everyday work.",
	ProjectPruta: "Smart city map for Phlu Ta Luang municipality that tracks public equipment and takes repair requests.",
	"ClassMate-AI": "AI study assistant that answers questions in Thai from your own course material. Next.js, Supabase and Gemini embeddings.",
	"group-deploy-project": "Online shop split into five microservices behind one nginx gateway, with a Next.js front end and CI/CD to Docker Hub.",
	"github-realtime-dashboard": "GitHub dashboard with profile stats, contribution calendar and language breakdown. React 19 and Vite.",
	"e-com-": "E-commerce store with shop, cart and checkout pages, on an Express and SQLite API.",
	labFinal: "Library management system in Java for members, books, borrowing and returns.",
	DotDoctor: "Checks Linux dotfiles and Hyprland setups for missing dependencies and config problems.",
	"aim4-mod": "Modified version of AIM4, a simulator for managing self-driving cars at intersections.",
	"AEGIS-1-Terminal-Twine-game": "Text-based horror game made with Twine and SugarCube. Manage oxygen and sanity aboard a space station.",
	"linux-vs-windows-latency": "C benchmark that compares input latency and scheduling on Linux and Windows using the same hardware.",
	"asg-backend-682110174": "Coursework: a Spring Data JPA domain model with a REST API, H2 database and unit tests.",
};

function describeRepo(repo: GitHubRepo): string {
	return (
		REPO_DESCRIPTIONS[repo.name] ||
		repo.description ||
		(repo.fork
			? "A fork with my own changes."
			: repo.language
				? `A ${repo.language} project.`
				: "A project on GitHub.")
	);
}

function repoUrl(repo: GitHubRepo): string {
	return repo.name === "AutoOS" ? AUTOOS_URL : repo.html_url;
}

function githubHeaders(): Record<string, string> {
	const headers: Record<string, string> = {
		Accept: "application/vnd.github.v3+json",
		"User-Agent": GITHUB_USER_AGENT,
	};
	if (process.env.GITHUB_TOKEN) {
		headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
	}
	return headers;
}

function resolveRepoStatus(repo: GitHubRepo): Project["status"] {
	if (repo.archived) return "archived";
	const sixtyDaysAgo = Date.now() - 60 * 24 * 60 * 60 * 1000;
	return new Date(repo.pushed_at).getTime() > sixtyDaysAgo ? "in-progress" : "shipped";
}

function categorizeRepo(repo: GitHubRepo): string {
	const nameLower = repo.name.toLowerCase();
	if (repo.fork) return "openSource";
	if (
		nameLower.includes("lab") ||
		nameLower.includes("homework") ||
		nameLower.includes("class") ||
		nameLower.includes("course") ||
		nameLower.includes("final") ||
		nameLower.includes("sample-boot") ||
		nameLower.includes("asg-")
	)
		return "academic";
	if (
		nameLower.includes("hackathon") ||
		nameLower.includes("competition") ||
		nameLower.includes("contest") ||
		nameLower.includes("hylife")
	)
		return "competition";
	if (repo.homepage || repo.stargazers_count > 2) return "production";
	return "personal";
}

function buildProjectTags(repo: GitHubRepo): string[] {
	const tags = [repo.language, ...(repo.topics || [])].filter((t): t is string => Boolean(t));
	return tags.length > 0 ? tags : ["GitHub"];
}

/** GitHub keeps this field as typed, so it can lack the protocol and would then open a page on this site. */
function websiteUrl(homepage: string | null): string | undefined {
	const url = homepage?.trim();
	if (!url) return undefined;
	return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function mapRepoToProject(repo: GitHubRepo): Project {
	const year = repo.created_at
		? new Date(repo.created_at).getFullYear().toString()
		: new Date().getFullYear().toString();
	return {
		id: repo.id,
		title: repo.name,
		description: describeRepo(repo),
		tags: buildProjectTags(repo),
		status: resolveRepoStatus(repo),
		category: categorizeRepo(repo),
		year,
		stars: repo.stargazers_count,
		forks: repo.forks_count,
		url: repoUrl(repo),
		// An archived project's website is usually offline.
		homepage: repo.archived ? undefined : websiteUrl(repo.homepage),
		fork: repo.fork,
	};
}

/** Shown when GitHub cannot be reached. */
const fallbackProjects: Project[] = [
	{
		id: 1305752375,
		title: "AutoOS",
		description: REPO_DESCRIPTIONS.AutoOS,
		tags: ["C#", ".NET 10", "WinUI 3", "Windows"],
		status: "in-progress",
		category: "openSource",
		year: "2026",
		stars: 0,
		forks: 0,
		url: AUTOOS_URL,
		fork: true,
	},
	{
		id: 108,
		title: "ClassMate-AI",
		description: REPO_DESCRIPTIONS["ClassMate-AI"],
		tags: ["TypeScript", "Next.js", "Supabase", "RAG"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("ClassMate-AI"),
		fork: false,
	},
	{
		id: 109,
		title: "group-deploy-project",
		description: REPO_DESCRIPTIONS["group-deploy-project"],
		tags: ["TypeScript", "Docker", "Nginx", "CI/CD"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 1,
		url: githubRepoUrl("group-deploy-project"),
		fork: false,
	},
	{
		id: 100,
		title: "DotDoctor",
		description: REPO_DESCRIPTIONS.DotDoctor,
		tags: ["Go", "CLI", "Linux"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("DotDoctor"),
		fork: false,
	},
	{
		id: 101,
		title: "aim4-mod",
		description: REPO_DESCRIPTIONS["aim4-mod"],
		tags: ["Java", "HTML", "Simulation"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("aim4-mod"),
		fork: false,
	},
	{
		id: 103,
		title: "linux-vs-windows-latency",
		description: REPO_DESCRIPTIONS["linux-vs-windows-latency"],
		tags: ["C", "Linux", "Benchmark"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("linux-vs-windows-latency"),
		fork: false,
	},
	{
		id: 107,
		title: "asg-backend-682110174",
		description: REPO_DESCRIPTIONS["asg-backend-682110174"],
		tags: ["Java", "Spring Boot", "JPA"],
		status: "in-progress",
		category: "academic",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("asg-backend-682110174"),
		fork: true,
	},
	{
		id: 102,
		title: "AEGIS-1-Terminal-Twine-game",
		description: REPO_DESCRIPTIONS["AEGIS-1-Terminal-Twine-game"],
		tags: ["Twine", "HTML", "CSS", "Game"],
		status: "shipped",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("AEGIS-1-Terminal-Twine-game"),
		fork: false,
	},
];

interface GitHubContributor {
	login?: string;
	avatar_url?: string;
	html_url?: string;
	contributions?: number;
	type?: string;
}

const CONTRIBUTOR_NAME_PATTERN = /^[A-Za-z0-9_.-]{1,100}$/;

/**
 * Live contributor list for an upstream repo (e.g. tinodin/AutoOS).
 *
 * Same caching shape as the other GitHub helpers: 10-minute in-memory +
 * 1-hour ISR. Bots are filtered out. Returns [] when GitHub is
 * unreachable so callers can render nothing instead of failing.
 */
export async function getRepoContributors(
	owner: string,
	repo: string,
): Promise<Contributor[]> {
	if (!CONTRIBUTOR_NAME_PATTERN.test(owner) || !CONTRIBUTOR_NAME_PATTERN.test(repo)) {
		return [];
	}
	const cacheKey = `${owner}/${repo}`.toLowerCase();
	const now = Date.now();
	const cached = globalForGithub.githubContributorsCache?.[cacheKey];
	if (cached && now - cached.timestamp < CONTRIBUTOR_CACHE_DURATION) {
		return cached.data;
	}

	try {
		const response = await fetch(
			`${GITHUB_API_BASE}/repos/${owner}/${repo}/contributors?per_page=24`,
			{ next: { revalidate: 3600 }, headers: githubHeaders() },
		);
		if (!response.ok) {
			const warn = response.status === 403 ? console.warn : console.error;
			warn(
				`Failed to fetch contributors for ${owner}/${repo}: ${response.status} ${response.statusText}`,
			);
			return cached?.data ?? [];
		}
		const raw = (await response.json()) as unknown;
		if (!Array.isArray(raw)) return cached?.data ?? [];

		const result = (raw as GitHubContributor[])
			.filter((c) => c?.login && c.type !== "Bot" && !c.login.endsWith("[bot]"))
			.map((c) => ({
				login: c.login as string,
				avatarUrl: c.avatar_url ?? "",
				profileUrl: c.html_url ?? `https://github.com/${c.login}`,
				contributions: c.contributions ?? 0,
			}));
		globalForGithub.githubContributorsCache = {
			...globalForGithub.githubContributorsCache,
			[cacheKey]: { data: result, timestamp: now },
		};
		return result;
	} catch (error) {
		console.error(`Error fetching contributors for ${owner}/${repo}:`, error);
		return cached?.data ?? [];
	}
}

export async function getGithubRepos(): Promise<Project[]> {
	const now = Date.now();
	if (
		globalForGithub.githubReposCache &&
		now - globalForGithub.githubReposCache.timestamp < CACHE_DURATION
	) {
		return globalForGithub.githubReposCache.data;
	}

	try {
		const response = await fetch(API_URL, {
			next: { revalidate: 3600 }, // Cache on edge/server for 1 hour
			headers: githubHeaders(),
		});

		if (!response.ok) {
			// 403 without GITHUB_TOKEN just means the rate limit is spent; the
			// bundled fallback below is the intended result, not an error.
			const warn = response.status === 403 ? console.warn : console.error;
			warn(
				`Failed to fetch GitHub repos: ${response.status} ${response.statusText}${
					response.status === 403 ? " (set GITHUB_TOKEN to raise the limit)" : ""
				}`,
			);
			return fallbackProjects;
		}

		const repos = await response.json();
		if (!Array.isArray(repos)) {
			return fallbackProjects;
		}

		// Sort by pushed date descending (filter() already copied the array)
		const sortedRepos = repos.filter(isOwnWork).sort((a, b) => {
			const dateA = new Date(a.pushed_at).getTime();
			const dateB = new Date(b.pushed_at).getTime();
			return dateB - dateA;
		});

		const result = sortedRepos.map(mapRepoToProject);

		globalForGithub.githubReposCache = { data: result, timestamp: now };
		return result;
	} catch (error) {
		console.error("Error fetching GitHub repos:", error);
		return fallbackProjects;
	}
}

interface GraphQLCalendarResponse {
	data?: {
		user?: {
			contributionsCollection?: {
				contributionCalendar?: {
					totalContributions?: number;
					weeks?: Array<{
						contributionDays?: Array<{
							date?: string;
							contributionCount?: number;
							contributionLevel?: string;
						}>;
					}>;
				};
			};
		};
	};
}

const CONTRIBUTION_LEVELS: Record<string, ContributionDay["level"]> = {
	FIRST_QUARTILE: 1,
	SECOND_QUARTILE: 2,
	THIRD_QUARTILE: 3,
	FOURTH_QUARTILE: 4,
};

/** Sent when there is no real calendar to show; the site then hides the section. */
const NO_CONTRIBUTIONS: Contributions = { weeks: [], total: 0 };

/** The last year of contributions. GitHub only gives this to requests with a token. */
export async function getGithubContributions(): Promise<Contributions> {
	const now = Date.now();
	const cache = (
		globalThis as unknown as {
			githubContributionsCache?: { data: Contributions; timestamp: number };
		}
	).githubContributionsCache;
	if (cache && now - cache.timestamp < CACHE_DURATION) {
		return cache.data;
	}

	const token = process.env.GITHUB_TOKEN;

	if (!token) return NO_CONTRIBUTIONS;

	try {
		const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}`;

		const response = await fetch(GITHUB_GRAPHQL_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
				"User-Agent": GITHUB_USER_AGENT,
			},
			body: JSON.stringify({ query, variables: { login: GITHUB_USERNAME } }),
			next: { revalidate: 3600 },
		});

		if (!response.ok) {
			console.warn(`Failed to fetch GitHub contributions: ${response.status}`);
			return cache?.data ?? NO_CONTRIBUTIONS;
		}

		const json = (await response.json()) as GraphQLCalendarResponse;
		const calendar =
			json?.data?.user?.contributionsCollection?.contributionCalendar;

		if (!calendar?.weeks?.length) {
			console.warn("GitHub sent no contribution calendar");
			return cache?.data ?? NO_CONTRIBUTIONS;
		}

		const weeks: ContributionWeek[] = calendar.weeks.map((week) => ({
			days: (week.contributionDays ?? []).map((day) => ({
				date: day.date ?? "",
				count: day.contributionCount ?? 0,
				level: CONTRIBUTION_LEVELS[day.contributionLevel ?? ""] ?? 0,
			})),
		}));

		const result: Contributions = {
			weeks,
			total: calendar.totalContributions ?? 0,
		};
		(
			globalThis as unknown as {
				githubContributionsCache?: { data: Contributions; timestamp: number };
			}
		).githubContributionsCache = { data: result, timestamp: now };
		return result;
	} catch (error) {
		console.error("Error fetching GitHub contributions:", error);
		return cache?.data ?? NO_CONTRIBUTIONS;
	}
}
