"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Search, Filter, X, ChevronDown } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useLiveGithubRepos } from "@/lib/use-live-github-repos"
import { LivePill } from "@/components/live-pill"
import { ProjectRow } from "@/components/project-row"
import type { Project } from "@/lib/github"

const filters = ["all", "in-progress", "shipped", "archived"]

const sortOptions = ["recent", "stars", "forks", "name", "year"] as const
export type SortKey = (typeof sortOptions)[number]

function sortProjects(projects: Project[], sortBy: SortKey): Project[] {
  const sorted = [...projects]
  switch (sortBy) {
    case "stars":
      return sorted.sort((a, b) => b.stars - a.stars)
    case "forks":
      return sorted.sort((a, b) => b.forks - a.forks)
    case "name":
      return sorted.sort((a, b) => a.title.localeCompare(b.title))
    case "year": {
      const yearOf = (p: Project) => {
        const match = /(\d{4})/.exec(p.year)
        return match ? Number(match[1]) : 0
      }
      return sorted.sort((a, b) => yearOf(b) - yearOf(a))
    }
    case "recent":
    default:
      return sorted
  }
}

const t = {
  en: {
    title: "Projects",
    desc: "My own projects, coursework, and the open-source projects I contribute to. Updated from GitHub.",
    search: "Search projects",
    fork: "Fork",
    source: "Source code",
    live: "Website",
    liveBadge: "From GitHub",
    noResults: "No projects match these filters.",
    sortLabel: "Sort by",
    clearFilters: "Clear filters",
    tags: "Filter by technology",
    count: (n: number) => `${n} project${n === 1 ? "" : "s"}`,
    filters: { all: "All", "in-progress": "Recently updated", shipped: "Earlier", archived: "Archived" },
    sort: { recent: "Recent", stars: "Stars", forks: "Forks", name: "Name", year: "Year" },
  },
  th: {
    title: "โปรเจกต์",
    desc: "ผลงานส่วนตัว งานในมหาวิทยาลัย และโปรเจกต์โอเพนซอร์สที่ร่วมพัฒนา อัปเดตจาก GitHub",
    search: "ค้นหาโปรเจกต์",
    fork: "Fork",
    source: "ซอร์สโค้ด",
    live: "เว็บไซต์",
    liveBadge: "ข้อมูลจาก GitHub",
    noResults: "ไม่พบโปรเจกต์ที่ตรงกับตัวกรอง",
    sortLabel: "เรียงตาม",
    clearFilters: "ล้างตัวกรอง",
    tags: "กรองตามเทคโนโลยี",
    count: (n: number) => `${n} โปรเจกต์`,
    filters: { all: "ทั้งหมด", "in-progress": "อัปเดตเร็ว ๆ นี้", shipped: "ก่อนหน้านี้", archived: "เก็บถาวร" },
    sort: { recent: "ล่าสุด", stars: "ดาว", forks: "Fork", name: "ชื่อ", year: "ปี" },
  },
  ja: {
    title: "プロジェクト",
    desc: "個人開発、大学の課題、開発に参加しているオープンソースプロジェクトです。GitHub から更新されます。",
    search: "プロジェクトを検索",
    fork: "フォーク",
    source: "ソースコード",
    live: "サイト",
    liveBadge: "GitHub のデータ",
    noResults: "条件に合うプロジェクトはありません。",
    sortLabel: "並べ替え",
    clearFilters: "条件をクリア",
    tags: "技術で絞り込む",
    count: (n: number) => `${n} 件`,
    filters: { all: "すべて", "in-progress": "最近の更新", shipped: "以前のもの", archived: "アーカイブ" },
    sort: { recent: "新しい順", stars: "スター", forks: "フォーク", name: "名前", year: "年" },
  },
  zh: {
    title: "项目",
    desc: "个人项目、大学作业，以及我参与贡献的开源项目。数据来自 GitHub。",
    search: "搜索项目",
    fork: "Fork",
    source: "源代码",
    live: "网站",
    liveBadge: "数据来自 GitHub",
    noResults: "没有符合条件的项目。",
    sortLabel: "排序",
    clearFilters: "清除筛选",
    tags: "按技术筛选",
    count: (n: number) => `${n} 个项目`,
    filters: { all: "全部", "in-progress": "最近更新", shipped: "较早", archived: "已归档" },
    sort: { recent: "最近", stars: "星标", forks: "Fork", name: "名称", year: "年份" },
  },
} as const


