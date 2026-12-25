import Link from "next/link";
import { localePath } from "@/constants/languages";
import { getRequestLocale } from "@/lib/seo";

export default async function NotFound() {
	const { language } = await getRequestLocale();
	const t = {
		en: {
			title: "Page not found",
			desc: "This page does not exist or has been moved.",
			home: "Go to home page",
			blog: "Read the blog",
			projects: "View projects",
		},
		th: {
			title: "ไม่พบหน้านี้",
			desc: "หน้านี้อาจถูกย้ายหรือไม่มีอยู่แล้ว",
			home: "กลับหน้าแรก",
			blog: "อ่านบล็อก",
			projects: "ดูโปรเจกต์",
		},
		ja: {
			title: "ページが見つかりません",
			desc: "お探しのページは移動されたか、存在しません。",
			home: "ホームに戻る",
			blog: "ブログを読む",
			projects: "プロジェクトを見る",
		},
		zh: {
			title: "找不到该页面",
			desc: "该页面不存在或已被移动。",
			home: "返回首页",
			blog: "阅读博客",
			projects: "查看项目",
		},
	}[language];

	return (
		<div className="min-h-screen flex items-center justify-center px-4">
			<div className="max-w-2xl text-center">
				<div className="mb-8">
					<h1 className="font-serif text-8xl mb-6">404</h1>
					<h2 className="font-serif text-3xl mb-4">{t.title}</h2>
					<p className="text-muted-foreground text-lg mb-2">{t.desc}</p>
				</div>

				<div className="flex flex-col sm:flex-row gap-4 justify-center">
					<Link
						href={localePath("/", language)}
						className="btn-hud"
					>
						{t.home}
					</Link>
					<Link
						href={localePath("/blog", language)}
						className="btn-hud-outline"
					>
						{t.blog}
					</Link>
					<Link
						href={localePath("/projects", language)}
						className="btn-hud-outline"
					>
						{t.projects}
					</Link>
				</div>

			</div>
		</div>
	);
}
