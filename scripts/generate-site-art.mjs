/**
 * Draw the site's pixel illustrations: covers for blog posts and projects that
 * have no picture of their own, and the Muanjai scene.
 *
 * Run: node scripts/generate-site-art.mjs
 *
 * Writes SVG files to public/art/. Names are listed in lib/covers.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { C, hill, pine, rect, sprite } from "./pixel-art.mjs";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../public/art");
const W = 320;
const H = 200;

const INK = {
	w: "#eef2f8", a: C.accent, p: C.primary, b: "#3d7fe0", y: "#ffd75e", o: "#e8a33d", r: "#d8433b",
	g: "#2f9e5b", d: "#263349", k: "#0b0f16", s: C.muted, m: "#4b5f7d", n: "#6b4527", t: "#a06a3c",
};
const SKIES = [["#0a1226", "#101c38"], ["#0f1130", "#1a1c46"], ["#08191f", "#0f2a33"]];

/** Snowy night with stars, a moon and pines. */
function scene(index) {
	const [high, low] = SKIES[index % SKIES.length];
	let svg = rect(0, 0, W, H, high) + rect(0, 88, W, H - 88, low);
	for (let i = 0; i < 26; i++) svg += rect((i * 73 + index * 41) % W, (i * 37 + index * 17) % 120, 2, 2, "#e8f1fb", `opacity="${0.25 + (i % 4) * 0.15}"`);
	const moon = index % 2 ? 262 : 34;
	svg += rect(moon, 22, 20, 12, "#dfe7f2") + rect(moon + 4, 18, 12, 20, "#dfe7f2");
	svg += hill(150, 4, 14, "#16233d", 40 + index * 60, W, H);
	svg += pine(14 + (index * 23) % 40, 122, 4) + pine(268 - (index * 19) % 30, 118, 4) + pine(236 + (index * 11) % 20, 138, 3);
	return svg + hill(172, 4, 8, "#2b3d5c", 200 + index * 45, W, H) + hill(188, 4, 5, "#dfe7f2", 90 + index * 70, W, H);
}
const file = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges">${body}</svg>\n`;

