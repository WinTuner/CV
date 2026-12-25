import { test, expect, type Page } from "@playwright/test";

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const searchButton = (page: Page) =>
	page.getByRole("button", { name: "Search", exact: true });

/**
 * Every search dialog, even one hidden behind another. Matched by its list, as
 * the Next.js dev overlay also has the dialog role.
 */
const searchDialog = (page: Page) =>
	page.locator("[role=dialog]").filter({ has: page.locator("#command-palette-list") });

/** Open the home page and wait until it reacts, shown by the header on scroll. */
async function openHome(page: Page) {
	await page.goto("/en", { waitUntil: "domcontentloaded" });
	await expect(async () => {
		await page.mouse.wheel(0, 200);
		await expect(page.locator("header").first()).toHaveClass(/bg-background\/95/, { timeout: 500 });
	}).toPass();
}

test.describe("site search", () => {
	for (const [name, viewport] of Object.entries({ desktop: DESKTOP, phone: PHONE })) {
		test(`Ctrl+K opens one dialog that finds projects (${name})`, async ({ page }) => {
			await page.setViewportSize(viewport);
			await openHome(page);

			await page.keyboard.press("Control+k");
			const dialog = searchDialog(page);
			await expect(dialog).toHaveCount(1);

			await expect(page.getByRole("combobox")).toBeFocused();
			await page.keyboard.type("classmate");
			await expect(dialog.getByRole("button", { name: /ClassMate/ }).first()).toBeVisible();

			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);

			// The shortcut also closes, and the last query is gone on reopening.
			await page.keyboard.press("Control+k");
			await expect(page.getByRole("combobox")).toHaveValue("");
			await page.keyboard.press("Control+k");
			await expect(dialog).toHaveCount(0);
		});
	}

	test("Ctrl+K pressed before the search code loads still opens it", async ({ page }) => {
		// Hold back only the script that contains the search dialog.
		let release = () => {};
		const held = new Promise<void>((resolve) => (release = resolve));
		await page.route(/\/_next\/static\/.*\.js/, async (route) => {
			const response = await route.fetch();
			const body = await response.text();
			if (body.includes("command-palette-list")) await held;
			await route.fulfill({ response, body });
		});

		await openHome(page);
		await page.keyboard.press("Control+k");
		await expect(searchDialog(page)).toHaveCount(0);
		release();
		await expect(searchDialog(page)).toHaveCount(1);
	});

	test("the header icon opens search", async ({ page }) => {
		await page.setViewportSize(DESKTOP);
		await page.goto("/en");
		await searchButton(page).first().click();
		await expect(searchDialog(page)).toHaveCount(1);
		await expect(searchDialog(page).getByText("Posts", { exact: true })).toBeVisible();
	});

	test("the icon in the phone menu opens search", async ({ page }) => {
		await page.setViewportSize(PHONE);
		await page.goto("/en");
		await page.getByRole("button", { name: "Toggle menu" }).click();
		await searchButton(page).last().click();
		await expect(searchDialog(page)).toHaveCount(1);
		await page.keyboard.type("classmate");
		await expect(
			searchDialog(page).getByRole("button", { name: /ClassMate/ }).first(),
		).toBeVisible();
	});
});
