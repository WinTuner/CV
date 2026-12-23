import { test, expect, type Page } from "@playwright/test";

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const searchButton = (page: Page) =>
	page.getByRole("button", { name: "Search", exact: true });

test.describe("site search", () => {
	for (const [name, viewport] of Object.entries({ desktop: DESKTOP, phone: PHONE })) {
		test(`Ctrl+K opens one dialog that finds projects (${name})`, async ({ page }) => {
			await page.setViewportSize(viewport);
			// The shortcut works once the lazy search chunk has loaded.
			await page.goto("/en", { waitUntil: "networkidle" });

			await page.keyboard.press("Control+k");
			// Matched by attribute: a second dialog would hide the first from roles.
			const dialog = page.locator("[role=dialog]");
			await expect(dialog).toHaveCount(1);

			await expect(page.getByRole("combobox")).toBeFocused();
			await page.keyboard.type("boot");
			await expect(dialog.getByRole("button", { name: /sample-boot/ }).first()).toBeVisible();

			await page.keyboard.press("Escape");
			await expect(dialog).toHaveCount(0);

			// The shortcut also closes, and the last query is gone on reopening.
			await page.keyboard.press("Control+k");
			await expect(page.getByRole("combobox")).toHaveValue("");
			await page.keyboard.press("Control+k");
			await expect(dialog).toHaveCount(0);
		});
	}

	test("the header icon opens search", async ({ page }) => {
		await page.setViewportSize(DESKTOP);
		await page.goto("/en");
		await searchButton(page).first().click();
		await expect(page.getByRole("dialog")).toHaveCount(1);
		await expect(page.getByRole("dialog").getByText("Posts", { exact: true })).toBeVisible();
	});

	test("the icon in the phone menu opens search", async ({ page }) => {
		await page.setViewportSize(PHONE);
		await page.goto("/en");
		await page.getByRole("button", { name: "Toggle menu" }).click();
		await searchButton(page).last().click();
		await expect(page.getByRole("dialog")).toHaveCount(1);
		await page.keyboard.type("boot");
		await expect(
			page.getByRole("dialog").getByRole("button", { name: /sample-boot/ }).first(),
		).toBeVisible();
	});
});
