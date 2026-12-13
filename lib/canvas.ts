import type { Settings } from "./jobs";
export type Frame = {
  width: number;
  height: number;
  rotation: number;
  rect: Settings["rect"];
  matte?: string;
};
export function paint(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  source: ImageBitmap,
  frame: Frame,
) {
  const { width, height, rotation, rect, matte } = frame;
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!c) throw Error("This browser could not create a canvas.");
  c.imageSmoothingQuality = "high";
  if (matte) {
    c.fillStyle = matte;
    c.fillRect(0, 0, width, height);
  }
  const swap = rotation % 180 !== 0;
  c.scale(width / rect.width, height / rect.height);
  c.translate(
    (swap ? source.height : source.width) / 2 - rect.x,
    (swap ? source.width : source.height) / 2 - rect.y,
  );
  c.rotate((rotation * Math.PI) / 180);
  c.drawImage(source, -source.width / 2, -source.height / 2);
  return c;
}

// A per-job fallback for browsers without a 2D worker canvas. Only the native
// drawing and encoding operations land here. Parsers stay in their workers.
export function canvasFallback() {
  const canvas = document.createElement("canvas");
  return async (request: { frame?: Frame; file?: File; mime?: string; quality?: number }) => {
    if (request.frame && request.file) {
      const source = await createImageBitmap(request.file);
      try {
        paint(canvas, source, request.frame);
      } finally {
        source.close();
      }
      return true;
    }
    if (!request.mime)
      return canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(Error("This browser cannot encode the image."))),
        request.mime,
        request.quality,
      ),
    );
  };
}
