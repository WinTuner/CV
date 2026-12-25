import { describe, expect, it } from "vitest";
import { formatPostDate, formatReadTime } from "@/lib/blog-format";

describe("formatPostDate", () => {
	it("keeps the same day in every language, for both date styles", () => {
		for (const value of ["Aug 12, 2026", "2026-08-12"]) {
			expect(formatPostDate(value, "en")).toBe("Aug 12, 2026");
			expect(formatPostDate(value, "th")).toBe("12 ส.ค. 2026");
			expect(formatPostDate(value, "ja")).toBe("2026年8月12日");
		}
	});

	it("returns text that is not a date unchanged", () => {
		expect(formatPostDate("Soon", "th")).toBe("Soon");
	});
});

describe("formatReadTime", () => {
	it("translates the minutes and leaves other text alone", () => {
		expect(formatReadTime("8 min read", "th")).toBe("อ่าน 8 นาที");
		expect(formatReadTime("8 min read", "en")).toBe("8 min read");
		expect(formatReadTime("short", "ja")).toBe("short");
	});
});
