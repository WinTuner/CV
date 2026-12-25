"use client";

import { useLanguage } from "./language-provider";

const SKILLS = [
	{
		category: { en: "Frontend", th: "Frontend", ja: "フロントエンド", zh: "前端" },
		items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Vite"],
	},
	{
		category: { en: "Backend & AI", th: "Backend และ AI", ja: "バックエンド・AI", zh: "后端与 AI" },
		items: [
			"Node.js",
			"Express",
			"Python · FastAPI",
			"Java · Spring Boot",
			"C# · .NET 10",
			"PostgreSQL · pgvector",
			"Supabase",
			"RAG · Pathumma LLM",
			"LINE Messaging API",
			"PromptPay",
		],
	},
	{
		category: { en: "Infrastructure", th: "โครงสร้างพื้นฐาน", ja: "インフラ", zh: "基础设施" },
		items: ["Docker", "CI/CD", "Vercel · Railway · Fly.io", "Nginx", "ThaiSC", "WireGuard VPN"],
	},
	{
		category: { en: "Tools", th: "เครื่องมือ", ja: "ツール", zh: "工具" },
		items: ["Git · GitHub Actions", "Postman", "Excel · Google Sheets", "Canva", "Agile · UX/UI"],
	},
] as const;

const COPY = {
	en: { title: "Skills", desc: "The languages, frameworks and tools I work with." },
	th: { title: "ทักษะ", desc: "ภาษา เฟรมเวิร์ก และเครื่องมือที่ใช้ทำงาน" },
	ja: { title: "スキル", desc: "業務で使用している言語、フレームワーク、ツールです。" },
	zh: { title: "技能", desc: "我使用的语言、框架和工具。" },
} as const;

export function SkillsMatrix() {
	const { language } = useLanguage();
	const t = COPY[language];

	return (
		<section
			id="skills"
			className="border-t border-border px-4 sm:px-6 py-20 sm:py-24 content-visibility-auto"
		>
			<div className="mx-auto max-w-7xl">
				<div className="mb-10 space-y-3">
					<h2 className="font-serif text-3xl sm:text-4xl">{t.title}</h2>
					<p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">{t.desc}</p>
				</div>

				<div className="divide-y divide-border border-y border-border">
					{SKILLS.map((skill) => (
						<div key={skill.category.en} className="grid gap-2 py-6 sm:grid-cols-[200px_1fr] sm:gap-10">
							<h3 className="text-[15px] font-semibold leading-relaxed text-foreground">
								{skill.category[language]}
							</h3>
							<ul className="flex flex-wrap gap-y-1.5">
								{skill.items.map((item) => (
									<li
										key={item}
										className="text-[15px] leading-relaxed text-muted-foreground after:mx-2 after:text-faint after:content-['/'] last:after:hidden"
									>
										{item}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
