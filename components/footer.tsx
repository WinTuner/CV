"use client";

import { localePath } from "@/constants/languages";
import { AUTHOR_NAME } from "@/lib/site";
import { useLanguage } from "./language-provider";

const COPY = {
	en: { contact: "Contact", rights: "All rights reserved", template: "Based on the EinCode template by" },
	th: { contact: "ติดต่อ", rights: "สงวนลิขสิทธิ์", template: "พัฒนาต่อจากเทมเพลต EinCode โดย" },
	ja: { contact: "お問い合わせ", rights: "無断転載を禁じます", template: "EinCode テンプレートを基に制作：" },
	zh: { contact: "联系", rights: "版权所有", template: "基于 EinCode 模板，作者：" },
} as const;

const LINK = "underline underline-offset-4 transition-colors hover:text-foreground";

export function Footer() {
	const { language } = useLanguage();
	const t = COPY[language];

	return (
		<footer className="border-t border-border px-4 sm:px-6 py-10">
			<div className="mx-auto max-w-7xl space-y-2 pr-28 text-sm text-faint sm:pr-0">
				<p>
					© {new Date().getFullYear()} {AUTHOR_NAME}. {t.rights}
				</p>
				<p>
					{t.template}{" "}
					<a href="https://eindev.ir" target="_blank" rel="noopener noreferrer" className={LINK}>
						Ehsan Ghaffar
					</a>
				</p>
				<p className="pt-2">
					{/* Not <Link>: see contactHref in header.tsx. */}
					<a href={localePath("/#contact", language)} className={LINK}>
						{t.contact}
					</a>
				</p>
			</div>
		</footer>
	);
}
