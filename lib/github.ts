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
	featured?: boolean;
	highlight?: boolean;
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
	AutoOS: "AutoOS is a Native AOT WinUI 3 application that automates migrating to a new Windows installation on a separate partition. With minimal user effort, it seamlessly configures a cleaner and faster system optimized for gaming performance and productivity while preserving all system compatibility.",
	"ClassMate-AI": "AI study assistant with a Supabase-backed workspace: Thai LLM answers grounded in your own course material via Gemini embeddings, deployed on Vercel.",
	"group-deploy-project": "Online shop split into five microservices behind a single nginx gateway, with a Next.js frontend and GitHub Actions CI/CD pushing images to Docker Hub.",
	"github-realtime-dashboard": "Real-time GitHub metrics dashboard: live profile stats, contribution calendar, language analytics, repository showcase and an event-stream terminal. React 19 + Vite.",
	"e-com-": "Full-stack e-commerce storefront: Bootstrap pages for shop, cart and checkout, backed by an Express + SQLite API.",
	labFinal: "City Central Library management system in Java, built with OOP design for members, books and borrow/return flows.",
	DotDoctor: "🩺 The ultimate config doctor & dependency checker for Hyprland and modular dotfiles.",
	"aim4-mod": "A modified version of the Autonomous Intersection Management (AIM4) micro-simulator for autonomous vehicle traffic control.",
	"AEGIS-1-Terminal-Twine-game": "An atmospheric, text-based psychological cosmic horror game built with Twine and SugarCube. Manage your O2 supply and Sanity while unravelling the terrifying mystery of Case File 24 aboard the shifting AEGIS-1 station. 🚀🧠🌌",
	"linux-vs-windows-latency": "A hands-on C benchmark comparing input latency and scheduling behavior between Linux and Windows on identical hardware.",
	"sample-boot-3tier": "Day 4 starting skeleton for Backend Programming (MFU): the library app split into three tiers, ready for the DTO + MapStruct session.",
	"sample-boot-microservice": "Backend Programming (MFU) microservice session: the library app split into two programs that talk over HTTP.",
	"sample-boot-pubsub": "Backend Programming (MFU) event-driven session: the borrow service announces changes and other services react via pub/sub.",
	"sample-boot-basic": "Backend Programming (MFU) starter: a simple Spring Boot application used to learn basic web service development.",
	"asg-backend-682110174": "Assignment: Spring Data JPA domain model with relationships, H2 database, RESTful API controller, and unit tests.",
};

