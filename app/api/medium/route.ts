import { NextResponse } from "next/server";
import { MEDIUM_FEED_URL } from "@/lib/site";

export const revalidate = 900;

/**
 * Medium RSS passthrough.
 *
 * Some networks (Thai ISPs block medium.com outright) cannot reach the feed,
 * so `lib/medium-blog.ts` falls back to this route, which runs on the server
 * that can. No parsing here: the XML is forwarded as-is.
 */
export async function GET() {
	let response: Response;
	try {
		response = await fetch(MEDIUM_FEED_URL, { next: { revalidate: 900 } });
	} catch {
		return new NextResponse(null, { status: 502 });
	}
	if (!response.ok) {
		return new NextResponse(null, { status: 502 });
	}
	return new NextResponse(await response.text(), {
		headers: {
			"content-type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
		},
	});
}
