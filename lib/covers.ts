import { img } from "./images";

/** Pixel pictures in public/art/, drawn by scripts/generate-site-art.mjs. */
const art = (name: string) => `/art/${name}.svg`;

const POST_ART: Record<string, string> = {
	"mcp-protocol-llm-applications": "graph",
	"nextjs-16-tailwind-v4-migration": "window",
	"self-hosting-llms-fastapi": "server",
	"rust-wasm-performance": "gear",
	"design-tokens-system": "swatches",
	"lti-learning-platforms-integration": "cap",
};
const OTHER_POSTS = ["book", "mug", "bulb", "laptop", "lamp", "chart"];

const PROJECT_IMAGES: Record<string, string> = {
	AutoOS: img("/autoos-hero.png"),
	SynToolkit: img("/syntoolkit-hero.png"),
	SynergyOS: img("/synergyos-hero.jpg"),
	"ClassMate-AI": "/projects/classmate-ai.webp",
	"group-deploy-project": "/projects/group-deploy-project.webp",
	"AEGIS-1-Terminal-Twine-game": art("gamepad"),
	DotDoctor: art("terminal"),
	CV: art("window"),
	ProjectPruta: art("map"),
	roomy: art("server"),
	"linux-vs-windows-latency": art("chart"),
};
const OTHER_PROJECTS = ["box", "laptop", "server", "terminal", "gear", "window", "graph", "robot"];

/** The same name always gets the same picture. */
function pick(names: string[], key: string): string {
	let hash = 0;
	for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return names[hash % names.length];
}

export const postCover = (slug: string) => art(POST_ART[slug] ?? pick(OTHER_POSTS, slug));
export const projectCover = (title: string) =>
	PROJECT_IMAGES[title] ?? art(pick(OTHER_PROJECTS, title));
