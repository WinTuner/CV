/**
 * Shared drawing helpers for the generated images: the site's dark palette, a
 * bitmap font, and the snowy scenery. Everything returns SVG markup.
 */

// Dark tokens from app/globals.css.
export const C = {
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

// 5x7 bitmap font, one byte per column, lowest bit on top. Many letters are
// identical to glcdfont.c in the Adafruit GFX Library (BSD, Copyright (c) 2012
// Adafruit Industries); the license is in docs/images/readme/NOTICE.md.
const FONT = Object.fromEntries(
	`A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901
	G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040
	M7F020C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946
	S4649494931 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463
	Y0708700807 Z6151494543 03E5149453E 100427F4000 24261514946 32141454B31
	41814127F10 52745454539 63C4A494930 70171090503 83649494936 9064949291E
	&3649552250 .0060600000 /2010080402 -0808080808 +08083E0808 !00005F0000
		:0036360000 ,0050300000 *14083E0814`
		.split(/\s+/)
		.map((entry) => [entry[0], entry.slice(1).match(/../g).map((byte) => parseInt(byte, 16))]),
);

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const rect = (x, y, w, h, fill, extra = "") =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

/** Pixel text; `px` is the size of one pixel. */
export function pixels(x, y, value, px, fill = C.ink) {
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
export const pixelWidth = (value, px) => (value.length * 6 - 1) * px;

/** Pixel art from rows of palette characters. */
export function sprite(x, y, rows, px, colors) {
	return rows
		.flatMap((row, r) =>
			[...row.matchAll(/([^.])\1*/g)].map((m) =>
				rect(x + m.index * px, y + r * px, m[0].length * px, px, colors[m[1]], 'shape-rendering="crispEdges"'),
			),
		)
		.join("");
}
export const HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];

/** Stepped snow hill filling the picture from `base` down. */
export const hill = (base, step, height, fill, seed, width = 880, bottom = 360) => {
	let d = `M0 ${bottom}`;
	for (let x = 0; x < width; x += step) {
		const y = Math.round((base - height * (Math.sin((x + seed) / 130) + Math.sin((x + seed) / 57) * 0.4)) / 4) * 4;
		d += `V${y}H${x + step}`;
	}
	return `<path d="${d}V${bottom}z" fill="${fill}" shape-rendering="crispEdges"/>`;
};

/** Snowy pine, 9x10 pixels. */
export const pine = (x, y, px) =>
	sprite(x, y, ["....w....", "...wgd...", "..ggggd..", "...wgd...", "..wgggd..", ".gggggdd.", "..wgggd..", ".wggggdd.", "ggggggddd", "....t...."], px, { w: "#cfe0f2", g: "#1c3a4f", d: "#142a3b", t: "#2a2119" });
