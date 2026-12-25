import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGithubContributions, getGithubRepos, isOwnWork } from "@/lib/github";

type Caches = { githubContributionsCache?: unknown; githubReposCache?: unknown };

const json = (body: unknown) =>
	Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));

beforeEach(() => {
	delete (globalThis as Caches).githubContributionsCache;
	delete (globalThis as Caches).githubReposCache;
	vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("getGithubContributions", () => {
	it("returns an empty calendar without a token instead of made-up numbers", async () => {
		vi.stubEnv("GITHUB_TOKEN", "");
		const fetchMock = vi.fn();
		vi.stubGlobal("fetch", fetchMock);

		expect(await getGithubContributions()).toEqual({ weeks: [], total: 0 });
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("returns an empty calendar when GitHub rejects the query", async () => {
		vi.stubEnv("GITHUB_TOKEN", "test");
		vi.stubGlobal("fetch", vi.fn(() => json({ errors: [{ message: "nope" }] })));

		expect(await getGithubContributions()).toEqual({ weeks: [], total: 0 });
	});

	it("maps GitHub's contributionLevel to the five shades", async () => {
		vi.stubEnv("GITHUB_TOKEN", "test");
		const levels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
		const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
			json({
				data: {
					user: {
						contributionsCollection: {
							contributionCalendar: {
								totalContributions: 10,
								weeks: [
									{
										contributionDays: levels.map((contributionLevel, i) => ({
											date: `2026-12-2${i}`,
											contributionCount: i,
											contributionLevel,
										})),
									},
								],
							},
						},
					},
				},
			}),
		);
		vi.stubGlobal("fetch", fetchMock);

		const result = await getGithubContributions();
		expect(result.total).toBe(10);
		expect(result.weeks[0].days.map((day) => day.level)).toEqual([0, 1, 2, 3, 4]);
		// GitHub has no `level` field; asking for it fails the whole query.
		expect(String(fetchMock.mock.calls[0][1].body)).toContain("contributionLevel");
	});
});

describe("own work", () => {
	it("keeps own repositories and forks with own commits, and drops plain forks", () => {
		expect(isOwnWork({ name: "ClassMate-AI", fork: false })).toBe(true);
		expect(isOwnWork({ name: "SynToolkit", fork: true })).toBe(true);
		expect(isOwnWork({ name: "winutil", fork: true })).toBe(false);
	});

	it("leaves plain forks out of the project list", async () => {
		const repo = (name: string, fork: boolean) => ({
			id: name.length,
			name,
			fork,
			description: null,
			language: "C#",
			topics: [],
			created_at: "2026-01-01T00:00:00Z",
			pushed_at: "2026-12-01T00:00:00Z",
			archived: false,
			stargazers_count: 0,
			forks_count: 0,
			homepage: null,
			html_url: `https://github.com/WinTuner/${name}`,
		});
		vi.stubGlobal(
			"fetch",
			vi.fn(() => json([repo("winutil", true), repo("AutoOS", true), repo("DotDoctor", false)])),
		);

		expect((await getGithubRepos()).map((project) => project.title)).toEqual(["AutoOS", "DotDoctor"]);
	});
});

describe("project website", () => {
	it("adds a missing protocol and hides websites of archived projects", async () => {
		const repo = (name: string, homepage: string | null, archived = false) => ({
			id: 1,
			name,
			homepage,
			archived,
			fork: false,
			description: null,
			language: null,
			topics: [],
			created_at: "2026-01-01T00:00:00Z",
			pushed_at: "2026-12-01T00:00:00Z",
			stargazers_count: 0,
			forks_count: 0,
			html_url: `https://github.com/WinTuner/${name}`,
		});
		vi.stubGlobal(
			"fetch",
			vi.fn(() =>
				json([repo("a", "app.vercel.app"), repo("b", "https://b.dev"), repo("c", "c.dev", true), repo("d", " ")]),
			),
		);
		expect((await getGithubRepos()).map((project) => project.homepage)).toEqual([
			"https://app.vercel.app",
			"https://b.dev",
			undefined,
			undefined,
		]);
	});
});
