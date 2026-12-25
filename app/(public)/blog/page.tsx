import { BlogHero } from "@/components/public/blog/blog-hero";
import { BlogList } from "@/components/public/blog/blog-list";
import { BlogSidebar } from "@/components/public/blog/blog-sidebar";
import { getAllPosts } from "@/lib/blog";
import type { Metadata } from "next";
import { BLOG_META } from "@/constants/page-meta";
import { getRequestLocale, withLocaleAlternates } from "@/lib/seo";

import { SITE_URL } from "@/lib/site"
import { absoluteImg } from "@/lib/images"

export async function generateMetadata(): Promise<Metadata> {
	return withLocaleAlternates(pageMetadata, "/blog", BLOG_META);
}

const baseUrl = SITE_URL;

const pageMetadata: Metadata = {
  openGraph: {
    url: `${baseUrl}/blog`,
    type: "website",
    images: [
      {
        url: absoluteImg("/og-image-blog.png", baseUrl),
        width: 1200,
        height: 630,
        alt: "WinTuner Blog",
      },
    ],
  },
};

interface BlogPageProps {
  searchParams: Promise<{
    category?: string
    tag?: string
    q?: string
  }>
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { category, tag, q } = await searchParams
  const { language } = await getRequestLocale()

  const allPosts = await getAllPosts()

  // Filter posts based on query params
  let filteredPosts = allPosts

  if (category && category !== "all") {
    filteredPosts = filteredPosts.filter(post => 
      post.category.toLowerCase() === category.toLowerCase()
    )
  }

  if (tag) {
    filteredPosts = filteredPosts.filter(post => 
      post.tags.some(t => t.toLowerCase() === tag.toLowerCase())
    )
  }

  if (q) {
    const searchLow = q.toLowerCase()
    filteredPosts = filteredPosts.filter(post => 
      post.title.toLowerCase().includes(searchLow) || 
      post.excerpt.toLowerCase().includes(searchLow) ||
      post.tags.some(t => t.toLowerCase().includes(searchLow))
    )
  }

  return (
    <div id="main">
      <BlogHero />
      <section className="px-4 sm:px-6 py-16 sm:py-20 border-t border-border">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
            <div>
              <BlogList posts={filteredPosts} language={language} />
            </div>
            <div>
              <BlogSidebar posts={allPosts} />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