/** Static page hero: paints with the shell so it never waits on the GitHub fetch below. */
export function ProjectsHero() {
  const { language } = useLanguage()

  return (
    <section className="px-4 sm:px-6 pt-12 sm:pt-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 space-y-3">
          <h1 className="font-serif text-4xl sm:text-5xl">{t[language].title}</h1>
          <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t[language].desc}
          </p>
        </div>
      </div>
    </section>
  )
}

export function ProjectsPageContent({ projects: initialProjects = [] }: { projects?: Project[] }) {
  const { language } = useLanguage()
  const [activeFilter, setActiveFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<SortKey>("recent")
  const [tagsOpen, setTagsOpen] = useState(false)
  const { repos: projects, updatedAt, isLive } = useLiveGithubRepos(initialProjects)

  // The first tag is the main language; the rest are free-form GitHub topics.
  const allTags = [...new Set(projects.map((p) => p.tags[0]))].filter((tag) => tag !== "GitHub")

  const filteredProjects = sortProjects(
    projects.filter((p) => {
      const matchesFilter = activeFilter === "all" || p.status === activeFilter
      const matchesSearch =
        searchQuery === "" ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => p.tags.includes(tag))
      return matchesFilter && matchesSearch && matchesTags
    }),
    sortBy,
  )

  const hasActiveFilters = activeFilter !== "all" || searchQuery !== "" || selectedTags.length > 0

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const clearFilters = () => {
    setActiveFilter("all")
    setSearchQuery("")
    setSelectedTags([])
    setSortBy("recent")
  }

  return (
    <section className="px-4 sm:px-6 pb-12 sm:pb-20">
      <div className="mx-auto max-w-7xl">
        {/* Search and Filters — not gated behind `useInView`/opacity-0 so
            the controls paint with the server HTML. */}
        <div className="mb-10 space-y-5">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              type="text"
              placeholder={t[language].search}
              aria-label={t[language].search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 border-b border-border bg-transparent py-2.5 pl-7 text-base md:text-[15px] outline-none transition-colors placeholder:text-faint focus:border-line-strong"
            />
          </div>

          {/* Status Filters — text links, one scrollable row on phones */}
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                aria-pressed={activeFilter === filter}
                className={cn(
                  "shrink-0 py-1 text-sm transition-colors",
                  activeFilter === filter
                    ? "text-foreground underline decoration-primary decoration-1 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t[language].filters[filter as keyof typeof t.en.filters]}
              </button>
            ))}
          </div>

          {/* Tag Filters — always visible on desktop, behind a toggle on phones */}
          <div>
            <button
              type="button"
              onClick={() => setTagsOpen((open) => !open)}
              aria-expanded={tagsOpen}
              className="inline-flex items-center gap-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground sm:hidden"
            >
              <Filter className="h-4 w-4" />
              {t[language].tags}
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", tagsOpen && "rotate-180")} />
            </button>
            <div
              className={cn(
                "flex-wrap gap-x-5 gap-y-1 sm:flex",
                tagsOpen ? "flex pt-2" : "hidden sm:flex",
              )}
            >
            {allTags.slice(0, 10).map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                aria-pressed={selectedTags.includes(tag)}
                className={cn(
                  "shrink-0 py-1 text-sm transition-colors",
                  selectedTags.includes(tag)
                    ? "text-foreground underline decoration-primary decoration-1 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tag}
              </button>
            ))}
            </div>
          </div>
        </div>

        {/* Results meta row */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-faint">
            <span>{t[language].count(filteredProjects.length)}</span>
            <LivePill updatedAt={updatedAt} isLive={isLive} label={t[language].liveBadge} language={language} />
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 font-sans text-sm text-muted-foreground underline decoration-line-strong underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary"
              >
                <X className="h-3.5 w-3.5" />
                {t[language].clearFilters}
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="shrink-0 text-sm text-faint">
              {t[language].sortLabel}
            </span>
            {sortOptions.map((option) => (
              <button
                key={option}
                onClick={() => setSortBy(option)}
                aria-pressed={sortBy === option}
                className={cn(
                  "shrink-0 py-1 text-sm transition-colors",
                  sortBy === option
                    ? "text-foreground underline decoration-primary decoration-1 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t[language].sort[option]}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid border-b border-border sm:grid-cols-2 sm:gap-x-12">
          {filteredProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              labels={{
                status: project.status === "archived" ? t[language].filters.archived : null,
                fork: t[language].fork,
                source: t[language].source,
                live: t[language].live,
              }}
            />
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-20">
            <p className="text-base text-muted-foreground">{t[language].noResults}</p>
          </div>
        )}
      </div>
    </section>
  )
}
