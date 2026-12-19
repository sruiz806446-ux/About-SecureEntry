const container = document.querySelector(".ambient-lines");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

if (container && !motionPreference.matches) {
	const rootStyle = getComputedStyle(document.documentElement);
	const minDuration = Number.parseFloat(rootStyle.getPropertyValue("--gold-lines-min-seconds"));
	const maxDuration = Number.parseFloat(rootStyle.getPropertyValue("--gold-lines-max-seconds"));
	const lines = [];
	const animations = new Set();
	const edgeNames = ["top", "right", "bottom", "left"];
	const lineCount = 12;

	function randomBetween(min, max) {
		return min + Math.random() * (max - min);
	}

	function pointOnEdge(edge, margin) {
		const width = window.innerWidth;
		const height = window.innerHeight;

		switch (edge) {
			case "top":
				return { x: randomBetween(0, width), y: -margin };
			case "right":
				return { x: width + margin, y: randomBetween(0, height) };
			case "bottom":
				return { x: randomBetween(0, width), y: height + margin };
			default:
				return { x: -margin, y: randomBetween(0, height) };
		}
	}

	function animateLine(line, stagger = false) {
		const length = Number.parseFloat(line.style.width);
		const margin = length + 24;
		const startEdge = edgeNames[Math.floor(Math.random() * edgeNames.length)];
		let endEdge = edgeNames[Math.floor(Math.random() * edgeNames.length)];

		while (endEdge === startEdge) {
			endEdge = edgeNames[Math.floor(Math.random() * edgeNames.length)];
		}

		const start = pointOnEdge(startEdge, margin);
		const end = pointOnEdge(endEdge, margin);
		const angle = Math.atan2(end.y - start.y, end.x - start.x) * (180 / Math.PI);
		const startTransform = `translate3d(${start.x}px, ${start.y}px, 0) rotate(${angle}deg)`;
		const endTransform = `translate3d(${end.x}px, ${end.y}px, 0) rotate(${angle}deg)`;
		const duration = randomBetween(minDuration, maxDuration) * 1000;
		const opacity = line.dataset.opacity;
		const animation = line.animate(
			[
				{ transform: startTransform, opacity: 0 },
				{ offset: 0.12, transform: startTransform, opacity },
				{ offset: 0.88, transform: endTransform, opacity },
				{ transform: endTransform, opacity: 0 }
			],
			{
				duration,
				delay: stagger ? -Math.random() * duration : 0,
				easing: "linear"
			}
		);

		animations.add(animation);
		animation.onfinish = () => {
			animations.delete(animation);
			animation.cancel();

			if (!motionPreference.matches) {
				animateLine(line);
			}
		};
	}

	function stopLines() {
		for (const animation of animations) {
			animation.onfinish = null;
			animation.cancel();
		}

		animations.clear();
	}

	for (let index = 0; index < lineCount; index += 1) {
		const line = document.createElement("span");
		const length = randomBetween(72, 210);

		line.className = "ambient-line";
		line.style.width = `${length}px`;
		line.style.height = Math.random() < 0.25 ? "2px" : "1px";
		line.dataset.opacity = randomBetween(0.14, 0.22).toString();
		container.append(line);
		lines.push(line);
	}

	lines.forEach(line => animateLine(line, true));

	motionPreference.addEventListener("change", event => {
		stopLines();

		if (!event.matches) {
			lines.forEach(line => animateLine(line, true));
		}
	});
}
