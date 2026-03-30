const button = document.getElementById("load-image-btn");
const statusText = document.getElementById("status");
const canvas = document.getElementById("digit-canvas");
const ctx = canvas.getContext("2d");

if (!button || !statusText || !canvas || !ctx) {
	throw new Error("Required UI elements are missing.");
}

function drawImageFromMatrix(imageMatrix) {
	const rows = imageMatrix.length;
	const cols = imageMatrix[0]?.length || 0;

	if (rows !== 28 || cols !== 28) {
		throw new Error("Expected a 28x28 image matrix.");
	}

	const imageData = ctx.createImageData(28, 28);

	for (let y = 0; y < 28; y += 1) {
		for (let x = 0; x < 28; x += 1) {
			const index = (y * 28 + x) * 4;
			const value = Number(imageMatrix[y][x]);

			imageData.data[index] = value;
			imageData.data[index + 1] = value;
			imageData.data[index + 2] = value;
			imageData.data[index + 3] = 255;
		}
	}

	ctx.putImageData(imageData, 0, 0);
}

async function loadRandomImage() {
	statusText.textContent = "Loading image...";
	button.disabled = true;

	try {
		const response = await fetch("/image");
		if (!response.ok) {
			throw new Error(`Request failed with status ${response.status}`);
		}

		const payload = await response.json();
		if (!payload.image || !Array.isArray(payload.image)) {
			throw new Error("Invalid response format. Expected image matrix.");
		}

		drawImageFromMatrix(payload.image);
		statusText.textContent = "Image loaded.";
	} catch (error) {
		statusText.textContent = "Could not load image. Check server and try again.";
		console.error(error);
	} finally {
		button.disabled = false;
	}
}

button.addEventListener("click", loadRandomImage);
