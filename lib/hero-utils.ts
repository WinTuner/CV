import type { ActivityItem } from "./github";
import type { SupportedLanguageCode } from "@/constants/languages";
import { CONTACT_EMAIL } from "./site";

export const heroCopy: Record<
	SupportedLanguageCode,
	{ kicker: string; headlineLead: string; headlineAccent: string; intro: string; explore: string; resume: string; location: string; email: string; copyEmail: string; emailCopied: string }
> = {
	en: {
		kicker: "Thanatphong Tarin",
		headlineLead: "I build AI systems",
		headlineAccent: "and web apps",
		intro:
			"Co-Founder & CTO of Muanjai, an AI assistant that helps hotels and homestays keep track of licenses. Second-year Digital Industry Integration student at Chiang Mai University.",
		explore: "View projects",
		resume: "Resume",
		location: "Chiang Mai, Thailand",
		email: CONTACT_EMAIL,
		copyEmail: "Copy email",
		emailCopied: "Email copied",
	},
	th: {
		kicker: "ธณัฐพงค์ ทะรินทร์",
		headlineLead: "พัฒนาระบบ AI",
		headlineAccent: "และเว็บแอปพลิเคชัน",
		intro:
			"ผู้ร่วมก่อตั้งและ CTO ของ Muanjai ผู้ช่วย AI ที่ช่วยโรงแรมและโฮมสเตย์ติดตามใบอนุญาต และนักศึกษาชั้นปีที่ 2 สาขาการบูรณาการอุตสาหกรรมดิจิทัล มหาวิทยาลัยเชียงใหม่",
		explore: "ดูผลงาน",
		resume: "เรซูเม่",
		location: "เชียงใหม่ ประเทศไทย",
		email: CONTACT_EMAIL,
		copyEmail: "คัดลอกอีเมล",
		emailCopied: "คัดลอกอีเมลแล้ว",
	},
	ja: {
		kicker: "Thanatphong Tarin",
		headlineLead: "AI システムと",
		headlineAccent: "Web アプリを開発",
		intro:
			"ホテルや民泊の許認可管理を支援する AI アシスタント「Muanjai」の共同創業者兼 CTO。チェンマイ大学デジタル産業統合専攻 2 年。",
		explore: "プロジェクトを見る",
		resume: "履歴書",
		location: "タイ・チェンマイ",
		email: CONTACT_EMAIL,
		copyEmail: "メールアドレスをコピー",
		emailCopied: "コピーしました",
	},
	zh: {
		kicker: "Thanatphong Tarin",
		headlineLead: "开发 AI 系统",
		headlineAccent: "与 Web 应用",
		intro:
			"Muanjai 联合创始人兼 CTO，该 AI 助手帮助酒店和民宿管理许可证。清迈大学数字产业整合专业二年级学生。",
		explore: "查看项目",
		resume: "简历",
		location: "泰国清迈",
		email: CONTACT_EMAIL,
		copyEmail: "复制邮箱",
		emailCopied: "已复制邮箱",
	},
} as const;

type RelativeInterval = { label: string; secs: number };

const RELATIVE_TIME_INTERVALS: Record<SupportedLanguageCode, RelativeInterval[]> = {
	en: [
		{ label: "year", secs: 31536000 },
		{ label: "month", secs: 2592000 },
		{ label: "day", secs: 86400 },
		{ label: "hour", secs: 3600 },
		{ label: "minute", secs: 60 },
		{ label: "second", secs: 1 },
	],
	th: [
		{ label: "ปี", secs: 31536000 },
		{ label: "เดือน", secs: 2592000 },
		{ label: "วัน", secs: 86400 },
		{ label: "ชั่วโมง", secs: 3600 },
		{ label: "นาที", secs: 60 },
		{ label: "วินาที", secs: 1 },
	],
	ja: [
		{ label: "年", secs: 31536000 },
		{ label: "か月", secs: 2592000 },
		{ label: "日", secs: 86400 },
		{ label: "時間", secs: 3600 },
		{ label: "分", secs: 60 },
		{ label: "秒", secs: 1 },
	],
	zh: [
		{ label: "年", secs: 31536000 },
		{ label: "月", secs: 2592000 },
		{ label: "天", secs: 86400 },
		{ label: "小时", secs: 3600 },
		{ label: "分钟", secs: 60 },
		{ label: "秒", secs: 1 },
	],
};

const JUST_NOW_BY_LANG: Record<SupportedLanguageCode, string> = {
	en: "just now",
	th: "เมื่อสักครู่",
	ja: "たった今",
	zh: "刚刚",
};

function formatCount(count: number, label: string, language: SupportedLanguageCode): string {
	switch (language) {
		case "en":
			return `${count} ${label}${count > 1 ? "s" : ""} ago`;
		case "th":
			return `${count} ${label}ที่แล้ว`;
		case "ja":
		case "zh":
			return `${count}${label}前`;
		default:
			return `${count} ${label} ago`;
	}
}

export function formatRelativeTime(dateString: string, language: SupportedLanguageCode) {
	const date = new Date(dateString);
	const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

	if (isNaN(seconds)) return dateString;

	const currentIntervals = RELATIVE_TIME_INTERVALS[language] ?? RELATIVE_TIME_INTERVALS.en;
	for (const interval of currentIntervals) {
		const count = Math.floor(seconds / interval.secs);
		if (count >= 1) {
			return formatCount(count, interval.label, language);
		}
	}
	return JUST_NOW_BY_LANG[language] ?? JUST_NOW_BY_LANG.en;
}

export function getMessageText(
	msg: ActivityItem["message"] | null | undefined,
	lang: SupportedLanguageCode,
) {
	if (!msg) return "";
	if (typeof msg === "string") return msg;
	return (msg as Record<string, string>)[lang] || (msg as Record<string, string>).en || "";
}
