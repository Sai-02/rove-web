import { imageTools, type ImageToolId } from "./image-tools";

export const maxImageBytes = 20 * 1024 * 1024;
export const maxImagePixels = 24_000_000;

export async function validateImage(file: File, input: "png" | "jpeg") {
  if (file.size > maxImageBytes) {
    throw new Error("Choose a file no larger than 20 MB.");
  }

  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const signature = input === "png" ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255];
  if (!signature.every((byte, index) => header[index] === byte)) {
    throw new Error(input === "png" ? "Choose a valid PNG file." : "Choose a valid JPEG file.");
  }
}

export async function convertImage(
  file: File,
  toolId: ImageToolId,
  background: string,
  colors: number,
) {
  const { output } = imageTools[toolId];
  const source = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be opened. Choose a valid image file.");
  });

  try {
    if (source.width * source.height > maxImagePixels) {
      throw new Error("Choose an image with no more than 24 megapixels.");
    }

    if (toolId === "jpeg-to-jpg") {
      return new Blob([file], { type: "image/jpeg" });
    }

    const canvas = document.createElement("canvas");
    const scale = output === "svg" ? Math.min(1, 512 / Math.max(source.width, source.height)) : 1;
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare the image.");

    if (output === "jpg") {
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(source, 0, 0, canvas.width, canvas.height);

    if (output === "svg") {
      const { default: tracer } = await import("imagetracerjs");
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const svg = tracer.imagedataToSVG(pixels, {
        numberofcolors: colors,
        pathomit: 0,
        viewbox: true,
      });
      return new Blob([svg], { type: "image/svg+xml" });
    }

    const mime = output === "jpg" ? "image/jpeg" : "image/png";
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob?.type === mime) resolve(blob);
          else reject(new Error("Your browser could not export this image."));
        },
        mime,
        0.92,
      );
    });
  } finally {
    source.close();
  }
}
