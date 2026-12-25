import type { SupportedLanguageCode } from "./languages";

/** Browser tab title and search description of each page. */
type PageText = Record<SupportedLanguageCode, { title: string; description: string }>;

export const SITE_META: PageText = {
	en: {
		title: "Thanatphong Tarin – AI systems and web apps",
		description:
			"Portfolio of Thanatphong Tarin (WinTuner), Co-Founder & CTO of Muanjai. AI systems in Thai, full-stack web apps and open-source work.",
	},
	th: {
		title: "ธณัฐพงค์ ทะรินทร์ – พัฒนาระบบ AI และเว็บแอปพลิเคชัน",
		description:
			"ผลงานของธณัฐพงค์ ทะรินทร์ (WinTuner) ผู้ร่วมก่อตั้งและ CTO ของ Muanjai ระบบ AI ภาษาไทย เว็บแอปพลิเคชัน และงานโอเพนซอร์ส",
	},
	ja: {
		title: "Thanatphong Tarin – AI システムと Web アプリの開発",
		description:
			"Muanjai 共同創業者兼 CTO、Thanatphong Tarin（WinTuner）のポートフォリオ。タイ語の AI システム、Web アプリ、オープンソース活動を紹介します。",
	},
	zh: {
		title: "Thanatphong Tarin – AI 系统与 Web 应用开发",
		description:
			"Muanjai 联合创始人兼 CTO Thanatphong Tarin（WinTuner）的作品集：泰语 AI 系统、全栈 Web 应用与开源贡献。",
	},
};

export const RESUME_META: PageText = {
	en: {
		title: "Resume",
		description: "Work experience, education, projects and awards of Thanatphong Tarin, Co-Founder & CTO of Muanjai.",
	},
	th: {
		title: "เรซูเม่",
		description: "ประสบการณ์ทำงาน การศึกษา ผลงาน และรางวัลของธณัฐพงค์ ทะรินทร์ ผู้ร่วมก่อตั้งและ CTO ของ Muanjai",
	},
	ja: {
		title: "履歴書",
		description: "Muanjai 共同創業者兼 CTO、Thanatphong Tarin の職務経験、学歴、プロジェクト、受賞歴。",
	},
	zh: {
		title: "简历",
		description: "Muanjai 联合创始人兼 CTO Thanatphong Tarin 的工作经历、教育背景、项目与奖项。",
	},
};

export const PROJECTS_META: PageText = {
	en: {
		title: "Projects",
		description: "Personal projects, coursework and open-source contributions by Thanatphong Tarin, updated from GitHub.",
	},
	th: {
		title: "โปรเจกต์",
		description: "ผลงานส่วนตัว งานในมหาวิทยาลัย และโปรเจกต์โอเพนซอร์สของธณัฐพงค์ ทะรินทร์ อัปเดตจาก GitHub",
	},
	ja: {
		title: "プロジェクト",
		description: "Thanatphong Tarin の個人開発、大学の課題、オープンソースへの貢献。GitHub から更新されます。",
	},
	zh: {
		title: "项目",
		description: "Thanatphong Tarin 的个人项目、大学作业与开源贡献，数据来自 GitHub。",
	},
};

export const BLOG_META: PageText = {
	en: { title: "Blog", description: "Articles and notes on code, AI and building software, by Thanatphong Tarin." },
	th: { title: "บล็อก", description: "บทความและบันทึกเกี่ยวกับโค้ด AI และการพัฒนาซอฟต์แวร์ โดยธณัฐพงค์ ทะรินทร์" },
	ja: { title: "ブログ", description: "コード、AI、ソフトウェア開発について Thanatphong Tarin が書いた記事とメモ。" },
	zh: { title: "博客", description: "Thanatphong Tarin 关于代码、AI 与软件开发的文章和笔记。" },
};

export const MUANJAI_META: PageText = {
	en: {
		title: "Muanjai case study",
		description:
			"How Muanjai was built: an AI assistant for licenses and document expiry dates, with Thai document Q&A, PromptPay verification and a dependable LINE webhook.",
	},
	th: {
		title: "กรณีศึกษา Muanjai",
		description:
			"เบื้องหลังการพัฒนา Muanjai ผู้ช่วย AI สำหรับติดตามใบอนุญาตและวันหมดอายุเอกสาร พร้อมระบบถาม-ตอบเอกสารภาษาไทย ตรวจสอบ PromptPay และ LINE webhook",
	},
	ja: {
		title: "Muanjai ケーススタディ",
		description:
			"許認可と書類の期限を管理する AI アシスタント Muanjai の開発事例。タイ語の文書 Q&A、PromptPay の支払い確認、LINE Webhook について。",
	},
	zh: {
		title: "Muanjai 案例研究",
		description: "管理许可证与文件到期日的 AI 助手 Muanjai 的开发过程：泰语文档问答、PromptPay 付款核验与 LINE Webhook。",
	},
};