/** One character per pixel, "." is transparent. */
const COVERS = {
	graph: ["..pppp......aaaa..", ".pppppp....aaaaaa.", ".ppwwpp....aawwaa.", ".ppwwppyyyyaawwaa.", ".pppppp....aaaaaa.", "..pppp......aaaa..", "....s........s....", "....s........s....", "....s..gggg..s....", "....sssggggsss....", ".......gwwg.......", ".......gwwg.......", ".......gggg......."],
	window: ["ssssssssssssssssss", "srrsyysggsssssssss", "ssssssssssssssssss", "skkkkkkkkkkkkkkkks", "skpppppkkaaaaaakks", "skkkkkkkkaaaaaakks", "skwwwwwwkaaaaaakks", "skkkkkkkkaaaaaakks", "skwwwwkkkkkkkkkkks", "skkkkkkkkwwwwwwkks", "skyyyyykkwwwwkkkks", "skkkkkkkkkkkkkkkks", "ssssssssssssssssss"],
	server: ["ssssssssssssssss", "skkkkkkkkkkkkkks", "skmmmmmmkkkgkaks", "skkkkkkkkkkkkkks", "ssssssssssssssss", "skkkkkkkkkkkkkks", "skmmmmmmkkkgkyks", "skkkkkkkkkkkkkks", "ssssssssssssssss", "skkkkkkkkkkkkkks", "skmmmmmmkkkrkaks", "skkkkkkkkkkkkkks", "ssssssssssssssss", "..mm........mm.."],
	gear: ["......oooo......", "..oo..oooo..oo..", ".oooooooooooooo.", ".oooooooooooooo.", "..oooookkooooo..", "..ooookkkkoooo..", "oooookkkkkkooooo", "oooookkkkkkooooo", "..ooookkkkoooo..", "..oooookkooooo..", ".oooooooooooooo.", ".oooooooooooooo.", "..oo..oooo..oo..", "......oooo......"],
	swatches: ["rrrrr.yyyyy.ggggg", "rrrrr.yyyyy.ggggg", "rrrrr.yyyyy.ggggg", "rrrrr.yyyyy.ggggg", ".................", "ppppp.aaaaa.bbbbb", "ppppp.aaaaa.bbbbb", "ppppp.aaaaa.bbbbb", "ppppp.aaaaa.bbbbb", ".................", "wwwww.sssss.mmmmm", "wwwww.sssss.mmmmm", "wwwww.sssss.mmmmm", "wwwww.sssss.mmmmm"],
	cap: ["........bb........", "......bbbbbb......", "....bbbbbbbbbb....", "..bbbbbbbbbbbbbb..", "bbbbbbbbbbbbbbbbbb", "..bbbbbbbbbbbbbby.", "....bbbbbbbbbb..y.", "...ddbbbbbbbdd..y.", "...dddbbbbbddd..y.", "...ddddbbbdddd..y.", "...ddddddddddd.yyy", "....ddddddddd..yyy", "......ddddd....y.y"],
	book: ["..rrrrrrr.rrrrrrr..", ".rwwwwwwwrwwwwwwwr.", ".rwsssswwrwwsssswr.", ".rwwwwwwwrwwwwwwwr.", ".rwssssswrwssssswr.", ".rwwwwwwwrwwwwwwwr.", ".rwsssswwrwssssswr.", ".rwwwwwwwrwwwwwwwr.", ".rwssssswrwssswwwr.", ".rwwwwwwwrwwwwwwwr.", ".rrrrrrrwrwrrrrrrr.", "........rrr........"],
	mug: ["....w...w...w.....", ".....w...w...w....", "....w...w...w.....", "..................", ".aaaaaaaaaaaaa....", ".annnnnnnnnnnaaaa.", ".aaaaaaaaaaaaa..a.", ".aaawwaaawwaaa..a.", ".aawwwwwwwwwaa..a.", ".aaawwwwwwwaaaaaa.", ".aaaaawwwaaaaa....", ".aaaaaawaaaaaa....", "..aaaaaaaaaaa.....", "...aaaaaaaaa......"],
	lamp: [".....gggggg.......", "....gggggggg......", "...gggggggggg.....", "..gggggggggggg....", ".gggggggggggggg...", "...yyyyyyyyyy.....", ".....yyyyyy.......", ".......t..........", ".......t..........", ".......t....rrrrr.", ".......t....wwwww.", ".......t...bbbbbb.", "....ttttttt.wwwww.", "tttttttttttttttttt"],
	laptop: ["..ssssssssssssss..", "..skkkkkkkkkkkks..", "..skggkppppkkkks..", "..skkkkkkkkkkkks..", "..skkkyyyykaakks..", "..skkkkkkkkkkkks..", "..skkkppkwwwwkks..", "..skkkkkkkkkkkks..", "..skggkkkkkkkkks..", "..ssssssssssssss..", ".mmmmmmmmmmmmmmmm.", "mmmmmmmddddmmmmmmm", "ssssssssssssssssss"],
	chart: ["s................", "s.............yy.", "s............yyy.", "s..........yy....", "s........yy..aaa.", "s......yy....aaa.", "s...yyy..ppp.aaa.", "s.yy.....ppp.aaa.", "s....bbb.ppp.aaa.", "s....bbb.ppp.aaa.", "s.mmmbbb.ppp.aaa.", "s.mmmbbb.ppp.aaa.", "sssssssssssssssss"],
	terminal: ["mmmmmmmmmmmmmmmmmm", "mkkkkkkkkkkkkkkkkm", "mkgkkkkkkkkkkkkkkm", "mkkgkkwwwwwkkkkkkm", "mkgkkkkkkkkkkkkkkm", "mkkkkkkkkkkkkkkkkm", "mkaaaaakaaakkkkkkm", "mkkkkkkkkkkkkkkkkm", "mkgkkkkkkkkkkkkkkm", "mkkgkkyyykkkkkkkkm", "mkgkkkkkkkkkkkkkkm", "mkkkkkkkkkkkkkkkkm", "mmmmmmmmmmmmmmmmmm"],
	box: [".......oooo.......", ".....oooooooo.....", "...oooooyyooooo...", ".ooooooyyyyooooooo", ".tooooooyyoooooot.", ".tttoooooooooottt.", ".tttttooooootttttt", ".ttttttttoottttttt", ".ttttttttnnnnnnnn.", ".ttttttttnnnnnnnn.", ".ttttttttnnnnnnnn.", "..tttttttnnnnnnn..", "....tttttnnnnn....", "......tttnnn......"],
	robot: ["........rr........", "........ss........", "...ssssssssssss...", "..ssssssssssssss..", "..sskkkkkkkkkkss..", "psskkaakkkkaakkssp", "psskkaakkkkaakkssp", "psskkkkkkkkkkkkssp", "..sskkwwwwwwkkss..", "..ssssssssssssss..", "...ssssssssssss...", ".....mmmmmmmm.....", "...pppppppppppp...", "...ppppyyyypppp..."],
	gamepad: ["...bbbb....bbbb...", "..bbbbbbbbbbbbbb..", ".bbbwbbbbbbbbrbbb.", ".bbwwwbbbbbbybgbb.", "bbbbwbbbssbbbabbbb", "bbbbbbbbbbbbbbbbbb", "bbbbbbbbbbbbbbbbbb", "bbbbbdd....ddbbbbb", "bbbb..........bbbb", "bbb............bbb", ".b..............b."],
	map: ["gggggg.......rrrr..", "gggggww.....rrrrrr.", "ggggwwgg....rrwwrr.", "gggwwggggb..rrwwrr.", "ggwwgggbbb..rrrrrr.", "gwwgggbbbb...rrrr..", "wwgggbbbbbg...rr...", "wggggbbbbggwwwrrw..", "gggggbbbggwwwwwwww.", "gggggggggwwggggwwww", "ggygggggwwgggggggww", "gyyygggwwggggyggggw", "ggyggggwwgggyyygggg", "gggggggwwggggyggggg"],
	bulb: [".....yyyyyy.....", "...yyyyyyyyyy...", "..yywwyyyyyyyy..", "..ywwyyyyyyyyy..", "..ywyyyyyyyyyy..", "..yyyyyyyyyyyy..", "...yyyoooyyyy...", "....yyyoyyyy....", ".....yyoyyy.....", ".....ssssss.....", ".....mmmmmm.....", ".....ssssss.....", "......mmmm......"],
};

