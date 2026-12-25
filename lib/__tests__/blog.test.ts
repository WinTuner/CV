import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getFeed } from "@/app/feed.xml/route";
import { getAllPosts } from "@/lib/blog";

const FEED = `<rss><channel>
<item><title><![CDATA[Older & wiser]]></title><link>https://medium.com/p/older-1?source=rss&amp;x=1</link><pubDate>Mon, 02 Mar 2026 00:00:00 GMT</pubDate><category><![CDATA[go]]></category><content:encoded><![CDATA[<p>Hello</p>]]></content:encoded></item>
<item><title><![CDATA[Newer]]></title><link>https://medium.com/p/newer-2</link><pubDate>Fri, 01 May 2026 00:00:00 GMT</pubDate><content:encoded><![CDATA[<p>Hi</p>]]></content:encoded></item>
</channel></rss>`;

beforeEach(() => {
	vi.stubEnv("NOTION_API_KEY", "");
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("getAllPosts", () => {
	it("lists Medium posts newest first, linking to Medium", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response(FEED)));
		const posts = await getAllPosts();
		expect(posts.map((post) => post.title)).toEqual(["Newer", "Older & wiser"]);
		expect(posts[0].externalUrl).toBe("https://medium.com/p/newer-2");
	});

	it("is empty when no source answers, instead of showing sample posts", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 500 })));
		expect(await getAllPosts()).toEqual([]);
	});
});

describe("feed.xml", () => {
	it("links Medium posts to Medium and stays valid XML", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response(FEED)));
		const xml = await (await getFeed()).text();
		expect(xml).toContain("<link>https://medium.com/p/newer-2</link>");
		const parsed = new DOMParser().parseFromString(xml, "text/xml");
		expect(parsed.querySelector("parsererror")).toBeNull();
		const links = [...parsed.querySelectorAll("item > link")].map((link) => link.textContent);
		expect(links).toEqual([
			"https://medium.com/p/newer-2",
			"https://medium.com/p/older-1?source=rss&x=1",
		]);
	});
});
