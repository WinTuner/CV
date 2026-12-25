import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { postCover, projectCover } from "@/lib/covers";

const names = ["mcp-protocol-llm-applications", "CV", "HelloA", ...Array.from({ length: 60 }, (_, i) => `name-${i}`)];

describe("covers", () => {
	it("always point at a picture that exists", () => {
		for (const name of names) {
			for (const cover of [postCover(name), projectCover(name)]) {
				expect(existsSync(`public${cover}`), cover).toBe(true);
			}
		}
	});

	it("give the same name the same picture", () => {
		expect(postCover("some-post")).toBe(postCover("some-post"));
		expect(projectCover("ClassMate-AI")).toBe("/projects/classmate-ai.webp");
	});
});