const HOTEL = [
	"...........rrrrrrrr...........",
	".........rrrrrrrrrrrr.........",
	".......rrrrrrrrrrrrrrrr.......",
	".....rrrrrrrrrrrrrrrrrrrr.....",
	"...rrrrrrrrrrrrrrrrrrrrrrrr...",
	".wwwwwwwwwwwwwwwwwwwwwwwwwwww.",
	"..tttttttttttttttttttttttttt..",
	"..ttyyyytttyyyyyytttyyyytttt..",
	"..ttyyyytttyyyyyytttyyyytttt..",
	"..ttnnnntttnnnnnntttnnnntttt..",
	"..ttyyyytttyyyyyytttyyyytttt..",
	"..tttttttttttttttttttttttttt..",
	"..tttttttttttttttttttttttttt..",
	"..ttyyyytttnnnnnntttyyyytttt..",
	"..ttyyyytttnnnnnntttyyyytttt..",
	"..ttnnnntttnnnnyntttnnnntttt..",
	"..ttyyyytttnnnnnntttyyyytttt..",
	"..tttttttttnnnnnnttttttttttt..",
	"..tttttttttnnnnnnttttttttttt..",
	"wwwwwwwwwwwwwwwwwwwwwwwwwwwwww",
];
const DOCUMENT = [
	"wwwwwwwwwww...",
	"wwwwwwwwwwww..",
	"wwbbbbwwwwwww.",
	"wwwwwwwwwwwwww",
	"wwssssssssssww",
	"wwwwwwwwwwwwww",
	"wwssssssssswww",
	"wwwwwwwwwwwwww",
	"wwssssssswwwww",
	"wwwwwwwwwwwwww",
	"wwwwwwwwwyyyww",
	"wwwwwwwwyyyyyw",
	"wwwwwwwwyyyyyw",
	"wwwwwwwwwyyyww",
	"wwwwwwwwwryrww",
	"wwwwwwwwwrwrww",
];
const BELL = ["....yy....", "...yyyy...", "..yyyyyy..", "..yyyyyy..", "..yyyyyy..", ".yyyyyyyy.", "yyyyyyyyyy", "....oo...."];
const CHECK = [".......gg", "......ggg", "gg...ggg.", "ggg.ggg..", ".ggggg...", "..ggg....", "...g....."];

/** A guesthouse at night; a chat bubble brings its license, checked, with a reminder. */
function muanjai() {
	const bubble = (x, y, w, h, tail) =>
		rect(x, y + 4, w, h - 8, "#dfe7f2") + rect(x + 4, y, w - 8, h, "#dfe7f2") + rect(x + 4, y + 4, w - 8, h - 8, "#14203a") +
		rect(tail, y + h, 12, 4, "#dfe7f2") + rect(tail, y + h + 4, 8, 4, "#dfe7f2") + rect(tail, y + h + 8, 4, 4, "#dfe7f2");
	return (
		scene(0) +
		sprite(24, 96, HOTEL, 4, INK) +
		bubble(166, 28, 130, 92, 178) + sprite(180, 42, DOCUMENT, 4, INK) + sprite(248, 48, CHECK, 4, INK) + sprite(248, 86, BELL, 2.8, INK) +
		rect(0, 176, W, 24, "#dfe7f2") + pine(226, 136, 5) + pine(274, 146, 4)
	);
}

mkdirSync(OUT, { recursive: true });
const files = { muanjai: muanjai() };
Object.entries(COVERS).forEach(([name, rows], index) => {
	const px = 7;
	const width = Math.max(...rows.map((row) => row.length));
	if (rows.some((row) => row.length !== width)) throw new Error(`Uneven rows in "${name}"`);
	files[name] = scene(index) + sprite(Math.round((W - width * px) / 2), Math.round((H - rows.length * px) / 2) - 4, rows, px, INK);
});
for (const [name, body] of Object.entries(files)) writeFileSync(resolve(OUT, `${name}.svg`), file(body));
console.log(`${Object.keys(files).length} pictures in public/art, ${Math.round(Object.values(files).join("").length / 1024)} KB`);
