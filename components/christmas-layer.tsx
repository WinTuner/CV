/**
 * Seasonal decoration on top of the year-round <Snowfield />: a pixel tree with
 * twinkling lights in the corner and Santa's sleigh crossing the sky. Purely
 * decorative, server-rendered, and animated in CSS only (see globals.css).
 */

/** Nov 1 through Jan 6. */
export function isChristmasWindow(now: Date) {
	const month = now.getMonth();
	return month >= 10 || (month === 0 && now.getDate() <= 6);
}

const COLORS: Record<string, string> = {
	Y: "#ffd75e", // star, gold trim
	L: "#2f9e5b", // tree, lit side
	G: "#1f7a45", // tree
	D: "#14532f", // tree, shaded side
	W: "#eef2f8", // snow, fur
	T: "#6b4527", // trunk, sack
	R: "#d8433b",
	M: "#8f1d1d", // dark red
	B: "#3d7fe0",
	E: "#2f9e5b",
	N: "#a06a3c", // reindeer
	K: "#5d3a20", // antlers, hooves
	S: "#f1c7a0", // skin
};

// One character per pixel, "." is transparent.
const TREE = [
	"............Y............",
	"...........YYY...........",
	".........YYYYYYY.........",
	"..........YYYYY..........",
	"..........YYGYY..........",
	"...........LGD...........",
	"..........LGGGD..........",
	".........WLGGGDW.........",
	"........WLGGGGDDW........",
	"..........LGGGD..........",
	".........LLGGGDD.........",
	"........LLGGGGGDD........",
	".......WLGGGGGGGDW.......",
	"......WWLGGGGGGDDWW......",
	".........LGGGGGD.........",
	"........LLGGGGGDD........",
	".......LLGGGGGGGDD.......",
	"......LLGGGGGGGGGDD......",
	".....WLGGGGGGGGGGGDW.....",
	"....WWLGGGGGGGGGGDDWW....",
	".......LLGGGGGGGDD.......",
	"......LLGGGGGGGGGDD......",
	".....LLGGGGGGGGGGGDD.....",
	"....LLGGGGGGGGGGGGGDD....",
	"...WLGGGGGGGGGGGGGGGDW...",
	"..WWLGGGGGGGGGGGGGGDDWW..",
	"...........TTT...........",
	".RRYRR.....TTT....BBYBB..",
	".YYYYY.EEYEETT....YYYYY..",
	".RRYRR.YYYYYTT....BBYBB..",
	"WRRYRRWEEYEEWWWWWWBBYBBWW",
];

// x, y, color, twinkle group
const LIGHTS: [number, number, string, number][] = [
	[12, 7, "R", 0],
	[10, 11, "B", 1],
	[14, 12, "Y", 2],
	[9, 16, "Y", 0],
	[12, 17, "R", 2],
	[16, 18, "B", 1],
	[7, 22, "R", 1],
	[11, 23, "B", 0],
	[15, 22, "Y", 2],
	[18, 24, "R", 0],
	[6, 24, "Y", 2],
];

const SLEIGH = [
	"........RR...........................................",
	".......RRRR..........................................",
	"......WWWWW..............K.K..............K.K........",
	".....W..SSS..............KKK..............KKK........",
	"..TTT..WWWS...............NNN..............NNN.......",
	".TTTTT.RWWW...............NNNR.............NNNR......",
	".TTTTTRRRRRRW.....YYYYYYYYNNYYYYYYYYYYYYYYYNN........",
	"RTTTTTRRRRR...R.YY..WNNNNNNN.........WNNNNNNN........",
	"RRRRRRRRRRRRRRRY.....NNNNNNN..........NNNNNNN........",
	".RRRRRRRRRRRRRR......NNNNNN...........NNNNNN.........",
	".MMMMMMMMMMMMM.......................................",
	"...Y......Y..........................................",
	".YYYYYYYYYYYYYYY.....................................",
];

// Two gallop frames, swapped by CSS.
const LEGS = [
	[
		"N....N...........N....N",
		"K.....K..........K.....K",
	],
	[
		".N..N.............N..N.",
		"..KK...............KK...",
	],
];

/** One path per color, with horizontal runs merged, keeps the markup small. */
function Sprite({ rows, x = 0, y = 0 }: { rows: string[]; x?: number; y?: number }) {
	const paths: Record<string, string> = {};
	rows.forEach((row, rowIndex) => {
		for (const { 0: run, index } of row.matchAll(/([A-Z])\1*/g)) {
			paths[run[0]] =
				`${paths[run[0]] ?? ""}M${x + index} ${y + rowIndex}h${run.length}v1h-${run.length}z`;
		}
	});
	return Object.entries(paths).map(([color, d]) => (
		<path key={color} d={d} fill={COLORS[color]} />
	));
}

export function ChristmasLayer() {
	return (
		<div aria-hidden="true" className="christmas print:hidden">
			<svg
				className="christmas-sleigh"
				viewBox="0 0 53 13"
				shapeRendering="crispEdges"
			>
				<Sprite rows={SLEIGH} />
				{LEGS.map((rows, frame) => (
					<g key={frame} className="christmas-legs">
						<Sprite rows={rows} x={21} y={10} />
					</g>
				))}
			</svg>
			<svg
				className="christmas-tree"
				viewBox="0 0 25 31"
				shapeRendering="crispEdges"
			>
				<Sprite rows={TREE} />
				{LIGHTS.map(([x, y, color, group]) => (
					<rect
						key={`${x}-${y}`}
						className="christmas-light"
						x={x}
						y={y}
						width="1"
						height="1"
						fill={COLORS[color]}
						style={{ animationDelay: `${-group * 0.8}s` }}
					/>
				))}
			</svg>
		</div>
	);
}
