/**
 * Generate the animated SVGs used by README.md.
 *
 * Run: node scripts/generate-readme-art.mjs
 *
 * GitHub shows README images without scripts or external fonts, so everything
 * here is plain SVG + CSS keyframes, and pixel type is drawn as paths. With
 * `prefers-reduced-motion` each image rests on a complete still frame.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/images/readme");

// Dark tokens from app/globals.css.
const C = {
	bg: "#05060a",
	card: "#0b0f16",
	raised: "#131a26",
	line: "#263349",
	frame: "#dfe7f2",
	ink: "#ffffff",
	text: "#eef2f8",
	muted: "#9fb0c9",
	faint: "#7d8da6",
	primary: "#7cc4ff",
	accent: "#9ed9ff",
};

// 5x7 bitmap font, one byte per column, lowest bit on top.
const FONT = Object.fromEntries(
	`A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901
	G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040
	M7F020C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946
	S4649494931 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463
	Y0708700807 Z6151494543 03E5149453E 100427F4000 24261514946 32141454B31
	41814127F10 52745454539 63C4A494930 70171090503 83649494936 9064949291E
	&3649552250 .0060600000 /2010080402 -0808080808 +08083E0808 !00005F0000`
		.split(/\s+/)
		.map((entry) => [entry[0], entry.slice(1).match(/../g).map((byte) => parseInt(byte, 16))]),
);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rect = (x, y, w, h, fill, extra = "") =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const box = (x, y, w, h, stroke = C.line, fill = C.card, width = 1) =>
	rect(x, y, w, h, fill, `stroke="${stroke}" stroke-width="${width}"`);
// Mono text gets a fixed length, so it lines up whatever font the viewer has.
const text = (x, y, value, { fill = C.muted, size = 12, anchor = "start", weight = 400, sans = false } = {}) =>
	`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" ${sans ? 'class="s"' : `textLength="${(value.length * size * 0.6).toFixed(1)}"`}>${esc(value)}</text>`;

/** Pixel text; `px` is the size of one pixel. */
function pixels(x, y, value, px, fill = C.ink) {
	let d = "";
	[...value].forEach((char, index) => {
		if (char === " ") return;
		if (!FONT[char]) throw new Error(`No glyph for "${char}"`);
		FONT[char].forEach((bits, column) => {
			for (let row = 0; row < 7; row++) {
				if (bits & (1 << row)) d += `M${x + (index * 6 + column) * px} ${y + row * px}h${px}v${px}h-${px}z`;
			}
		});
	});
	return `<path d="${d}" fill="${fill}" shape-rendering="crispEdges"/>`;
}
const pixelWidth = (value, px) => (value.length * 6 - 1) * px;

/** Pixel art from rows of palette characters. */
function sprite(x, y, rows, px, colors) {
	return rows
		.flatMap((row, r) =>
			[...row.matchAll(/([^.])\1*/g)].map((m) =>
				rect(x + m.index * px, y + r * px, m[0].length * px, px, colors[m[1]], 'shape-rendering="crispEdges"'),
			),
		)
		.join("");
}
const HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];
const POINTER = ["k......", "kk.....", "kwk....", "kwwk...", "kwwwk..", "kwwwwk.", "kwwkkkk", "kwkwk..", "kk.kwk.", "....kk."];

