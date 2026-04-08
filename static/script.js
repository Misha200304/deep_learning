const loadButton = document.getElementById("load-image-btn");
const predictButton = document.getElementById("predict-btn");
const statusText = document.getElementById("status");
const canvas = document.getElementById("digit-canvas");
const ctx = canvas.getContext("2d");
const imageIndex = document.getElementById("image-index");
const predictedDigit = document.getElementById("predicted-digit");
const actualDigit = document.getElementById("actual-digit");
const resultFace = document.getElementById("result-face");
const resultText = document.getElementById("result-text");
const networkVisual = document.getElementById("network-visual");

let currentIndex = null;

if (
	!loadButton ||
	!predictButton ||
	!statusText ||
	!canvas ||
	!ctx ||
	!imageIndex ||
	!predictedDigit ||
	!actualDigit ||
	!resultFace ||
	!resultText ||
	!networkVisual
) {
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
	loadButton.disabled = true;
	predictButton.disabled = true;

	try {
		const response = await fetch("/image");
		if (!response.ok) {
			throw new Error(`Request failed with status ${response.status}`);
		}

		const payload = await response.json();
		if (typeof payload.index !== "number" || !Array.isArray(payload.image)) {
			throw new Error("Invalid response format. Expected index and image matrix.");
		}

		drawImageFromMatrix(payload.image);
		currentIndex = payload.index;
		imageIndex.textContent = String(currentIndex);
		predictedDigit.textContent = "-";
		actualDigit.textContent = "-";
		resultFace.textContent = "🙂";
		resultFace.classList.remove("bad");
		resultFace.classList.add("good");
		resultText.textContent = "Image loaded. You can run prediction now.";
		statusText.textContent = "Image loaded.";
	} catch (error) {
		currentIndex = null;
		imageIndex.textContent = "-";
		resultText.textContent = "Could not load image.";
		statusText.textContent = "Could not load image. Check server and try again.";
		console.error(error);
	} finally {
		loadButton.disabled = false;
		predictButton.disabled = currentIndex === null;
	}
}

async function runPrediction() {
	if (currentIndex === null) {
		statusText.textContent = "Load an image first.";
		return;
	}

	statusText.textContent = "Running inference...";
	predictButton.disabled = true;
	networkVisual.classList.add("is-thinking");

	try {
		const response = await fetch(`/predict?index=${currentIndex}`);
		if (!response.ok) {
			throw new Error(`Request failed with status ${response.status}`);
		}

		const payload = await response.json();
		const prediction = Number(payload.prediction);
		const actual = Number(payload.actual_label);
		const isCorrect = prediction === actual;

		predictedDigit.textContent = String(prediction);
		actualDigit.textContent = String(actual);
		resultFace.textContent = isCorrect ? "😊" : "☹️";
		resultFace.classList.toggle("good", isCorrect);
		resultFace.classList.toggle("bad", !isCorrect);
		resultText.textContent = isCorrect ? "Correct prediction." : "Incorrect prediction.";
		statusText.textContent = "Inference complete.";
	} catch (error) {
		resultText.textContent = "Prediction failed. Try again.";
		statusText.textContent = "Could not run prediction. Check server and try again.";
		console.error(error);
	} finally {
		networkVisual.classList.remove("is-thinking");
		predictButton.disabled = false;
	}
}

loadButton.addEventListener("click", loadRandomImage);
predictButton.addEventListener("click", runPrediction);
