/**
 * The owner's merged pull requests per upstream project, counted on GitHub on
 * 25 December 2026. The site links each number to the live list, so an old
 * number is only ever too low. Keys match CONTRIBUTOR_UPSTREAMS in lib/github.ts.
 */
export const MERGED_PRS: Record<string, number> = {
	SynToolkit: 61,
	SynergyOS: 34,
	AutoOS: 8,
};