/** One looping timeline per image. Times are percentages of the loop. */
class Scene {
	constructor(name, width, height, label, seconds) {
		Object.assign(this, { name, width, height, label, seconds, css: "", body: "", count: 0 });
	}
	add(...parts) {
		this.body += parts.join("");
	}
	keyframes(content, frames, still, timing = "linear") {
		const id = `a${this.count++}`;
		this.css += `@keyframes ${id}{${frames}}.${id}{${still};animation:${id} ${this.seconds}s ${timing} infinite}`;
		return `<g class="${id}">${content}</g>`;
	}
	/** Visible only between the given [from, to] ranges. */
	show(content, ranges, still = false) {
		let frames = "0%{opacity:0}";
		for (const [from, to] of ranges) {
			frames += `${from}%{opacity:1}`;
			if (to < 100) frames += `${to}%{opacity:0}`;
		}
		// `step-end` holds each value until the next stop.
		return this.keyframes(content, frames, `opacity:${still ? 1 : 0}`, "step-end");
	}
	hide(content, from, to) {
		return this.show(content, [[0, from], [to, 100]], false);
	}
	/** Moves through [percent, x, y] stops, holding still between equal ones. */
	move(content, stops, still = stops.at(-1)) {
		const frames = stops.map(([at, x, y]) => `${at}%{transform:translate(${x}px,${y}px)}`).join("");
		return this.keyframes(content, frames, `transform:translate(${still[1]}px,${still[2]}px)`, "ease-in-out");
	}
	/**
	 * Types text by sliding a cover (in the background color) off it, one
	 * character at a time, with a cursor on the cover's leading edge.
	 */
	typed(content, x, y, width, height, chars, from, to, background, cursor = C.accent) {
		const id = `a${this.count++}`;
		this.css += `@keyframes ${id}{0%,${from}%{transform:translateX(0);animation-timing-function:steps(${chars})}${to}%,100%{transform:translateX(${width}px)}}.${id}{transform:translateX(${width}px);animation:${id} ${this.seconds}s linear infinite}`;
		const clip = `c${id}`;
		return `<clipPath id="${clip}"><rect x="${x}" y="${y}" width="${width + 4}" height="${height}"/></clipPath>${content}<g clip-path="url(#${clip})"><g class="${id}">${rect(x, y, width + 4, height, background)}${this.show(rect(x, y, 2, height, cursor, 'class="blink"'), [[from - 1, to + 1]])}</g></g>`;
	}
	/** Mouse pointer that travels between stops and flashes a ring on click. */
	pointer(stops, clicks) {
		const art = sprite(0, 0, POINTER, 2, { k: C.bg, w: C.ink });
		const ring = clicks.length
			? this.show(`<rect x="-7" y="-7" width="14" height="14" fill="none" stroke="${C.accent}" stroke-width="2"/>`, clicks.map((at) => [at, at + 2.5]))
			: "";
		return this.move(ring + art, stops);
	}
	write() {
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${esc(this.label)}"><title>${esc(this.label)}</title><style>text{font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",Menlo,monospace}.s{font-family:system-ui,-apple-system,"Segoe UI","Noto Sans Thai","Leelawadee UI","Hiragino Sans","Yu Gothic UI","Microsoft YaHei",sans-serif}@keyframes blink{50%{opacity:0}}.blink{animation:blink 1s step-end infinite}${this.css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>${this.body}</svg>\n`;
		writeFileSync(resolve(OUT, `${this.name}.svg`), svg);
		console.log(`${this.name}.svg ${(svg.length / 1024).toFixed(1)} KB`);
	}
}

/** Deterministic snow, so regenerating gives identical files. */
function snow(scene, count, size = 3) {
	scene.css += `@keyframes snow{to{transform:translate(18px,${scene.height + 20}px)}}.snow{animation:snow linear infinite}`;
	for (let i = 0; i < count; i++) {
		const x = (i * 197) % scene.width;
		const s = 2 + ((i * 7) % size);
		const seconds = 9 + ((i * 5) % 9);
		// Rest position for reduced motion; the wrapper keeps it out of the animation.
		scene.add(
			`<rect class="snow" x="${x}" y="-10" width="${s}" height="${s}" fill="#e8f1fb" opacity="${(0.3 + ((i * 11) % 40) / 100).toFixed(2)}" style="animation-duration:${seconds}s;animation-delay:-${((i * 37) % (seconds * 10)) / 10}s"/>`,
		);
	}
}

/** Card frame shared by the feature demos. */
function card(name, label, seconds, path) {
	const s = new Scene(name, 440, 250, label, seconds);
	s.add(box(1, 1, 438, 248, C.line, C.bg, 2), rect(2, 2, 436, 28, C.card), rect(2, 30, 436, 1, C.line));
	s.add(sprite(12, 10, HEART, 2, { r: C.primary }));
	if (path) s.add(text(36, 21, path, { fill: C.faint }));
	return s;
}

function hero() {
	const s = new Scene("hero", 880, 360, "WinTuner: forging digital interfaces and systems", 14);
	s.add(rect(0, 0, 880, 360, C.bg));
	for (let i = 0; i < 40; i++) s.add(rect((i * 223) % 880, (i * 71) % 230, 2, 2, C.faint, `opacity="${0.2 + (i % 4) * 0.12}"`));

	// Snowy hills and pines.
	const hill = (base, step, height, fill, seed) => {
		let d = `M0 360`;
		for (let x = 0; x < 880; x += step) {
			const y = Math.round((base - height * (Math.sin((x + seed) / 130) + Math.sin((x + seed) / 57) * 0.4)) / 4) * 4;
			d += `V${y}H${x + step}`;
		}
		return `<path d="${d}V360z" fill="${fill}" shape-rendering="crispEdges"/>`;
	};
	const pine = (x, y, px) =>
		sprite(x, y, ["....w....", "...wgd...", "..ggggd..", "...wgd...", "..wgggd..", ".gggggdd.", "..wgggd..", ".wggggdd.", "ggggggddd", "....t...."], px, { w: "#cfe0f2", g: "#1c3a4f", d: "#142a3b", t: "#2a2119" });
	s.add(hill(298, 8, 20, "#0e1522", 40));
	for (const [x, y, px] of [[22, 254, 5], [84, 272, 4], [760, 262, 5], [822, 246, 6], [716, 284, 4]]) s.add(pine(x, y, px));
	s.add(hill(326, 8, 13, "#1b2434", 300), hill(346, 8, 7, "#dfe7f2", 90));
	snow(s, 46);

	// Dialog box.
	const x = 130;
	s.add(rect(x + 8, 58, 620, 200, "#000", 'opacity=".6"'), box(x, 50, 620, 200, C.frame, C.card, 3));
	s.css += "@keyframes beat{0%,100%{transform:none}50%{transform:translateY(-3px)}}.beat{animation:beat 1.2s steps(2) infinite}";
	s.add(`<g class="beat">${sprite(x + 28, 40, HEART, 3, { r: C.primary })}</g>`);
	s.add(text(x + 36, 92, "* Thanatphong Tarin", { fill: C.accent, size: 14 }));
	const lines = [["FORGING DIGITAL", 110, C.ink, 4, 14], ["INTERFACES & SYSTEMS", 152, C.accent, 15, 28]];
	for (const [value, y, fill, from, to] of lines) {
		const width = value.length * 6 * 4;
		s.add(s.typed(pixels(x + 36, y, value, 4, fill), x + 36, y - 2, width, 32, value.length, from, to, C.card));
	}
	s.add(s.show(text(x + 36, 214, "Portfolio, resume, projects and writing.", { size: 14 }), [[31, 100]], true));
	s.add(s.show(text(x + 36, 234, "Next.js 16 / React 19 / Tailwind v4", { fill: C.faint, size: 12 }), [[34, 100]], true));
	s.add(s.show(`<g class="blink">${sprite(x + 586, 226, ["aaaaa", ".aaa.", "..a.."], 3, { a: C.accent })}</g>`, [[38, 100]], true));
	s.write();
}

function visit() {
	const s = new Scene("visit", 320, 56, "Visit thanatphong.is-a.dev", 3);
	s.add(rect(4, 4, 316, 52, "#000", 'opacity=".55"'), box(1.5, 1.5, 313, 49, C.frame, C.text, 3));
	s.css += "@keyframes nudge{50%{transform:translateX(4px)}}.nudge{animation:nudge .9s steps(2) infinite}";
	s.add(`<g class="nudge">${sprite(20, 15, ["k...", "kk..", "kkk.", "kkkk", "kkk.", "kk..", "k..."], 3, { k: C.bg })}</g>`);
	s.add(pixels(50, 15, "VISIT THE SITE", 3, C.bg));
	s.write();
}

function languages() {
	const s = card("languages", "Switching the site between English, Thai, Japanese and Chinese through the URL prefix", 12);
	const copy = [
		["en", "EN", "Forging digital", "interfaces & systems"],
		["th", "TH", "กำลัง", "สร้างสรรค์ระบบ"],
		["ja", "JA", ...JA],
		["zh", "ZH", ...ZH],
	];
	s.add(text(36, 21, "thanatphong.is-a.dev/", { fill: C.faint }));
	copy.forEach(([code, label, lead, accent], i) => {
		const range = [[i * 25, (i + 1) * 25]];
		const px = 28 + i * 98;
		s.add(box(px, 186, 90, 34));
		s.add(text(px + 45, 208, label, { anchor: "middle", size: 13 }));
		s.add(
			s.show(
				rect(px, 186, 90, 34, C.text) +
					text(px + 45, 208, label, { anchor: "middle", size: 13, fill: C.bg, weight: 700 }) +
					text(36 + 21 * 7.2, 21, code, { fill: C.accent, weight: 700 }) +
					text(28, 92, lead, { fill: C.ink, size: 27, weight: 600, sans: true }) +
					text(28, 132, accent, { fill: C.accent, size: 27, weight: 600, sans: true }),
				range,
				i === 0,
			),
		);
	});
	const at = (i) => [28 + i * 98 + 58, 206];
	s.add(
		s.pointer(
			[[0, ...at(0)], [16, ...at(0)], [23, ...at(1)], [41, ...at(1)], [48, ...at(2)], [66, ...at(2)], [73, ...at(3)], [91, ...at(3)], [98, ...at(0)], [100, ...at(0)]],
			[24, 49, 74],
		),
	);
	s.write();
}

function palette() {
	const s = card("palette", "Pressing Ctrl K opens the command palette, typing resume finds the resume page", 9, "command palette");
	for (let i = 0; i < 5; i++) s.add(rect(28, 56 + i * 34, [250, 340, 300, 360, 210][i], 10, C.raised));
	const key = (x, w, label) => box(x, 112, w, 38, C.frame, C.card, 2) + text(x + w / 2, 136, label, { anchor: "middle", fill: C.ink, size: 15, weight: 700 });
	s.add(s.show(key(146, 74, "Ctrl") + text(230, 137, "+", { fill: C.faint, size: 16 }) + key(248, 46, "K"), [[3, 14]]));
	s.add(s.show(rect(146, 112, 74, 38, C.accent, 'opacity=".35"') + rect(248, 112, 46, 38, C.accent, 'opacity=".35"'), [[10, 14]]));

	const rows = [["Home", "Landing page"], ["Resume", "CV, education & experience"], ["Projects", "Open source work"], ["Blog", "Writing"]];
	const row = ([title, sub], y, active) =>
		(active ? rect(48, y, 344, 34, C.raised) + rect(48, y, 3, 34, C.accent) : "") +
		text(64, y + 22, title, { fill: active ? C.ink : C.text, size: 13, weight: 600 }) +
		text(146, y + 22, sub, { fill: C.faint, size: 12 });
	const panel =
		rect(2, 31, 436, 217, "#000", 'opacity=".6"') + box(44, 46, 352, 190, C.frame, C.card, 2) + rect(45, 86, 350, 1, C.line) +
		s.typed(text(64, 71, "resume", { fill: C.ink, size: 14 }), 63, 57, 54, 20, 6, 28, 44, C.card);
	s.add(
		s.show(
			panel +
				s.show(rows.map((r, i) => row(r, 92 + i * 35, i === 0)).join(""), [[14, 38]]) +
				s.show(row(rows[1], 92, true) + text(378, 114, "Enter", { anchor: "end", fill: C.accent, size: 11 }), [[38, 100]], true),
			[[14, 88]],
			true,
		),
	);
	s.write();
}

function projects() {
	const s = card("projects", "Searching the project list for boot narrows it to three repositories", 10, "/projects");
	s.add(text(28, 56, "/", { fill: C.faint, size: 14 }), rect(28, 66, 384, 1, C.line));
	s.add(s.hide(text(44, 56, "Search projects...", { fill: C.faint, size: 13 }), 14, 90));
	s.add(s.show(s.typed(text(44, 56, "boot", { fill: C.ink, size: 13 }), 43, 43, 34, 18, 4, 16, 30, C.bg), [[14, 90]], true));
	const names = ["AutoOS", "sample-boot-3tier", "DotDoctor", "sample-boot-microservice", "ClassMate-AI", "sample-boot-pubsub"];
	let kept = 0;
	names.forEach((name, i) => {
		const y = 78 + i * 27;
		const line = rect(28, y + 24, 384, 1, C.raised) + rect(28, y + 8, 8, 8, C.primary) + text(48, y + 16, name, { fill: C.text, size: 13 });
		if (!name.includes("boot")) {
			s.add(s.hide(line, 32, 90));
			return;
		}
		const offset = 78 + kept++ * 27 - y;
		s.add(s.move(line, [[0, 0, 0], [33, 0, 0], [40, 0, offset], [90, 0, offset], [96, 0, 0], [100, 0, 0]], [0, 0, offset]));
	});
	s.write();
}

function contributions() {
	const s = card("contributions", "The GitHub contribution calendar filling in", 9, "github contributions");
	const shades = [C.raised, "#1d3a57", "#2f6a9c", "#5aa5df", C.accent];
	for (let week = 0; week < 27; week++) {
		let cells = "";
		for (let day = 0; day < 7; day++) {
			// Decorative pattern, not real data.
			const n = (week * 13 + day * 29 + week * day * 7) % 17;
			const level = n < 5 ? 0 : n < 9 ? 1 : n < 12 ? 2 : n < 15 ? 3 : 4;
			s.add(rect(28 + week * 14.3, 72 + day * 16, 11, 12, shades[0]));
			if (level) cells += rect(28 + week * 14.3, 72 + day * 16, 11, 12, shades[level]);
		}
		s.add(s.show(cells, [[4 + week * 2, 95]], true));
	}
	s.add(rect(28, 48, 8, 8, C.accent, 'class="blink"'), text(44, 57, "live", { fill: C.accent, size: 12 }));
	s.add(text(28, 216, "less", { fill: C.faint, size: 11 }), ...shades.map((c, i) => rect(62 + i * 15, 206, 11, 12, c)), text(142, 216, "more", { fill: C.faint, size: 11 }));
	s.write();
}

function resume() {
	const s = card("resume", "Opening the resume with print=true feeds a page out of a printer", 9);
	s.add(text(36, 21, "/introduction", { fill: C.faint }));
	s.add(s.typed(text(129.6, 21, "?print=true", { fill: C.accent }), 129, 8, 82, 17, 11, 4, 20, C.card));
	const page =
		rect(0, 0, 150, 176, "#f6f8fb") + rect(14, 14, 30, 34, "#9fb0c9") + pixels(54, 18, "RESUME", 2, "#05060a") + rect(54, 38, 74, 4, "#9fb0c9") +
		[62, 74, 86].map((y, i) => rect(14, y, [122, 110, 118][i], 4, "#c5cfdd")).join("") + rect(14, 102, 50, 6, "#05060a") +
		[116, 128, 140, 152].map((y, i) => rect(14, y, [116, 122, 96, 108][i], 4, "#c5cfdd")).join("");
	s.add('<clipPath id="slot"><rect x="130" y="92" width="180" height="156"/></clipPath>');
	s.add(`<g clip-path="url(#slot)"><g transform="translate(145 92)">${s.keyframes(page, "0%,26%{transform:translateY(-180px);animation-timing-function:steps(14)}62%,90%{transform:translateY(6px)}97%,100%{transform:translateY(160px)}", "transform:translateY(6px)")}</g></g>`);
	s.add(box(100, 50, 240, 44, C.frame, C.raised, 2), rect(130, 88, 180, 5, C.bg), rect(116, 64, 40, 6, C.line));
	s.add(rect(314, 64, 10, 10, C.line), s.show(rect(314, 64, 10, 10, C.accent, 'class="blink"'), [[22, 64]]));
	s.write();
}

function konami() {
	const s = card("konami", "Entering the Konami code unlocks party mode with falling characters", 9, "psst...");
	const keys = ["u", "u", "d", "d", "l", "r", "l", "r", "B", "A"];
	const turn = { u: 0, r: 90, d: 180, l: 270 };
	const glyph = (key, cx, cy, fill) =>
		key in turn
			? `<g transform="rotate(${turn[key]} ${cx} ${cy})">${sprite(cx - 7, cy - 7, ["...k...", "..kkk..", ".kkkkk.", "...k...", "...k...", "...k...", "...k..."], 2, { k: fill })}</g>`
			: pixels(cx - 5, cy - 7, key, 2, fill);
	keys.forEach((key, i) => {
		const x = 26 + i * 39.5;
		s.add(box(x, 118, 32, 34, C.line), glyph(key, x + 16, 135, C.muted));
		s.add(s.show(rect(x, 118, 32, 34, C.accent) + glyph(key, x + 16, 135, C.bg), [[6 + i * 4, 50]]));
	});
	s.css += "@keyframes rain{from{transform:translateY(-150px)}to{transform:translateY(230px)}}.rain{animation:rain linear infinite}";
	const chars = "01<>/;:*+=[]{}#";
	let rain = "";
	for (let i = 0; i < 24; i++) {
		const column = Array.from({ length: 8 }, (_, j) => `<text x="${12 + i * 18}" y="${j * 16}" fill="${j === 7 ? "#c8f4ff" : "#7fc8e0"}" font-size="14" opacity="${((j + 2) / 9).toFixed(2)}">${esc(chars[(i * 7 + j * 5) % chars.length])}</text>`).join("");
		rain += `<g class="rain" style="animation-duration:${1.6 + ((i * 7) % 10) / 6}s;animation-delay:-${((i * 11) % 20) / 10}s">${column}</g>`;
	}
	s.add('<clipPath id="screen"><rect x="2" y="31" width="436" height="217"/></clipPath>');
	const label = "PARTY MODE!";
	const width = pixelWidth(label, 4);
	s.add(
		s.show(
			`<g clip-path="url(#screen)">${rect(2, 31, 436, 217, C.bg)}${rain}</g>` +
				box(220 - width / 2 - 24, 104, width + 48, 72, C.frame, C.card, 2) + pixels(220 - width / 2, 118, label, 4, C.ink) +
				text(220, 164, "30 lives added", { anchor: "middle", size: 12 }),
			[[50, 96]],
			true,
		),
	);
	s.write();
}

const JA = ["今、", "インターフェースとシステム"];
const ZH = ["正在", "构建界面与系统"];

mkdirSync(OUT, { recursive: true });
for (const draw of [hero, visit, languages, palette, projects, contributions, resume, konami]) draw();
