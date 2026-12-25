import type { SupportedLanguageCode } from "@/constants/languages";

const LOCALES: Record<SupportedLanguageCode, string> = {
	en: "en-US",
	th: "th-TH-u-ca-gregory",
	ja: "ja-JP",
	zh: "zh-CN",
};

/** "Aug 12, 2026" or "2026-08-12" in the reader's language. Other text is returned as is. */
export function formatPostDate(value: string, language: SupportedLanguageCode): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleDateString(LOCALES[language], {
		year: "numeric",
		month: "short",
		day: "numeric",
		// A bare ISO date means midnight UTC; anything else is parsed as local time.
		timeZone: /^\d{4}-\d{2}-\d{2}/.test(value) ? "UTC" : undefined,
	});
}

/** "8 min read" in the reader's language. */
export function formatReadTime(value: string, language: SupportedLanguageCode): string {
	const minutes = Number.parseInt(value, 10);
	if (Number.isNaN(minutes)) return value;
	return {
		en: `${minutes} min read`,
		th: `อ่าน ${minutes} นาที`,
		ja: `${minutes} 分で読めます`,
		zh: `阅读约 ${minutes} 分钟`,
	}[language];
}