function describeRepo(repo: GitHubRepo): string {
	return (
		REPO_DESCRIPTIONS[repo.name] ||
		repo.description ||
		(repo.fork
			? `Forked repository ${repo.name} under active practice and custom adaptation.`
			: `Public repository for ${repo.name}. Focused on ${repo.language || "software engineering"} experiments.`)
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

function mapRepoToProject(repo: GitHubRepo, index: number): Project {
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
		homepage: repo.homepage || undefined,
		featured: index === 0 || repo.stargazers_count > 0,
		highlight: index === 0,
		fork: repo.fork,
	};
}

/**
 * Real commit count on the repo's default branch. GitHub reports the total in
 * the `Link: rel="last"` header of a one-item page; when the REST API is rate
 * limited (no token is configured in production) fall back to the count in the
 * public repo page HTML. Returns null when neither source answers.
 */
const fallbackProjects: Project[] = [
	{
		id: 1305752375,
		title: "AutoOS",
		description:
			"AutoOS is a Native AOT WinUI 3 application that automates migrating to a new Windows installation on a separate partition. With minimal user effort, it seamlessly configures a cleaner and faster system optimized for gaming performance and productivity while preserving all system compatibility.",
		tags: ["C#", ".NET 10", "WinUI 3", "Windows"],
		status: "in-progress",
		category: "openSource",
		year: "2026",
		stars: 0,
		forks: 0,
		url: AUTOOS_URL,
		featured: true,
		highlight: true,
		fork: true,
	},
	{
		id: 100,
		title: "DotDoctor",
		description:
			"🩺 The ultimate config doctor & dependency checker for Hyprland and modular dotfiles.",
		tags: ["Go", "CLI", "Linux"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("DotDoctor"),
		fork: false,
		featured: true,
		highlight: false,
	},
	{
		id: 101,
		title: "aim4-mod",
		description:
			"A modified version of the Autonomous Intersection Management (AIM4) micro-simulator for autonomous vehicle traffic control.",
		tags: ["Java", "HTML", "Simulation"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("aim4-mod"),
		fork: false,
		featured: true,
	},
	{
		id: 102,
		title: "AEGIS-1-Terminal-Twine-game",
		description:
			"An atmospheric, text-based psychological cosmic horror game built with Twine and SugarCube. Manage your O2 supply and Sanity while unravelling the terrifying mystery of Case File 24 aboard the shifting AEGIS-1 station. 🚀🧠🌌",
		tags: ["Twine", "HTML", "CSS", "Game"],
		status: "shipped",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("AEGIS-1-Terminal-Twine-game"),
		fork: false,
		featured: false,
	},
	{
		id: 103,
		title: "linux-vs-windows-latency",
		description:
			"A hands-on C benchmark comparing input latency and scheduling behavior between Linux and Windows on identical hardware.",
		tags: ["C", "Linux", "Benchmark"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("linux-vs-windows-latency"),
		fork: false,
		featured: false,
	},
	{
		id: 104,
		title: "sample-boot-3tier",
		description:
			"Day 4 starting skeleton for Backend Programming (MFU): the library app split into three tiers, ready for the DTO + MapStruct session.",
		tags: ["Java", "Spring Boot", "MapStruct", "Academic"],
		status: "in-progress",
		category: "academic",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("sample-boot-3tier"),
		fork: false,
		featured: false,
	},
	{
		id: 105,
		title: "sample-boot-microservice",
		description:
			"Backend Programming (MFU) microservice session: the library app split into two programs that talk over HTTP.",
		tags: ["Java", "Spring Boot", "Spring Cloud", "Microservices"],
		status: "in-progress",
		category: "academic",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("sample-boot-microservice"),
		fork: false,
		featured: false,
	},
	{
		id: 106,
		title: "sample-boot-pubsub",
		description:
			"Backend Programming (MFU) event-driven session: the borrow service announces changes and other services react via pub/sub.",
		tags: ["Java", "Spring Boot", "Event-Driven"],
		status: "in-progress",
		category: "academic",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("sample-boot-pubsub"),
		fork: false,
		featured: false,
	},
	{
		id: 107,
		title: "asg-backend-682110174",
		description:
			"Assignment: Spring Data JPA domain model with relationships, H2 database, RESTful API controller, and unit tests.",
		tags: ["Java", "Spring Boot", "JPA"],
		status: "in-progress",
		category: "academic",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("asg-backend-682110174"),
		fork: false,
		featured: false,
	},
	{
		id: 108,
		title: "ClassMate-AI",
		description:
			"AI study assistant with a Supabase-backed workspace: Thai LLM answers grounded in your own course material via Gemini embeddings, deployed on Vercel.",
		tags: ["TypeScript", "Next.js", "Supabase", "RAG"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 0,
		url: githubRepoUrl("ClassMate-AI"),
		fork: false,
		featured: false,
	},
	{
		id: 109,
		title: "group-deploy-project",
		description:
			"Online shop split into five microservices behind a single nginx gateway, with a Next.js frontend and GitHub Actions CI/CD pushing images to Docker Hub.",
		tags: ["TypeScript", "Docker", "Nginx", "CI/CD"],
		status: "in-progress",
		category: "personal",
		year: "2026",
		stars: 0,
		forks: 1,
		url: githubRepoUrl("group-deploy-project"),
		fork: false,
		featured: false,
	},
];

;

;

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

		// Sort by pushed date descending (copy first — sort() mutates in place)
		const sortedRepos = [...repos].sort((a, b) => {
			const dateA = new Date(a.pushed_at).getTime();
			const dateB = new Date(b.pushed_at).getTime();
			return dateB - dateA;
		});

		const result = sortedRepos.map((repo: GitHubRepo, index: number) =>
			mapRepoToProject(repo, index),
		);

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
							level?: string;
						}>;
					}>;
				};
			};
		};
	};
}

