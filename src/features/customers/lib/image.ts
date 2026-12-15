const MAX_EDGE = 1600;

const QUALITY = 0.85;

/** Shrinks a photo to a JPEG data URL so uploads stay small and every ID photo has one format. */
export async function toJpegDataUrl(file: File) {
	if (!file.type.startsWith("image/")) {
		throw new Error("Choose an image file, like a JPG or PNG.");
	}

	let bitmap: ImageBitmap;

	try {
		bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
	} catch {
		throw new Error("This image could not be opened. Use a JPG or PNG photo.");
	}

	const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(bitmap.width * scale);
	canvas.height = Math.round(bitmap.height * scale);

	const context = canvas.getContext("2d");
	if (!context) throw new Error("Your browser could not process this photo.");

	context.fillStyle = "#fff";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();

	return canvas.toDataURL("image/jpeg", QUALITY);
}
