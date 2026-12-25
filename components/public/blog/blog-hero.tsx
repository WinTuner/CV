"use client";

import { useLanguage } from "@/components/language-provider";

export function BlogHero() {
  const { language } = useLanguage();
  const t = {
    en: { title: "Blog", desc: "Notes and guides on code, AI and building software." },
    th: { title: "บล็อก", desc: "บทความและบันทึกเกี่ยวกับโค้ด AI และการพัฒนาซอฟต์แวร์" },
    ja: { title: "ブログ", desc: "コード、AI、ソフトウェア開発についての記事とメモ。" },
    zh: { title: "博客", desc: "关于代码、AI 与软件开发的文章和笔记。" },
  }[language];

  return (
    <section className="px-4 sm:px-6 pt-32 pb-10 sm:pt-40 sm:pb-12">
      <div className="mx-auto max-w-7xl">
        <div className="space-y-3">
          <h1 className="font-serif text-4xl sm:text-5xl">{t.title}</h1>
          <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t.desc}
          </p>
        </div>
      </div>
    </section>
  );
}
