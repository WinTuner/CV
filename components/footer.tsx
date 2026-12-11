"use client";

import { Mail, ArrowRight, Gamepad2 } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./social-icons";
import { useLanguage } from "./language-provider";
import { useInView } from "@/lib/use-in-view";
import { cn } from "@/lib/utils";
import { CONTACT_EMAIL, CONTACT_MAILTO, GITHUB_USERNAME, SOCIAL_LINKS } from "@/lib/site";

const socialLinks = [
	{
		label: "GitHub",
		href: SOCIAL_LINKS.github,
		handle: `@${GITHUB_USERNAME}`,
		icon: GithubIcon,
	},
	{
		label: "LinkedIn",
		href: SOCIAL_LINKS.linkedin,
		handle: "/in/thanatphong-tarin",
		icon: LinkedinIcon,
	},
	{
		label: "Gearz",
		href: SOCIAL_LINKS.gearz,
		handle: "gearz.gg/Natto",
		icon: Gamepad2,
	},
	{
		label: "Email",
		href: CONTACT_MAILTO,
		handle: CONTACT_EMAIL,
		icon: Mail,
	},
];

export function Footer() {
	const { language } = useLanguage();
	const { ref: sectionRef, isInView } = useInView<HTMLDivElement>({
		threshold: 0.15,
	});
	const translations = {
		en: {
			connect: "Contact",
			togetherA: "Let's build something",
			togetherB: "together",
			desc: "Always interested in collaborations, interesting problems, and conversations about code, design, and everything in between.",
			sendSignal: "say hello",
			findElsewhere: "Find me elsewhere",
			forged: "Designed and built by",
			code: "Thanatphong Tarin",
			rights: "All rights reserved",
			template: "Based on the EinCode template by",
			templateAuthor: "Ehsan Ghaffar",
		},
		th: {
			connect: "ติดต่อ",
			togetherA: "มาสร้างอะไร",
			togetherB: "ด้วยกัน",
			desc: "สนใจงานร่วมมือ โจทย์ที่น่าสนใจ และบทสนทนาเกี่ยวกับโค้ด ดีไซน์ และทุกอย่างที่อยู่ระหว่างกลางเสมอ",
			sendSignal: "ทักทายกัน",
			findElsewhere: "ตามหาผมได้ที่อื่น",
			forged: "สร้างด้วย",
			code: "Thanatphong Tarin",
			rights: "สงวนลิขสิทธิ์",
			template: "สร้างจากเทมเพลต EinCode โดย",
			templateAuthor: "Ehsan Ghaffar",
		},
		ja: {
			connect: "お問い合わせ",
			togetherA: "一緒に何かを",
			togetherB: "作りましょう",
			desc: "コラボレーション、面白い課題、そしてコードやデザインにまつわる対話に常に関心があります。",
			sendSignal: "連絡する",
			findElsewhere: "他で見つける",
			forged: "制作：",
			code: "Thanatphong Tarin",
			rights: "無断転載を禁じます",
			template: "EinCode テンプレートを基に制作：",
			templateAuthor: "Ehsan Ghaffar",
		},
		zh: {
			connect: "联系",
			togetherA: "一起创造",
			togetherB: "些什么",
			desc: "始终期待合作、有趣的难题，以及关于代码、设计等一切话题的交流。",
			sendSignal: "打个招呼",
			findElsewhere: "在别处找到我",
			forged: "构建于",
			code: "Thanatphong Tarin",
			rights: "版权所有",
			template: "基于 EinCode 模板",
			templateAuthor: "Ehsan Ghaffar",
		},
	};
	const t = (translations as Record<string, typeof translations.en>)[language] ?? translations.en;

	return (
		<footer
			id="connect"
			className="border-t border-border px-4 sm:px-6 py-20 sm:py-28 content-visibility-auto"
		>
			<div ref={sectionRef} className="mx-auto max-w-7xl">
				<div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
					{/* Left column */}
					<div className={cn("space-y-6 sm:space-y-7")}>
						<div className="space-y-4">
							<p className="section-kicker">
								{t.connect}
							</p>
							<h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-balance">
								{t.togetherA}
								{language === "th" ? "" : " "}
								<span className="serif-accent">{t.togetherB}</span>
							</h2>
						</div>
						<p className="max-w-md text-base sm:text-lg text-muted-foreground leading-relaxed">
							{t.desc}
						</p>

						<a
							href={CONTACT_MAILTO}
							className="btn-hud-outline group w-full gap-2.5 sm:w-auto"
						>
							{t.sendSignal}
							<ArrowRight className="arrow-spring h-3.5 w-3.5" />
						</a>
					</div>

					{/* Right column — links */}
					<div className={cn("space-y-5 lg:text-right", isInView && "animate-fade-in-up stagger-2")}>
						<p className="section-kicker">
							{t.findElsewhere}
						</p>
						<div className="space-y-1">
							{socialLinks.map((link) => (
								<a
									key={link.label}
									href={link.href}
									target={link.label !== "Email" ? "_blank" : undefined}
									rel={
										link.label !== "Email" ? "noopener noreferrer" : undefined
									}
									className="group flex items-center justify-between gap-4 border-b border-border py-3 transition-colors duration-200 lg:flex-row-reverse hover:border-line-strong"
								>
									<span className="flex items-center gap-3 lg:flex-row-reverse">
										<link.icon className="h-4 w-4 text-faint transition-colors group-hover:text-foreground" />
										<span className="text-sm font-medium transition-colors group-hover:text-foreground">
											{link.label}
										</span>
									</span>
									<span className="font-mono text-[11.5px] text-faint truncate">
										{link.handle}
									</span>
								</a>
							))}
						</div>
					</div>
				</div>

				<div className={cn("mt-16 sm:mt-20 space-y-4 border-t border-border pt-8", isInView && "animate-fade-in stagger-4")}>
					<div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
						<p className="font-mono text-[11.5px] text-faint">
							{t.forged} {t.code}
						</p>
						<p className="font-mono text-[11.5px] text-faint">
							© {new Date().getFullYear()} {GITHUB_USERNAME} — {t.rights}
						</p>
					</div>
					<p className="text-center font-mono text-[11px] text-faint">
						{t.template}{" "}
						<a
							href="https://eindev.ir"
							target="_blank"
							rel="noopener noreferrer"
							className="underline underline-offset-4 transition-colors hover:text-foreground"
						>
							{t.templateAuthor}
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}