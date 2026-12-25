"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isSupportedLanguage, DEFAULT_LANGUAGE } from "@/constants/languages";
import type { SupportedLanguageCode } from "@/constants/languages";

export default function Error({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	// Root error boundary renders outside LanguageProvider — read the
	// cookie directly to pick the language. Lazy initializer keeps the
	// client-only cookie read out of an effect.
	const [language] = useState<SupportedLanguageCode>(() => {
		if (typeof window === "undefined") return DEFAULT_LANGUAGE;
		const cookie = document.cookie
			.split("; ")
			.find((entry) => entry.startsWith("site-language="))
			?.split("=")[1];
		return isSupportedLanguage(cookie) ? (cookie as SupportedLanguageCode) : DEFAULT_LANGUAGE;
	});

	const _t = {
		en: {
			title: "Something went wrong",
			desc: "The site could not load. Please try again.",
			retry: "Try again",
			home: "Go home",
		},
		th: {
			title: "เกิดข้อผิดพลาด",
			desc: "เว็บไซต์โหลดไม่สำเร็จ กรุณาลองใหม่",
			retry: "ลองอีกครั้ง",
			home: "กลับหน้าหลัก",
		},
		ja: {
			title: "エラーが発生しました",
			desc: "サイトを読み込めませんでした。もう一度お試しください。",
			retry: "再試行",
			home: "ホームへ",
		},
		zh: {
			title: "出错了",
			desc: "网站加载失败，请重试。",
			retry: "重试",
			home: "返回首页",
		},
	} as const;
	const t = (_t as unknown as Record<string, typeof _t.en>)[language] ?? _t.en;

	useEffect(() => {
		// Log the error to an error reporting service
		console.error("Root error:", error);
	}, [error]);

	return (
		<html lang={language}>
			<body>
				<div className="min-h-screen flex items-center justify-center px-4">
					<div className="max-w-2xl text-center">
						<div className="mb-8">
							<div className="mx-auto h-24 w-24 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
								<svg
									className="h-12 w-12 text-destructive"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
									/>
								</svg>
							</div>
							<h2 className="text-3xl font-bold mb-4">{t.title}</h2>
							<p className="text-muted-foreground text-lg mb-2">{t.desc}</p>
							{error.message && (
								<p className="text-sm text-muted-foreground font-mono bg-muted px-4 py-2 rounded mt-4">
									{error.message}
								</p>
							)}
						</div>

						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<button
								onClick={reset}
								className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
							>
								{t.retry}
							</button>
							<Link
								href="/"
								className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
							>
								{t.home}
							</Link>
						</div>
					</div>
				</div>
			</body>
		</html>
	);
}
