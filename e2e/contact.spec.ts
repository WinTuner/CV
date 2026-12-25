import { test, expect } from "@playwright/test";

test.describe("section links and contact form", () => {
	test("the header button leads to the contact form", async ({ page }) => {
		await page.goto("/en/projects");
		await page.locator("header").getByRole("link", { name: "Contact" }).first().click();

		await expect(page).toHaveURL(/\/en#contact$/);
		await expect(page.getByLabel("Message")).toBeInViewport();
	});

	test("a highlight opens the matching part of the resume", async ({ page }) => {
		await page.goto("/en");
		await page.getByRole("link", { name: /HYLIFE Hackathon 2025/ }).first().click();

		await expect(page).toHaveURL(/\/en\/introduction#awards$/);
		await expect(page.getByRole("heading", { name: "Awards" })).toBeInViewport();
	});

	test("a failed send says so and points to email", async ({ page }) => {
		await page.route("**/api/contact", (route) => route.fulfill({ status: 502, json: {} }));
		await page.goto("/th");

		const form = page.locator("#contact form");
		await form.getByLabel("ชื่อ").fill("ทดสอบ");
		await form.getByLabel("อีเมล").fill("test@example.com");
		await form.getByLabel("ข้อความ").fill("ข้อความทดสอบแบบฟอร์มติดต่อ");
		await form.getByRole("button", { name: "ส่งข้อความ" }).click();

		await expect(page.locator("#contact-error")).toContainText("ส่งข้อความไม่สำเร็จ");
	});
});
