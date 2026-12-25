/**
 * Generate the Open Graph images (1200x630) in the site's 8-bit style.
 *
 * Run: node scripts/generate-og-images.mjs [output folder]
 *
 * Writes to public/ unless a folder is given, which is handy for a preview.
 * All type is drawn as pixels, so the result does not depend on local fonts.
 */
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { C, HEART, hill, pine, pixelWidth, pixels, rect, sprite } from "./pixel-art.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] ? resolve(process.argv[2]) : resolve(root, "public");

const W = 1200;
const H = 630;
const BOX = { x: 80, y: 72, w: 1040, h: 400 };
const PAD = 56;

const pages = [
	{ file: "og-image.png", kicker: "Thanatphong Tarin", title: "I build AI systems", accent: "and web apps" },
	{ file: "og-image-projects.png", kicker: "Thanatphong Tarin", title: "Projects", accent: "and open source" },
	{ file: "og-image-blog.png", kicker: "Thanatphong Tarin", title: "Blog", accent: "code, AI and software" },
];

const posts = [
	{ slug: "mcp-protocol-llm-applications", title: "MCP Protocol in LLM Applications" },
	{ slug: "nextjs-16-tailwind-v4-migration", title: "Next.js 16 + Tailwind CSS v4 Migration Guide" },
	{ slug: "self-hosting-llms-fastapi", title: "Self-Hosting LLMs with FastAPI" },
	{ slug: "rust-wasm-performance", title: "Rust + WebAssembly Performance Deep Dive" },
	{ slug: "design-tokens-system", title: "Building a Design Token System" },
	{
		slug: "lti-learning-platforms-integration",
		title: "Understanding LTI: Integrating Learning Tools with Educational Platforms",
	},
];

/** Break text into lines that fit `width` at pixel size `px`. */
function wrap(value, px, width) {
	const lines = [];
	for (const word of value.split(" ")) {
		const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
		if (lines.length && pixelWidth(longer, px) <= width) lines[lines.length - 1] = longer;
		else lines.push(word);
	}
	return lines;
}

/** Largest pixel size at which the title fits the box. */
function layout(parts) {
	const width = BOX.w - PAD * 2;
	for (let px = 9; px >= 4; px--) {
		const lines = parts.flatMap(({ value, fill }) => wrap(value.toUpperCase(), px, width).map((line) => ({ line, fill })));
		const step = px * 11;
		const height = lines.length * step - px * 4;
		const fits = lines.every(({ line }) => pixelWidth(line, px) <= width);
		if (fits && height <= 212) return { px, lines, step, height };
	}
	throw new Error(`Title too long: ${parts.map((p) => p.value).join(" ")}`);
}

function draw({ kicker, title, accent }) {
	const parts = [{ value: title, fill: C.ink }];
	if (accent) parts.push({ value: accent, fill: C.accent });
	const { px, lines, step, height } = layout(parts);
	const { x, y, w, h } = BOX;

	let svg = rect(0, 0, W, H, C.bg);
	for (let i = 0; i < 60; i++) svg += rect((i * 223) % W, (i * 71) % 420, 3, 3, C.faint, `opacity="${0.25 + (i % 4) * 0.12}"`);

	svg += hill(530, 12, 26, "#0e1522", 40, W, H);
	for (const [px0, py, size] of [[14, 446, 8], [118, 486, 6], [968, 480, 6], [1034, 454, 8], [1112, 430, 9]]) svg += pine(px0, py, size);
	svg += hill(578, 12, 16, "#1b2434", 300, W, H) + hill(604, 12, 8, "#dfe7f2", 90, W, H);
	for (let i = 0; i < 70; i++) {
		const size = 3 + ((i * 7) % 4);
		svg += rect((i * 197) % W, (i * 131) % 600, size, size, "#e8f1fb", `opacity="${0.25 + ((i * 11) % 40) / 100}"`);
	}

	svg += rect(x + 12, y + 12, w, h, "#000", 'opacity=".6"') + rect(x, y, w, h, C.card, `stroke="${C.frame}" stroke-width="5"`);
	svg += sprite(x + PAD, y - 15, HEART, 5, { r: C.primary });
	svg += pixels(x + PAD, y + 48, `* ${kicker.toUpperCase()}`, 4, C.accent);
	const top = y + 104 + Math.round((212 - height) / 2);
	lines.forEach(({ line, fill }, i) => (svg += pixels(x + PAD, top + i * step, line, px, fill)));
	svg += pixels(x + PAD, y + h - 60, "THANATPHONG.IS-A.DEV", 3, C.muted);
	svg += pixels(x + w - PAD - pixelWidth("WINTUNER", 3), y + h - 60, "WINTUNER", 3, C.faint);

	return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;
}

mkdirSync(resolve(out, "og-images"), { recursive: true });
const jobs = [...pages, ...posts.map(({ slug, title }) => ({ file: `og-images/${slug}.png`, kicker: "Blog", title }))];
await Promise.all(
	jobs.map(async (job) => {
		await sharp(Buffer.from(draw(job))).png({ compressionLevel: 9, palette: true }).toFile(resolve(out, job.file));
		console.log(`generated ${job.file}`);
	}),
);
