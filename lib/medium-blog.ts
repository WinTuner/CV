import { AUTHOR_AVATAR, AUTHOR_NAME, MEDIUM_FEED_URL as FEED_URL, SITE_URL } from "./site"

interface MediumPost {
  id: number
  slug: string
  title: string
  excerpt: string
  date: string
  readTime: string
  category: string
  tags: string[]
  featured: boolean
  color: string
  externalUrl: string
  author: {
    name: string
    avatar: string
    role: string
  }
  image?: string
}

export function extractFirstImage(content: string): string {
  const images = content.match(/<img[^>]+src=["']([^"']+)["']/gi) ?? []
  for (const tag of images) {
    const match = /src=["']([^"']+)["']/i.exec(tag)
    const src = match?.[1] ?? ""
    // Skip data URIs and Medium's internal tracking pixels (they 403 when
    // fetched by the image optimizer).
    if (!src || src.startsWith("data:")) continue
    if (/medium\.com\/_\/stat/i.test(src)) continue
    return src
  }
  return ""
}

/** Remove Medium's `/_/stat` tracking pixels from post content. */
export function stripTrackingPixels(content: string): string {
  return content.replace(/<img[^>]*\/_\/stat[^>]*>/gi, "")
}

function decodeHtml(text: string) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function stripHtml(input: string) {
  return decodeHtml(input)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function extractFirst(text: string, regex: RegExp): string {
  const match = text.match(regex)
  return match?.[1]?.trim() ?? ""
}

function buildExcerptFromPlain(plain: string) {
  const text = plain.replace(/https?:\/\/\S+/g, "").replace(/\s{2,}/g, " ").trim()
  return text.length > 180 ? `${text.slice(0, 177)}...` : text
}

// Thai has no spaces between words, so splitting on spaces would count far too few.
const wordSegmenter = new Intl.Segmenter("th", { granularity: "word" })

export function estimateReadTimeFromPlain(plain: string) {
  const words = [...wordSegmenter.segment(plain)].filter((part) => part.isWordLike).length
  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} min read`
}

function formatDate(dateText: string) {
  const date = new Date(dateText)
  if (Number.isNaN(date.getTime())) return dateText
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function slugFromLink(link: string, fallbackId: number) {
  const lastPart = link.split("/").filter(Boolean).pop() ?? ""
  const slug = lastPart.replace(/[?#].*$/, "")
  return slug || `medium-post-${fallbackId}`
}

async function getMediumPosts(limit = 12): Promise<MediumPost[]> {
  // Networks that block medium.com (Thai ISPs do) get the same feed through
  // this site's own passthrough route.
  let response = await fetch(FEED_URL, { next: { revalidate: 900 } }).catch(() => null)
  if (!response?.ok && !process.env.VERCEL) {
    response = await fetch(`${SITE_URL}/api/medium`, { next: { revalidate: 900 } }).catch(() => null)
  }
  if (!response?.ok) {
    throw new Error(`Failed to fetch Medium feed: ${response?.status ?? "network"}`)
  }

  const xml = await response.text()
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? []

  return items.slice(0, limit).map((item, index) => {
    const title = extractFirst(item, /<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)
    const link = decodeHtml(extractFirst(item, /<link>([\s\S]*?)<\/link>/))
    const pubDate = extractFirst(item, /<pubDate>([\s\S]*?)<\/pubDate>/)
    const content = stripTrackingPixels(
      extractFirst(item, /<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/),
    )
    const categories = [...item.matchAll(/<category><!\[CDATA\[([\s\S]*?)\]\]><\/category>/g)].map((m) => m[1])
    const plain = stripHtml(content)

    return {
      id: index + 1,
      slug: slugFromLink(link, index + 1),
      title: decodeHtml(title),
      excerpt: buildExcerptFromPlain(plain),
      date: formatDate(pubDate),
      readTime: estimateReadTimeFromPlain(plain),
      category: "medium",
      tags: categories.slice(0, 5),
      featured: index === 0,
      color: "from-primary/20 to-accent/20",
      externalUrl: link,
      author: {
        name: AUTHOR_NAME,
        avatar: AUTHOR_AVATAR,
        role: "Writer",
      },
      image: extractFirstImage(content),
    }
  })
}

const mediumBlogApi = {
  getMediumPosts,
}

export default mediumBlogApi
