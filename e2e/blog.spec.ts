import { test, expect } from "@playwright/test";

test.describe("blog", () => {
	test("RSS entry point serves the feed", async ({ page }) => {
		await page.goto("/blog");

		const rssLink = page.locator('a[href="/feed.xml"]').first();
		await expect(rssLink).toBeVisible();

		const response = await page.request.get("/feed.xml");
		expect(response.ok()).toBeTruthy();
		expect(response.headers()["content-type"]).toContain("rss+xml");
		const body = await response.text();
		expect(body).toContain("<rss");
		expect(body).toContain("<channel>");
	});

	test("lists posts, or says there are none", async ({ page }) => {
		await page.goto("/en/blog");
		// The posts come from Medium, which a test machine may not reach.
		await expect(
			page.locator('article a[target="_blank"]').or(page.getByText("No articles found.")).first(),
		).toBeVisible();
	});

	test("says so when a search finds nothing", async ({ page }) => {
		await page.goto("/en/blog?q=zzzznothing");
		await expect(page.getByText("No articles found.")).toBeVisible();
	});

	test("the template's sample posts are gone", async ({ page }) => {
		await page.goto("/en/blog/rust-wasm-performance");
		await expect(page.getByText("This page does not exist or has been moved.")).toBeVisible();
		// The loading state is already on its way with status 200 by then, so
		// this tag is what takes the page out of search results.
		await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
	});
});