function mapGitHubLevel(level: string): 0 | 1 | 2 | 3 | 4 {
	switch (level) {
		case "FIRST_QUARTER":
			return 1;
		case "HALF":
			return 2;
		case "THREE_QUARTERS":
			return 3;
		case "FOURTH_QUARTER":
			return 4;
		default:
			return 0;
	}
}

function countToLevel(count: number): 0 | 1 | 2 | 3 | 4 {
	if (count <= 0) return 0;
	if (count <= 2) return 1;
	if (count <= 4) return 2;
	if (count <= 7) return 3;
	return 4;
}

/** Deterministic PRNG so the offline fallback heatmap is stable per day. */
function mulberry32(seed: number): () => number {
	return () => {
		let next = seed |= 0;
		next = (next + 0x6d2b79f5) | 0;
		let t = Math.imul(next ^ (next >>> 15), 1 | next);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function hashString(input: string): number {
	let hash = 0;
	for (let i = 0; i < input.length; i++) {
		hash = (hash * 31 + input.charCodeAt(i)) | 0;
	}
	return hash;
}

/**
 * Deterministic offline contribution calendar for the last 52 weeks.
 * Weekdays get denser activity than weekends; the value is seeded by the
 * ISO date so the same calendar renders on every visit.
 */
function generateFallbackContributions(): Contributions {
	const weeks: ContributionWeek[] = [];
	const today = new Date();
	today.setHours(12, 0, 0, 0);

	const toIso = (date: Date) =>
		`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

	// Align to the last 52 weeks starting on a Sunday.
	const end = today.getDay(); // 0 = Sunday
	const startOffset = 52 * 7 - 1 - end;
	const start = new Date(today);
	start.setDate(today.getDate() - startOffset);

	let total = 0;
	for (let weekIndex = 0; weekIndex < 52; weekIndex++) {
		const days: ContributionDay[] = [];
		for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
			const date = new Date(start);
			date.setDate(start.getDate() + weekIndex * 7 + dayIndex);
			const iso = toIso(date);
			const random = mulberry32(hashString(`${GITHUB_USERNAME}:${iso}`))();

			const weekday = date.getDay();
			const isWeekend = weekday === 0 || weekday === 6;
			// Weekend dips, weekday peaks; scale by closeness to today.
			const recency = (52 * 7 - (weekIndex * 7 + dayIndex)) / (52 * 7);
			const base = isWeekend ? 0.25 : 0.75;
			const count =
				date > today
					? 0
					: Math.floor(random * random * 6 * base * (0.6 + recency * 0.8));
			total += count;
			days.push({ date: iso, count, level: countToLevel(count) });
		}
		weeks.push({ days });
	}

	return { weeks, total };
}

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

	// Without a token the REST API cannot expose contribution calendars, so
	// fall back to the deterministic generator.
	if (!token) {
		return generateFallbackContributions();
	}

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
            level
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
			return generateFallbackContributions();
		}

		const json = (await response.json()) as GraphQLCalendarResponse;
		const calendar =
			json?.data?.user?.contributionsCollection?.contributionCalendar;

		if (!calendar?.weeks?.length) {
			return generateFallbackContributions();
		}

		const weeks: ContributionWeek[] = calendar.weeks.map((week) => ({
			days: (week.contributionDays ?? []).map((day) => ({
				date: day.date ?? "",
				count: day.contributionCount ?? 0,
				level: mapGitHubLevel(day.level ?? "NONE"),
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
		return generateFallbackContributions();
	}
}
