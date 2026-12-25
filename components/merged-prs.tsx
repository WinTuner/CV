"use client";

import { MERGED_PRS } from "@/constants/merged-prs";
import { CONTRIBUTOR_UPSTREAMS } from "@/lib/github";
import { GITHUB_USERNAME } from "@/lib/site";
import { useLanguage } from "./language-provider";

const LABEL = {
	en: (n: number) => `${n} merged pull requests`,
	th: (n: number) => `Pull request ที่ถูกรวมแล้ว ${n} รายการ`,
	ja: (n: number) => `マージ済みプルリクエスト ${n} 件`,
	zh: (n: number) => `${n} 个已合并的 Pull Request`,
} as const;

/** Links to the owner's merged pull requests in an upstream project, or renders nothing. */
export function MergedPrs({ name }: { name: string }) {
	const { language } = useLanguage();
	const count = MERGED_PRS[name];
	const upstream = CONTRIBUTOR_UPSTREAMS[name];
	if (!count || !upstream) return null;
	return (
		<>
			{" · "}
			<a
				href={`https://github.com/${upstream.owner}/${upstream.repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${GITHUB_USERNAME}`}
				target="_blank"
				rel="noopener noreferrer"
				className="underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-primary"
			>
				{LABEL[language](count)}
			</a>
		</>
	);
}
