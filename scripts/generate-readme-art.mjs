/**
 * Generate the animated images used by README.md, in dark and light versions.
 *
 * Run: npm run build && node scripts/generate-readme-art.mjs
 *
 * The build is needed once: letter shapes are read from the web fonts it
 * downloads, so the images show the site's own type on any computer. Hero and
 * resume text comes from the site's source; labels copied from components name
 * their file below. Everything is SVG + CSS, because GitHub runs no scripts in
 * images. With `prefers-reduced-motion` each scene rests on a finished frame.
 *
 * Icons are Lucide (ISC), like the site's. See docs/images/readme/NOTICE.md.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
	ArrowRight, Check, ChevronDown, CornerDownLeft, FileText, FolderGit2,
	GitFork, Globe, House, Mail, Newspaper, Printer, Search, X,
} from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createServer } from "vite";
import { C as DARK, HEART, esc, hill, pine, rect, sprite } from "./pixel-art.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(root, "docs/images/readme");

/** The site is dark only. This recolors it for readers who use GitHub in light mode. */
const LIGHT = {
	bg: "#f4f8fc",
	card: "#ffffff",
	raised: "#e6eef7",
	line: "#c0cede",
	frame: "#1b2a3f",
	ink: "#0a1422",
	text: "#16233a",
	muted: "#46566e",
	faint: "#5c6d86",
	primary: "#0b63b0",
	accent: "#0a69b5",
};
const THEMES = {
	dark: { ...DARK, sky: DARK.bg, hills: ["#0e1522", "#1b2434", "#dfe7f2"], flake: "#e8f1fb", veil: "#000" },
	light: { ...LIGHT, sky: "#d5e6f5", hills: ["#b5cde3", "#cfe0f0", "#ffffff"], flake: "#ffffff", veil: "#33465e" },
};
let C = THEMES.dark;

// ─── Text from the site ──────────────────────────────────────────────────────

const vite = await createServer({
	root,
	configFile: false,
	logLevel: "error",
	appType: "custom",
	server: { middlewareMode: true, hmr: false, ws: false },
	resolve: { alias: { "@": root } },
});
const { heroCopy } = await vite.ssrLoadModule("/lib/hero-utils.ts");
const { copy: cvCopy, experiences } = await vite.ssrLoadModule("/constants/cv-data.ts");
const { SUPPORTED_LANGUAGES } = await vite.ssrLoadModule("/constants/languages.ts");
await vite.close();

// ─── Type drawn from the site's fonts ────────────────────────────────────────

const require = createRequire(import.meta.url);
const fontkit = require("next/dist/compiled/@next/font/dist/fontkit");
const openFont = fontkit.default ?? fontkit.create ?? fontkit;

function loadFonts() {
	const folder = resolve(root, ".next-build/static/media");
	let files;
	try {
		files = readdirSync(folder).filter((file) => file.endsWith(".woff2")).sort();
	} catch {
		throw new Error("No fonts found. Run `npm run build` first.");
	}
	return files.map((file, id) => ({ id, font: openFont(readFileSync(resolve(folder, file))) }));
}
const fonts = loadFonts();
const named = (name) => {
	const found = fonts.filter(({ font }) => font.fullName.startsWith(name));
	if (!found.length) throw new Error(`Font missing from the build: ${name}`);
	return found;
};
const FACES = {
	sans: named("IBM Plex Sans Thai Regular"),
	medium: named("IBM Plex Sans Thai Medium"),
	bold: named("IBM Plex Sans Thai SemiBold"),
	mono: [...named("IBM Plex Mono Regular"), ...named("IBM Plex Sans Thai Regular")],
	monoBold: [...named("IBM Plex Mono Medium"), ...named("IBM Plex Sans Thai Medium")],
	display: named("Press Start 2P"),
};

/** Split into runs one font file can draw; `null` means no site font has it. */
function runs(value, face) {
	const out = [];
	for (const char of value) {
		const last = out.at(-1);
		const code = char.codePointAt(0);
		if (last?.source?.font.hasGlyphForCodePoint(code)) {
			last.text += char;
			continue;
		}
		const source = FACES[face].find(({ font }) => font.hasGlyphForCodePoint(code)) ?? null;
		if (last && last.source === source) last.text += char;
		else out.push({ source, text: char });
	}
	return out;
}
const shape = ({ source, text }) => source.font.layout(text);
/** Width of text; characters outside the site's fonts count as one em. */
function measure(value, { face = "sans", size = 12, track = 0 } = {}) {
	return runs(value, face).reduce(
		(sum, run) => sum + (run.source ? (shape(run).advanceWidth / run.source.font.unitsPerEm) * size : [...run.text].length * size),
		[...value].length * track,
	);
}
function wrap(value, width, options) {
	const lines = [];
	for (const word of value.split(" ")) {
		const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
		if (lines.length && measure(longer, options) <= width) lines[lines.length - 1] = longer;
		else lines.push(word);
	}
	return lines;
}

