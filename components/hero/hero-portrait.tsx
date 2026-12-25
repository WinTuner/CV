"use client";

import Image from "next/image";
import { useState } from "react";
import { AUTHOR_AVATAR } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Shown when the photo cannot load. Never a picture of someone else. */
const LOGO = "/icon-512x512.png";

export function HeroPortrait() {
	const [portraitSrc, setPortraitSrc] = useState(AUTHOR_AVATAR);

	return (
		<figure>
			<div className="overflow-hidden border-2 border-border bg-card shadow-[6px_6px_0_0_rgba(0,0,0,0.6)]">
				<div className="relative aspect-[3/4] overflow-hidden">
					<Image
						src={portraitSrc}
						alt={portraitSrc === LOGO ? "" : "Portrait of Thanatphong Tarin"}
						// Remote portraits are already optimized by Cloudinary
						// (f_auto,q_auto); skipping /_next/image avoids a slow
						// server-side origin fetch on cold cache (LCP).
						unoptimized={portraitSrc.startsWith("http")}
						fill
						sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
						className={cn(
							"h-full w-full contrast-[1.02]",
							portraitSrc === LOGO ? "object-contain p-[20%]" : "object-cover",
						)}
						onError={() => {
							setPortraitSrc(LOGO);
						}}
						priority
						fetchPriority="high"
					/>
				</div>
			</div>
		</figure>
	);
}
