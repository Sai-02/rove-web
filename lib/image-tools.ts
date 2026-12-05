export const imageTools = {
  "png-to-jpg": {
    title: "PNG to JPG",
    description: "Convert a PNG into a JPG and choose a background for transparent areas.",
    input: "png",
    output: "jpg",
  },
  "jpg-to-png": {
    title: "JPG to PNG",
    description: "Convert a JPG or JPEG into a PNG.",
    input: "jpeg",
    output: "png",
  },
  "jpeg-to-jpg": {
    title: "JPEG to JPG",
    description: "Change the file extension to .jpg without re-encoding the image.",
    input: "jpeg",
    output: "jpg",
  },
  "png-to-svg": {
    title: "PNG to SVG",
    description: "Trace a PNG logo or illustration into editable SVG paths.",
    input: "png",
    output: "svg",
  },
} as const;

export type ImageToolId = keyof typeof imageTools;

export function isImageToolId(value: string): value is ImageToolId {
  return Object.hasOwn(imageTools, value);
}