const box = (x, y, w, h, stroke = C.line, fill = C.card, width = 1) =>
	rect(x, y, w, h, fill, `stroke="${stroke}" stroke-width="${width}"`);
const icon = (Icon, x, y, size, color) =>
	`<g transform="translate(${x} ${y})">${renderToStaticMarkup(createElement(Icon, { size, color, strokeWidth: 2, className: "" })).replace(/ (class|aria-hidden|xmlns)="[^"]*"/g, "")}</g>`;
const POINTER = ["k......", "kk.....", "kwk....", "kwwk...", "kwwwk..", "kwwwwk.", "kwwkkkk", "kwkwk..", "kk.kwk.", "....kk."];
const num = (n) => +n.toFixed(2);

// ─── Scenes ──────────────────────────────────────────────────────────────────

/** One looping timeline per image. Times are percentages of the loop. */
class Scene {
	constructor(name, width, height, label, seconds) {
		Object.assign(this, { name, width, height, label, seconds, css: "", body: "", count: 0, glyphs: new Map(), defs: "" });
	}
	add(...parts) {
		this.body += parts.join("");
	}
	id(prefix = "a") {
		return `${prefix}${this.count++}`;
	}
	/** Text at a baseline, drawn with glyph shapes shared through <defs>. */
	text(x, y, value, options = {}) {
		const { face = "sans", size = 12, fill = C.muted, anchor = "start", track = 0 } = options;
		const width = measure(value, { face, size, track });
		let pen = x - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0);
		let out = "";
		const parts = runs(value, face);
		// Japanese and Chinese use the reader's own font, as they do on the site.
		if (parts.some((run) => !run.source))
			return `<text x="${num(pen)}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${face === "display" ? 600 : 400}">${esc(value)}</text>`;
		for (const run of parts) {
			const { font, id: fontId } = run.source;
			const scale = size / font.unitsPerEm;
			const { glyphs, positions } = shape(run);
			let units = 0;
			let uses = "";
			glyphs.forEach((glyph, i) => {
				const key = `${fontId}_${glyph.id}`;
				if (!this.glyphs.has(key)) {
					const d = glyph.path.commands
						.map(({ command, args }) => ({ moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" })[command] + args.map(Math.round).join(" "))
						.join("");
					const id = `g${this.glyphs.size}`;
					this.glyphs.set(key, d ? id : null);
					if (d) this.defs += `<path id="${id}" d="${d}"/>`;
				}
				const id = this.glyphs.get(key);
				const at = positions[i];
				if (id) uses += `<use href="#${id}" x="${Math.round(units + at.xOffset)}"${at.yOffset ? ` y="${Math.round(at.yOffset)}"` : ""}/>`;
				units += at.xAdvance + track / scale;
			});
			out += `<g transform="translate(${num(pen)} ${y}) scale(${+scale.toFixed(5)} ${-scale.toFixed(5)})" fill="${fill}">${uses}</g>`;
			pen += units * scale;
		}
		return out;
	}
	animate(content, frames, still, timing = "linear") {
		const id = this.id();
		this.css += `@keyframes ${id}{${frames}}.${id}{${still};animation:${id} ${this.seconds}s ${timing} infinite}`;
		return `<g class="${id}">${content}</g>`;
	}
	/** Visible only inside the [from, to] ranges; `still` is the reduced-motion state. */
	show(content, ranges, still = false) {
		let frames = "0%{opacity:0}";
		for (const [from, to] of ranges) frames += `${from}%{opacity:1}${to < 100 ? `${to}%{opacity:0}` : ""}`;
		return this.animate(content, frames, `opacity:${still ? 1 : 0}`, "step-end");
	}
	hide(content, from, to) {
		return this.show(content, [[0, from], ...(to < 100 ? [[to, 100]] : [])]);
	}
	/** Moves through [percent, x, y] stops. */
	move(content, stops, still = stops.at(-1)) {
		const frames = stops.map(([at, x, y]) => `${at}%{transform:translate(${num(x)}px,${num(y)}px)}`).join("");
		return this.animate(content, frames, `transform:translate(${num(still[1])}px,${num(still[2])}px)`, "ease-in-out");
	}
	/** Text typed one character at a time behind a moving cursor. */
	typed(x, y, value, options, from, to, background) {
		const { size = 12 } = options;
		const chars = [...value];
		const widths = chars.map((_, i) => measure(chars.slice(0, i + 1).join(""), options));
		const full = widths.at(-1);
		const frames = `0%{transform:translateX(0)}${widths.map((w, i) => `${num(from + ((to - from) * (i + 1)) / chars.length)}%{transform:translateX(${num(w)}px)}`).join("")}`;
		const top = y - size * 1.05;
		const height = size * 1.4;
		const clipId = this.id("c");
		const cover = this.animate(
			rect(num(x), num(top), num(full + 4), num(height), background) +
				this.show(`<g class="blink">${rect(num(x), num(top), 1.5, num(height), C.accent)}</g>`, [[Math.max(0, from - 1), Math.min(99, to + 2)]]),
			frames,
			`transform:translateX(${num(full)}px)`,
			"step-end",
		);
		return `<clipPath id="${clipId}"><rect x="${num(x - 1)}" y="${num(top)}" width="${num(full + 6)}" height="${num(height)}"/></clipPath>${this.text(x, y, value, options)}<g clip-path="url(#${clipId})">${cover}</g>`;
	}
	/** Mouse pointer that travels between stops and flashes on click. */
	pointer(stops, clicks, still) {
		const flash = this.show(`<rect x="-7" y="-7" width="14" height="14" fill="none" stroke="${C.accent}" stroke-width="2"/>`, clicks.map((at) => [at, at + 2]));
		return this.move(flash + sprite(0, 0, POINTER, 1.7, { k: "#05060a", w: "#ffffff" }), stops, still);
	}
	svg() {
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${esc(this.label)}"><!-- Icons: Lucide, ISC License, Copyright (c) Lucide Icons and Contributors --><title>${esc(this.label)}</title><style>text{font-family:system-ui,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif}@keyframes blink{50%{opacity:0}}.blink{animation:blink 1s step-end infinite}${this.css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs>${this.defs}</defs>${this.body}</svg>\n`;
	}
}

/** Deterministic snow, so regenerating gives identical files. */
function snow(scene, count) {
	let out = "";
	scene.css += `@keyframes snow{from{transform:translateY(-${scene.height + 10}px)}to{transform:translate(14px,0)}}.snow{animation:snow linear infinite}`;
	for (let i = 0; i < count; i++) {
		const size = 2 + ((i * 7) % 3);
		const seconds = 9 + ((i * 5) % 9);
		// Drawn at the resting place, which is what reduced motion shows.
		out += `<rect class="snow" x="${(i * 197) % scene.width}" y="${(i * 131) % scene.height}" width="${size}" height="${size}" fill="${C.flake}" opacity="${(0.35 + ((i * 11) % 40) / 100).toFixed(2)}" style="animation-duration:${seconds}s;animation-delay:-${((i * 37) % (seconds * 10)) / 10}s"/>`;
	}
	return out;
}

const W = 440;
const H = 276;

/** Site header, as in components/header.tsx. */
function siteHeader(s, active) {
	let out = rect(1, 21, W - 2, 28, C.bg) + rect(1, 49, W - 2, 1, C.line);
	out += s.text(14, 38, "WIN", { face: "display", size: 7, fill: C.ink }) + s.text(35, 38, "TUNER", { face: "display", size: 7, fill: C.muted });
	let x = 122;
	for (const item of ["Home", "Resume", "Projects", "Blog"]) {
		const on = item === active;
		const style = { size: 9.5, fill: on ? C.ink : C.muted };
		out += s.text(x, 38, item, style);
		const width = measure(item, style);
		if (on) out += rect(x, 43, num(width), 1, C.primary);
		x += width + 14;
	}
	return out + icon(Search, 352, 29, 11, C.muted);
}
const languageButton = (s, code) =>
	icon(Globe, 380, 29.5, 10, C.muted) + s.text(394, 38, code.toUpperCase(), { face: "mono", size: 8 }) + icon(ChevronDown, 408, 30.5, 8, C.muted);

/** Browser frame. The body is clipped so moving parts stay inside. */
function browser(name, label, seconds, path) {
	const s = new Scene(name, W, H, label, seconds);
	s.defs += `<clipPath id="page"><rect x="1" y="21" width="${W - 2}" height="${H - 22}"/></clipPath>`;
	s.url = (value) => s.text(24, 14, "thanatphong.is-a.dev", { face: "mono", size: 8.5, fill: C.faint }) + s.text(24 + measure("thanatphong.is-a.dev", { face: "mono", size: 8.5 }), 14, value, { face: "mono", size: 8.5, fill: C.text });
	s.add(rect(0, 0, W, H, C.bg), rect(0, 0, W, 20, C.raised), sprite(9, 7, HEART, 1.2, { r: C.primary }));
	if (path) s.add(s.url(path));
	return s;
}
const finish = (s) => {
	s.add(`<rect x=".5" y=".5" width="${s.width - 1}" height="${s.height - 1}" fill="none" stroke="${C.line}"/>`);
	return s;
};
const heading = (s, x, y, value, size = 18) => s.text(x, y, value, { face: "bold", size, fill: C.ink });

/** Hero box, as in components/hero-section.tsx. */
function heroBox(s, lang) {
	const t = heroCopy[lang];
	const latin = lang === "en";
	const cjk = lang === "ja" || lang === "zh";
	const title = latin ? { face: "display", size: 14 } : { face: "bold", size: 21 };
	let out = box(16, 64, 408, 192, C.frame, C.card, 2) + sprite(36, 60, HEART, 1.7, { r: C.primary });
	out += s.text(36, 88, t.kicker, { face: "medium", size: 10, fill: C.text });
	out += s.text(36, 118, t.headlineLead, { ...title, fill: C.ink }) + s.text(36, 146, t.headlineAccent, { ...title, fill: C.accent });
	const body = { size: 10.5 };
	const lines = cjk || lang === "th" ? [] : wrap(t.intro, 350, body).slice(0, 3);
	if (lang === "th") lines.push(...wrap(t.intro, 356, body).slice(0, 3));
	if (cjk) {
		const chars = t.intro.match(/[\w&.-]+|./gu);
		let line = "";
		for (const char of chars) {
			if (measure(line + char, body) > 350) {
				lines.push(line);
				line = "";
			}
			line += char;
		}
		lines.push(line);
	}
	lines.slice(0, 3).forEach((line, i) => (out += s.text(36, 170 + i * 15, line, body)));
	const label = { face: "bold", size: 10 };
	const button = (x, value, solid) => {
		const width = measure(value, label) + 38;
		return [
			box(x, 216, num(width), 24, solid ? C.text : C.line, solid ? C.text : C.bg, 1.5) +
				s.text(x + 12, 231.5, value, { ...label, fill: solid ? C.bg : C.ink }) + icon(ArrowRight, num(x + width - 21), 223, 10, solid ? C.bg : C.ink),
			width,
		];
	};
	const [first, width] = button(36, t.explore, true);
	return out + first + button(36 + width + 10, t.resume, false)[0];
}

function languages() {
	const s = browser("languages", "Picking a language in the site header changes the page text and the address, from English to Thai, Japanese and Chinese", 18);
	const at = (i) => i * 25;
	const rowY = (i) => 66 + i * 21;
	const stops = [[0, 300, 200]];
	const clicks = [];
	SUPPORTED_LANGUAGES.forEach(({ code }, i) => {
		const from = at(i);
		const next = (i + 1) % SUPPORTED_LANGUAGES.length;
		s.add(s.show(s.url(`/${code}`) + siteHeader(s, "Home") + languageButton(s, code) + heroBox(s, code), [[from, from + 25]], i === 0));
		// The open menu from components/language-toggle.tsx.
		let menu = box(300, 54, 126, 92, C.line, C.card);
		SUPPORTED_LANGUAGES.forEach((lang, row) => {
			const on = row === i;
			menu += s.text(312, rowY(row) + 8, lang.nativeLabel, { face: "medium", size: 10.5, fill: on ? C.ink : C.muted });
			menu += on ? icon(Check, 405, rowY(row) - 1, 10, C.ink) : s.text(415, rowY(row) + 7, lang.code, { face: "mono", size: 8, anchor: "end", fill: C.faint });
		});
		const hover = s.show(rect(303, rowY(next) - 6, 120, 20, C.accent, 'opacity=".16"'), [[from + 21, from + 25]]);
		s.add(s.show(menu + hover, [[from + 15, from + 25]]));
		stops.push([from + 9, 300, 200], [from + 14, 398, 36], [from + 17, 398, 36], [from + 21.5, 340, rowY(next) + 2], [from + 24.8, 340, rowY(next) + 2]);
		clicks.push(from + 14.5, from + 23);
	});
	stops.push([100, 300, 200]);
	s.add(s.pointer(stops, clicks, [0, 300, 200]));
	return finish(s);
}

function palette() {
	const s = browser("search", "Opening search from the header, moving down with the arrow keys and opening the projects page", 11);
	// Rows and labels from components/command-palette.tsx.
	const rows = [
		[House, "Home", "Overview"],
		[FileText, "Resume", "Experience and education"],
		[FolderGit2, "Projects", "All my work on GitHub"],
		[FileText, "Muanjai case study", "How the AI assistant was built"],
		[Newspaper, "Blog", "Articles and notes"],
	];
	const home = siteHeader(s, "Home") + languageButton(s, "en") + heroBox(s, "en");
	s.add(s.show(s.url("/en") + home, [[0, 74]], true));
	s.add(s.show(s.url("/en/projects") + projectsPage(s, false), [[74, 100]]));

	const rowY = (i) => 100 + i * 28;
	let panel = rect(1, 21, W - 2, H - 22, C.veil, 'opacity=".72"') + box(54, 58, 332, 204, C.line, C.card);
	panel += icon(Search, 66, 68, 11, C.muted) + s.text(86, 77, "Search pages, projects, posts…", { size: 10.5, fill: C.faint });
	panel += box(276, 66, 102, 14, C.line, C.card) + icon(CornerDownLeft, 280, 69, 8, C.faint) + s.text(292, 76, "Type to search the site", { face: "mono", size: 5.6, fill: C.faint });
	panel += rect(54, 87, 332, 1, C.line) + s.text(70, 97, "Pages", { face: "mono", size: 7, fill: C.faint });
	const active = [[0, 20, 38], [1, 38, 50], [2, 50, 74]];
	for (const [row, from, to] of active)
		panel += s.show(rect(59, rowY(row), 322, 27, C.raised) + icon(CornerDownLeft, 364, rowY(row) + 9, 9, C.muted), [[from, to]], row === 2);
	rows.forEach(([Icon, title, sub], i) => {
		panel += icon(Icon, 70, rowY(i) + 8, 11, C.text) + s.text(92, rowY(i) + 12, title, { face: "medium", size: 10, fill: C.text }) + s.text(92, rowY(i) + 22.5, sub, { size: 8 });
	});
	panel += rect(54, 243, 332, 1, C.line) + s.text(66, 255, "↑↓ navigate · ↵ open", { face: "mono", size: 7 }) + icon(X, 368, 248, 9, C.muted);
	s.add(s.show(panel, [[20, 74]], true));

	// Keyboard hint outside the site's own interface.
	const key = (label, ranges) =>
		s.show(box(198, 226, 44, 26, C.frame, C.card, 2) + s.text(220, 243, label, { face: "monoBold", size: 11, anchor: "middle", fill: C.ink }), ranges);
	s.add(`<g transform="translate(193 -4)">${key("↓", [[36, 42], [48, 54]])}</g>`, `<g transform="translate(193 -4)">${key("Enter", [[68, 74]])}</g>`);
	s.add(s.hide(s.pointer([[0, 250, 200], [6, 250, 200], [15, 356, 34], [22, 356, 34], [100, 356, 34]], [18], [0, 356, 34]), 24, 100));
	return finish(s);
}

/** Sample rows, taken from the site's list on December 25, 2026. */
const SAMPLE = {
	total: 26,
	all: [["SynergyOS", "PowerShell", true], ["SynToolkit", "C#", true], ["CV", "TypeScript", false], ["AutoOS", "C#", true]],
	lab: [["lab-day-08-b-start", "JavaScript", false], ["lab-web-boot", "Java", true], ["labFinal", "Java", false], ["OOP-Lab-2026", "Java", false]],
};
/** Labels from components/public/projects/projects-page-content.tsx. */
function projectsPage(s, animated) {
	let out = siteHeader(s, "Projects") + languageButton(s, "en") + heading(s, 16, 84, "Projects", 21);
	out += icon(Search, 16, 100, 11, C.faint) + rect(16, 117, 196, 1, C.line);
	const placeholder = s.text(34, 109.5, "Search projects", { size: 10.5, fill: C.faint });
	const options = (labels, x, y, gap) => {
		for (const [i, label] of labels.entries()) {
			const width = measure(label, { size: 9.5 });
			out += s.text(x, y, label, { size: 9.5, fill: i ? C.muted : C.ink });
			if (!i) out += rect(num(x), y + 3, num(width), 1, C.primary);
			x += width + gap;
		}
	};
	options(["All", "Recently updated", "Earlier", "Archived"], 16, 135, 14);
	const meta = { size: 9, fill: C.faint };
	const count = (value) => s.text(16, 158, `${value} projects`, meta);
	out += s.text(70, 158, "From GitHub · just now", meta) + s.text(258, 158, "Sort by", meta);
	options(["Recent", "Stars", "Forks", "Name"], 296, 158, 8);
	out += rect(16, 167, 408, 1, C.line);
	const list = (rows) =>
		rows.map(([title, tag, fork], i) => {
			const start = 16 + (i % 2) * 212;
			const left = start + 58;
			const top = 178 + (i >> 1) * 48;
			// Small snowy picture, like the covers in public/art.
			const cover = `<svg x="${start}" y="${top + 1}" width="50" height="32" viewBox="0 0 50 32">${rect(0, 0, 50, 32, "#101c38")}${rect(6, 5, 5, 5, "#dfe7f2")}${pine(16 + i * 4, 7, 2)}${hill(27, 2, 2, "#dfe7f2", 40 + i * 30, 50, 32)}</svg>`;
			return (i > 1 ? rect(start, top - 5, 196, 1, C.line) : "") + cover + s.text(left, top + 8, "2026", { size: 8.5 }) +
				(fork ? icon(GitFork, left + 28, top + 1, 8, C.muted) + s.text(left + 39, top + 8, "Fork", { size: 8.5 }) : "") +
				s.text(left, top + 22, title, { face: "bold", size: 11.5, fill: C.text }) + s.text(left, top + 34, tag, { face: "mono", size: 7.5, fill: C.faint });
		}).join("");
	if (!animated) return out + placeholder + count(SAMPLE.total) + list(SAMPLE.all);
	const clear = icon(X, 178, 151, 8, C.muted) + s.text(189, 158, "Clear filters", { size: 9 }) + rect(189, 161, num(measure("Clear filters", { size: 9 })), 1, C.line);
	return out + s.hide(placeholder, 24, 92) + s.hide(count(SAMPLE.total) + list(SAMPLE.all), 38, 92) +
		s.show(s.typed(34, 109.5, "lab", { size: 10.5, fill: C.ink }, 26, 36, C.bg), [[24, 92]], true) +
		s.show(count(SAMPLE.lab.length) + clear + list(SAMPLE.lab), [[38, 92]], true);
}
function projects() {
	const s = browser("projects", `Typing lab in the project search narrows ${SAMPLE.total} projects to ${SAMPLE.lab.length}`, 10, "/en/projects");
	s.add(projectsPage(s, true));
	s.add(s.pointer([[0, 300, 226], [8, 300, 226], [18, 120, 106], [38, 120, 106], [50, 250, 122], [76, 250, 122], [84, 214, 155], [92, 214, 155], [100, 300, 226]], [19, 90], [0, 250, 122]));
	return finish(s);
}

function contributions() {
	const s = browser("contributions", "Hovering a day in the contribution calendar shows its date and count, then the calendar refreshes", 10, "/en");
	// Sample calendar: the pattern is made up, and the total is its sum.
	const start = Date.UTC(2025, 11, 21);
	const days = Array.from({ length: 53 * 7 }, (_, i) => {
		const week = Math.floor(i / 7);
		const n = (week * 13 + (i % 7) * 29 + week * (i % 7) * 7) % 23;
		return { date: new Date(start + i * 864e5), count: n < 14 ? 0 : n < 18 ? 1 : n < 20 ? 2 : n < 22 ? 4 : 7 };
	}).slice(0, 368);
	const total = days.reduce((sum, day) => sum + day.count, 0);
	const level = (count) => (count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4);
	// Tints from LEVEL_CLASSES in components/github-contribution-graph.tsx.
	const cell = (x, y, l, w = 5.8, h = 9) => `<rect x="${num(x)}" y="${num(y)}" width="${w}" height="${h}" rx="1" fill="${l ? C.accent : C.line}" opacity="${[0.5, 0.25, 0.45, 0.7, 1][l]}"/>`;

	s.add(siteHeader(s, "Home"), languageButton(s, "en"));
	s.add(heading(s, 16, 90, "GitHub activity"), s.text(16, 110, "My contributions over the last 12 months.", { size: 10.5 }));

	const left = 48;
	const top = 184;
	let panel = box(16, 138, 408, 124, C.line, C.card);
	const number = { face: "bold", size: 19, fill: C.text };
	panel += s.text(28, 164, String(total), number);
	panel += s.text(28 + measure(String(total), number) + 6, 163, "contributions in the last year", { size: 8.5 });
	const pill = { size: 8, fill: C.faint };
	panel += s.show(s.text(236, 163, "From GitHub · just now", pill), [[0, 40], [74, 100]], true) + s.show(s.text(236, 163, "From GitHub · 1 minute ago", pill), [[40, 74]]);
	panel += s.text(345, 163, "Less", { size: 7 });
	for (let l = 0; l < 5; l++) panel += cell(364 + l * 7.6, 157.5, l, 6, 6);
	panel += s.text(403, 163, "More", { size: 7 });
	const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
	let seen = "";
	days.forEach((day, i) => {
		const week = Math.floor(i / 7);
		const x = left + week * 6.95;
		if (i % 7 === 0) {
			const name = month.format(day.date);
			if (name !== seen && day.date.getUTCDate() <= 7) panel += s.text(x, 180, name, { face: "mono", size: 6 });
			seen = name;
		}
		panel += cell(x, top + (i % 7) * 10.2, level(day.count));
	});
	for (const [row, name] of [[1, "Mon"], [3, "Wed"], [5, "Fri"]]) panel += s.text(28, top + row * 10.2 + 7, name, { face: "mono", size: 6.5 });
	s.add(panel);

	// Native tooltip with the wording from the calendar's title attribute.
	const picks = [[142, 14, 40], [257, 46, 70]].map(([from, a, b]) => {
		const index = days.findIndex((day, i) => i >= from && day.count > 1);
		return { index, x: left + Math.floor(index / 7) * 6.95 + 3, y: top + (index % 7) * 10.2 + 5, a, b };
	});
	picks.forEach(({ index, x, y, a, b }, i) => {
		const label = `${days[index].date.toISOString().slice(0, 10)}: ${days[index].count} contributions`;
		const width = measure(label, { size: 9 }) + 14;
		const tx = Math.min(x + 10, 418 - width);
		s.add(s.show(`<rect x="${num(x - 4)}" y="${num(y - 6)}" width="8" height="11" fill="none" stroke="${C.ink}"/>` + box(num(tx), num(y - 30), num(width), 18, C.frame, C.card) + s.text(tx + 7, num(y - 18), label, { size: 9, fill: C.text }), [[a, b]], i === 1));
	});
	const [p, q] = picks;
	s.add(s.pointer([[0, 330, 118], [4, 330, 118], [13, p.x, p.y], [40, p.x, p.y], [46, q.x, q.y], [70, q.x, q.y], [80, 330, 118], [100, 330, 118]], [], [0, q.x, q.y]));
	return finish(s);
}

function resume() {
	const s = browser("resume", "Clicking Print / Save PDF on the resume brings up its black and white print layout", 10, "/en/introduction");
	const t = cvCopy.en;
	const page = (paper) => {
		const ink = paper ? "#000000" : C.ink;
		const soft = paper ? "#000000" : C.muted;
		const x = 40;
		let out = paper ? "" : siteHeader(s, "Resume") + languageButton(s, "en");
		const y = paper ? -6 : 0;
		out += s.text(x, 82 + y, t.pageLabel, { size: 9.5, fill: soft });
		out += s.text(x, 108 + y, t.name, { face: "bold", size: 24, fill: ink });
		const lines = wrap(t.intro, 350, { size: 10 });
		lines.forEach((line, i) => (out += s.text(x, 132 + y + i * 14, line, { size: 10, fill: soft })));
		const row = 132 + y + lines.length * 14 + 8;
		out += icon(Mail, x, row - 8, 9, soft) + s.text(x + 14, row, heroCopy.en.email, { size: 9.5, fill: soft });
		if (!paper) out += icon(Printer, x + 162, row - 8, 9, soft) + s.text(x + 176, row, "Print / Save PDF", { size: 9.5, fill: soft });
		// First job, laid out as on the page: section name left, entry right.
		const job = experiences.en[0];
		const top = row + 32;
		out += rect(x, row + 14, 360, 1, paper ? "#000000" : C.line) + s.text(x, top, t.sectionWork, { face: "bold", size: 11, fill: ink });
		out += s.text(x + 108, top, job.role, { face: "bold", size: 11, fill: ink }) + s.text(x + 360, top, job.period, { size: 8.5, fill: soft, anchor: "end" });
		out += s.text(x + 108, top + 14, job.company, { size: 9.5, fill: paper ? ink : C.text });
		job.points.flatMap((point) => wrap(point, 240, { size: 9 }).map((line, i) => [line, !i])).slice(0, 4).forEach(([line, first], i) => {
			out += (first ? rect(x + 109, top + 25 + i * 13, 2.5, 2.5, soft) : "") + s.text(x + 118, top + 30 + i * 13, line, { size: 9, fill: soft });
		});
		return [out, row];
	};
	const [screen, row] = page(false);
	s.add(`<g clip-path="url(#page)">${screen}</g>`);
	const [paper] = page(true);
	const sheet = rect(22, 56, 396, 260, "#ffffff", `stroke="${C.line}"`) + paper;
	s.add(`<g clip-path="url(#page)">${s.show(rect(1, 21, W - 2, H - 22, C.veil, 'opacity=".6"'), [[34, 92]], true)}${s.animate(sheet, "0%,34%{transform:translateY(240px);animation-timing-function:ease-out}44%,88%{transform:none;animation-timing-function:ease-in}94%,100%{transform:translateY(240px)}", "transform:none")}</g>`);
	s.add(s.hide(s.pointer([[0, 330, 90], [8, 330, 90], [24, 252, row - 3], [40, 252, row - 3], [100, 252, row - 3]], [28], [0, 252, row - 3]), 34, 95));
	return finish(s);
}

function party() {
	const s = browser("secret", "Entering the Konami code on the keyboard starts party mode: falling characters and a secret unlocked message", 11, "/en");
	s.add(siteHeader(s, "Home"), languageButton(s, "en"), heroBox(s, "en"));
	const turn = { u: 0, r: 90, d: 180, l: 270 };
	const arrow = ["...k...", "..kkk..", ".kkkkk.", "...k...", "...k...", "...k..."];
	const keys = ["u", "u", "d", "d", "l", "r", "l", "r", "B", "A"];
	const draw = (key, x, fill) =>
		key in turn ? `<g transform="rotate(${turn[key]} ${x + 14} 234)">${sprite(x + 14 - 7, 228, arrow, 2, { k: fill })}</g>` : s.text(x + 14, 239, key, { face: "display", size: 9, anchor: "middle", fill });
	let board = "";
	keys.forEach((key, i) => {
		const x = 48 + i * 35;
		board += box(x, 220, 28, 28, C.frame, C.card, 1.5) + draw(key, x, C.muted) + s.show(rect(x, 220, 28, 28, C.accent) + draw(key, x, C.bg), [[8 + i * 3.4, 46]]);
	});
	s.add(s.hide(rect(20, 208, 400, 46, C.card) + board, 46, 100));

	// Characters and wording from components/easter-egg.tsx.
	const letters = "0123456789<>/;:*+=[]{}";
	s.css += "@keyframes rain{from{transform:translateY(-190px)}to{transform:translateY(240px)}}.rain{animation:rain linear infinite}";
	let rain = "";
	for (let i = 0; i < 30; i++) {
		let column = "";
		for (let j = 0; j < 11; j++) column += `<g opacity="${((j + 1) / 11).toFixed(2)}">${s.text(8 + i * 14.6, 36 + j * 15, letters[(i * 7 + j * 5) % letters.length], { face: "mono", size: 10.5, fill: j === 10 ? "#7fc8e0" : "#c8f4ff" })}</g>`;
		rain += `<g class="rain" style="animation-duration:${(2 + ((i * 7) % 10) / 5).toFixed(1)}s;animation-delay:-${((i * 11) % 30) / 10}s">${column}</g>`;
	}
	const centre = { anchor: "middle" };
	s.add(s.show(
		`<g clip-path="url(#page)">${rect(1, 21, W - 2, H - 22, "#000000", 'opacity=".88"')}${rain}</g>` + box(128, 112, 184, 84, C.line, C.card) +
			s.text(220, 134, "* secret unlocked", { ...centre, face: "mono", size: 9 }) + s.text(220, 160, "PARTY MODE!", { ...centre, face: "display", size: 13, fill: C.text }) +
			s.text(213, 182, "30 lives added. Have fun", { ...centre, face: "mono", size: 8 }) + '<text x="274" y="182" font-size="9">🕹️</text>',
		[[46, 96]], true));
	return finish(s);
}

async function banner() {
	const s = new Scene("banner", 880, 300, "WinTuner, the personal site and CV of Thanatphong Tarin: I build AI systems and web apps", 12);
	const avatar = await sharp(resolve(root, "public/icon-512x512.png")).resize(368, 368).webp({ quality: 88 }).toBuffer();
	s.add(rect(0, 0, 880, 300, C.sky));
	if (C === THEMES.dark) for (let i = 0; i < 44; i++) s.add(rect((i * 223) % 880, (i * 71) % 200, 2, 2, C.faint, `opacity="${0.2 + (i % 4) * 0.12}"`));
	s.add(hill(236, 8, 18, C.hills[0], 40, 880, 300));
	for (const [x, y, px] of [[300, 204, 4], [640, 208, 4], [742, 196, 5], [812, 180, 6]]) s.add(pine(x, y, px));
	s.add(hill(266, 8, 11, C.hills[1], 300, 880, 300), hill(286, 8, 6, C.hills[2], 90, 880, 300), snow(s, 46));
	s.defs += '<clipPath id="avatar"><circle cx="150" cy="140" r="92"/></clipPath>';
	s.css += "@keyframes bob{50%{transform:translateY(-4px)}}.bob{animation:bob 2.4s steps(2) infinite}";
	s.add(`<circle cx="150" cy="140" r="98" fill="${C.card}" stroke="${C.frame}" stroke-width="3"/><image href="data:image/webp;base64,${avatar.toString("base64")}" x="58" y="48" width="184" height="184" clip-path="url(#avatar)"/>`);
	s.add(`<g class="bob">${sprite(226, 48, HEART, 4, { r: C.primary })}</g>`);
	const word = { face: "display", size: 56 };
	s.add(s.text(292, 122, "WIN", { ...word, fill: C.ink }), s.text(292 + 168, 122, "TUNER", { ...word, fill: C.primary }));
	s.add(s.text(294, 152, heroCopy.en.kicker, { face: "medium", size: 19, fill: C.text }));
	const line = `${heroCopy.en.headlineLead} ${heroCopy.en.headlineAccent}`;
	s.add(box(292, 168, 560, 42, C.frame, C.card, 2), s.typed(306, 195, line, { face: "display", size: 14, fill: C.text }, 6, 34, C.card));
	return finish(s);
}

function visit() {
	const s = new Scene("visit", 260, 50, "Visit thanatphong.is-a.dev", 3);
	s.css += "@keyframes nudge{50%{transform:translateX(4px)}}.nudge{animation:nudge .9s steps(2) infinite}";
	s.add(rect(4, 4, 256, 46, "#000", 'opacity=".45"'), box(1, 1, 253, 43, C.frame, C.text, 2));
	s.add(s.text(24, 28, "VISIT THE SITE", { face: "monoBold", size: 16, track: 1, fill: C.bg }), `<g class="nudge">${icon(ArrowRight, 212, 14, 18, C.bg)}</g>`);
	return s;
}

mkdirSync(OUT, { recursive: true });
for (const [theme, colors] of Object.entries(THEMES)) {
	C = colors;
	for (const draw of [banner, visit, languages, palette, projects, contributions, resume, party]) {
		const scene = await draw();
		const svg = scene.svg();
		writeFileSync(resolve(OUT, `${scene.name}-${theme}.svg`), svg);
		console.log(`${scene.name}-${theme}.svg ${(svg.length / 1024).toFixed(0)} KB`);
	}
}
