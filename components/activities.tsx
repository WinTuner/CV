"use client";

import Image from "next/image";
import Link from "next/link";
import { awards, leadership } from "@/constants/cv-data";
import { localePath } from "@/constants/languages";
import { useLanguage } from "./language-provider";

const COPY = {
	en: "Awards & activities",
	th: "รางวัลและกิจกรรม",
	ja: "受賞・課外活動",
	zh: "奖项与活动",
} as const;

/** Two photos from the resume, each linking to its section there. */
export function Activities() {
	const { language } = useLanguage();
	const award = awards[language].competitions[0];
	const trip = leadership[language][0];
	const items = [
		{ title: award.name, detail: `${award.rank} · ${award.theme}`, image: award.image, href: "/introduction#awards" },
		{ title: trip.title, detail: trip.period, image: trip.image, href: "/introduction#leadership" },
	];

	return (
		<section className="border-t border-border px-4 sm:px-6 py-20 sm:py-24 content-visibility-auto">
			<div className="mx-auto max-w-7xl">
				<h2 className="mb-10 font-serif text-3xl sm:text-4xl">{COPY[language]}</h2>
				<div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
					{items.map((item) => (
						<Link key={item.href} href={localePath(item.href, language)} className="group block">
							<div className="relative mb-5 aspect-[3/2] overflow-hidden border border-border bg-card">
								<Image
									src={item.image}
									alt=""
									fill
									sizes="(max-width: 768px) 100vw, 620px"
									className="object-cover"
								/>
							</div>
							<h3 className="text-xl font-semibold leading-snug decoration-1 underline-offset-4 group-hover:underline">
								{item.title}
							</h3>
							<p className="mt-1 text-[15px] text-muted-foreground">{item.detail}</p>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
