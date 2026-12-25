"use client";

import Link from "next/link";
import { useLanguage } from "./language-provider";
import { localePath, type SupportedLanguageCode } from "@/constants/languages";

type Highlight = { name: string; role: string; detail: string; href: string };

const HIGHLIGHTS: Record<SupportedLanguageCode, Highlight[]> = {
	en: [
		{ name: "Muanjai", role: "Co-Founder & CTO", detail: "AI assistant for licenses and document expiry dates", href: "/case-study/muanjai" },
		{ name: "American Motors", role: "Programmer Intern", detail: "Service booking system on LINE", href: "/introduction#experience" },
		{ name: "Chiang Mai University", role: "Second-year student, GPA 3.40", detail: "B.Sc. in Digital Industry Integration", href: "/introduction#education" },
		{ name: "HYLIFE Hackathon 2025", role: "3rd place", detail: "Smart agriculture", href: "/introduction#awards" },
	],
	th: [
		{ name: "Muanjai", role: "ผู้ร่วมก่อตั้งและ CTO", detail: "ผู้ช่วย AI สำหรับติดตามใบอนุญาตและวันหมดอายุเอกสาร", href: "/case-study/muanjai" },
		{ name: "American Motors", role: "โปรแกรมเมอร์ฝึกงาน", detail: "ระบบจองคิวศูนย์บริการผ่าน LINE", href: "/introduction#experience" },
		{ name: "มหาวิทยาลัยเชียงใหม่", role: "นักศึกษาชั้นปีที่ 2 เกรดเฉลี่ย 3.40", detail: "วท.บ. การบูรณาการอุตสาหกรรมดิจิทัล", href: "/introduction#education" },
		{ name: "HYLIFE Hackathon 2025", role: "รางวัลอันดับ 3", detail: "เกษตรอัจฉริยะ", href: "/introduction#awards" },
	],
	ja: [
		{ name: "Muanjai", role: "共同創業者 / CTO", detail: "許認可と書類の期限を管理する AI アシスタント", href: "/case-study/muanjai" },
		{ name: "American Motors", role: "プログラマー（インターン）", detail: "LINE を使った整備予約システム", href: "/introduction#experience" },
		{ name: "チェンマイ大学", role: "2 年生、GPA 3.40", detail: "デジタル産業統合 学士課程", href: "/introduction#education" },
		{ name: "HYLIFE Hackathon 2025", role: "第 3 位", detail: "スマート農業", href: "/introduction#awards" },
	],
	zh: [
		{ name: "Muanjai", role: "联合创始人兼 CTO", detail: "管理许可证与文件到期日的 AI 助手", href: "/case-study/muanjai" },
		{ name: "American Motors", role: "程序员（实习）", detail: "基于 LINE 的维修保养预约系统", href: "/introduction#experience" },
		{ name: "清迈大学", role: "二年级学生，GPA 3.40", detail: "数字产业整合 理学学士", href: "/introduction#education" },
		{ name: "HYLIFE Hackathon 2025", role: "第三名", detail: "智慧农业", href: "/introduction#awards" },
	],
};

export function HighlightsStrip() {
	const { language } = useLanguage();

	return (
		<section className="border-t border-border px-4 sm:px-6 py-10 sm:py-14">
			<div className="mx-auto grid max-w-7xl gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
				{HIGHLIGHTS[language].map((item) => (
					<Link key={item.name} href={localePath(item.href, language)} className="group flex flex-col gap-1">
						<span className="text-lg font-semibold leading-snug text-foreground decoration-1 underline-offset-4 group-hover:underline">
							{item.name}
						</span>
						<span className="text-[15px] text-foreground/85">{item.role}</span>
						<span className="text-sm leading-relaxed text-muted-foreground">{item.detail}</span>
					</Link>
				))}
			</div>
		</section>
	);
}
