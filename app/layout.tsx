import type React from "react";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { IBM_Plex_Mono, IBM_Plex_Sans_Thai, Press_Start_2P, VT323 } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/language-provider";
import { RouteProgress } from "@/components/route-progress";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollProgress } from "@/components/scroll-progress";
import { BackToTop } from "@/components/back-to-top";
import { EasterEgg } from "@/components/easter-egg";
import { ChristmasLayer, isChristmasWindow } from "@/components/christmas-layer";
import { Snowfield } from "@/components/snowfield";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { absoluteImg, CLOUDINARY_CLOUD_NAME } from "@/lib/images";
import { getRequestLocale, localeAlternates } from "@/lib/seo";

const SKIP_LINK_LABEL = {
	en: "Skip to content",
	th: "ข้ามไปที่เนื้อหา",
	ja: "本文へスキップ",
	zh: "跳到主要内容",
} as const;

// Snowdin pair: an 8-bit display face for Latin, a pixel Thai face for Thai
// headings, and a sturdy Thai sans for everything else.
const pressStart = Press_Start_2P({
	subsets: ["latin"],
	variable: "--font-press-start",
	weight: "400",
	display: "swap",
});
// ThaiThai (OFL, GGBotNet): pixel Thai that keeps stacked marks intact.
const pixelThai = localFont({
	src: "./fonts/thaithai-pixel.woff2",
	variable: "--font-pixel-thai",
	weight: "400",
	display: "swap",
});
const plexThai = IBM_Plex_Sans_Thai({
	subsets: ["thai", "latin"],
	variable: "--font-plex-thai",
	weight: ["400", "500", "600"],
	display: "swap",
});
const plexMono = IBM_Plex_Mono({
	subsets: ["latin"],
	variable: "--font-plex-mono",
	weight: ["400", "500"],
	display: "swap",
});
const vt323 = VT323({
	subsets: ["latin"],
	variable: "--font-vt323",
	weight: "400",
	display: "swap",
});

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
	// Color the mobile browser chrome (address bar) to match each theme.
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#f4f2ec" },
		{ media: "(prefers-color-scheme: dark)", color: "#05060a" },
	],
};

const baseMetadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		default: "WinTuner — Thanatphong Tarin's Digital Laboratory",
		template: "%s | WinTuner",
	},
	description:
		"A digital workshop where code meets curiosity. Experiments, prototypes, and open-source artifacts by Thanatphong Tarin.",

	// Search-console ownership tokens (public by nature — rendered as
	// <meta name="google-site-verification"> / msvalidate.01). Set the env
	// var on the host after claiming the domain in GSC/Bing; unset = no tag.
	// Bing has no dedicated key in Next's Verification type; it uses the
	// `other` map, which renders <meta name="<key>" content="<value>">.
	verification: {
		google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
		other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
			? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
			: undefined,
	},
	keywords: [
		"Software Engineering",
		"Web Development",
		"Next.js",
		"React",
		"TypeScript",
		"AI",
		"Machine Learning",
		"Systems Programming",
		"Code Experiments",
	],
	authors: [{ name: "Thanatphong Tarin", url: "https://github.com/WinTuner" }],
	creator: "Thanatphong Tarin",
	publisher: "Thanatphong Tarin",
	openGraph: {
		type: "website",
		locale: "en_US",
		url: "/",
		title: "WinTuner — Thanatphong Tarin's Digital Laboratory",
		description:
			"A digital workshop where code meets curiosity. Experiments, prototypes, and open-source artifacts by Thanatphong Tarin.",
		siteName: "WinTuner",
		images: [
			{
				url: absoluteImg("/og-image.png", SITE_URL),
				width: 1200,
				height: 630,
				alt: "WinTuner — Thanatphong Tarin's Digital Laboratory",
			},
		],
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-video-preview": -1,
			"max-image-preview": "large",
			"max-snippet": -1,
		},
	},
	icons: {
		icon: [
			{
				url: "/icon-light-32x32.png",
				media: "(prefers-color-scheme: light)",
			},
			{
				url: "/icon-dark-32x32.png",
				media: "(prefers-color-scheme: dark)",
			},
		],
		shortcut: "/favicon.ico",
		apple: [
			{ url: "/apple-icon.png", sizes: "180x180" },
			{ url: "/apple-touch-icon.png", sizes: "180x180" },
		],
	},
	manifest: "/site.webmanifest",
};

/**
 * Canonical and hreflang come from the proxy's `x-locale` / `x-path` headers,
 * so every language of a page points at itself and at its siblings.
 */
export async function generateMetadata(): Promise<Metadata> {
	const { language, path } = await getRequestLocale();
	const canonical = localeAlternates(path, language).canonical;

	return {
		...baseMetadata,
		alternates: {
			...localeAlternates(path, language),
			types: {
				"application/rss+xml": `${SITE_URL}/feed.xml`,
			},
		},
		openGraph: {
			...baseMetadata.openGraph,
			url: canonical,
		},
	};
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const { language: initialLanguage } = await getRequestLocale();

	return (
		<html
			lang={initialLanguage}
			suppressHydrationWarning
			data-scroll-behavior="smooth"
			className={`${pressStart.variable} ${pixelThai.variable} ${plexThai.variable} ${plexMono.variable} ${vt323.variable} no-js`}
		>
			<body className="font-sans antialiased">
				{/* Photos load straight from the Cloudinary CDN (see
					hero-portrait `unoptimized`), so warm up the connection
					early to protect LCP. Skipped when serving local files. */}
				{CLOUDINARY_CLOUD_NAME ? (
					<link rel="preconnect" href="https://res.cloudinary.com" />
				) : null}
					{/*
					Removes `no-js` as soon as the HTML is parsed. Until then the
					`html.no-js` CSS override keeps below-the-fold content visible
					instead of gated behind `opacity-0` entrance animations, so a slow
					mobile connection never shows blank sections before hydration.
				*/}
				<Script
					id="remove-no-js"
					strategy="beforeInteractive"
				>
					{`document.documentElement.classList.remove('no-js');`}
				</Script>
				<a
					href="#main"
					className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-primary-foreground focus:shadow-lg"
				>
					{SKIP_LINK_LABEL[initialLanguage]}
				</a>
				<ThemeProvider
					attribute="class"
					defaultTheme="dark"
					forcedTheme="dark"
					enableSystem={false}
					storageKey="theme-mode"
				>
					<LanguageProvider initialLanguage={initialLanguage}>
						<SmoothScroll />
						<Suspense fallback={null}>
							<RouteProgress />
						</Suspense>
						{/* No route-fade wrapper here by design: an opacity-0-start
							animation on this tree delayed LCP by ~740ms in lab. */}
						{children}
						<Snowfield />
						{isChristmasWindow(new Date()) ? <ChristmasLayer /> : null}
			<ScrollProgress />
						<BackToTop />
						<EasterEgg />
					</LanguageProvider>
				</ThemeProvider>
				{/* These scripts are served by Vercel's edge — anywhere else
					they 404 (`/_vercel/*`), spamming console errors and
					failing best-practices audits in lab/CI. */}
				{process.env.VERCEL === "1" ? (
					<>
						<Analytics />
						<SpeedInsights />
					</>
				) : null}
			</body>
		</html>
	);
}
