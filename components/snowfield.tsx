const FLAKES = Array.from({ length: 28 }, (_, index) => {
	const size = 2 + ((index * 7) % 3);
	return {
		left: `${(index * 37) % 100}%`,
		size: `${size}px`,
		duration: `${14 + ((index * 5) % 12)}s`,
		delay: `${-((index * 3) % 20)}s`,
		opacity: 0.35 + ((index * 11) % 30) / 100,
	};
});

export function Snowfield() {
	return (
		<div className="snowfield print:hidden" aria-hidden="true">
			{FLAKES.map((flake, index) => (
				<span
					key={index}
					style={{
						left: flake.left,
						width: flake.size,
						height: flake.size,
						animationDuration: flake.duration,
						animationDelay: flake.delay,
						opacity: flake.opacity,
					}}
				/>
			))}
		</div>
	);
}
