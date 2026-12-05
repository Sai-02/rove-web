"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { convertImage, validateImage } from "@/lib/convert-image";
import { imageTools, type ImageToolId } from "@/lib/image-tools";

type Conversion = { inputUrl: string; outputUrl: string; filename: string };

function ConversionPreview({ conversion }: { conversion: Conversion }) {
  return (
    <div className="mt-8 border-t pt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ["Original", conversion.inputUrl],
            ["Result", conversion.outputUrl],
          ] as const
        ).map(([label, url]) => (
          <figure key={label} className="bg-background min-w-0 overflow-hidden rounded-xl border">
            <figcaption className="border-b px-4 py-3 text-sm font-medium">{label}</figcaption>
            <div className="flex h-52 items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- Browser-local blob previews cannot use the image optimizer. */}
              <img
                src={url}
                alt={label + " image"}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </figure>
        ))}
      </div>
      <a
        href={conversion.outputUrl}
        download={conversion.filename}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#dbe9ff] px-4 text-sm font-semibold text-[#111b2d] hover:bg-white"
      >
        <Download aria-hidden="true" className="size-4" /> Download{" "}
        {conversion.filename.split(".").at(-1)?.toUpperCase()}
      </a>
    </div>
  );
}

export function ImageConverter({ toolId }: { toolId: ImageToolId }) {
  const [file, setFile] = useState<File>();
  const [background, setBackground] = useState("#ffffff");
  const [colors, setColors] = useState(8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Conversion>();
  const { input, output } = imageTools[toolId];

  useEffect(() => {
    if (!result) return;
    return () => {
      URL.revokeObjectURL(result.inputUrl);
      URL.revokeObjectURL(result.outputUrl);
    };
  }, [result]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;

    const form = event.currentTarget;

    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      await validateImage(file, input);
      const blob = await convertImage(file, toolId, background, colors);
      const filename = (file.name.replace(/\.[^.]+$/, "") || "image") + "." + output;
      if (!form.isConnected) return;
      setResult({
        inputUrl: URL.createObjectURL(file),
        outputUrl: URL.createObjectURL(blob),
        filename,
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Image conversion failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Image conversion" className="bg-card mt-8 rounded-2xl border p-5 sm:p-8">
      <p className="text-muted-foreground mb-5 text-sm">
        Files stay on your device. Maximum file size is 20 MB.
      </p>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={busy} className="space-y-5">
          <label className="block text-sm font-medium">
            Choose a {input.toUpperCase()} image
            <input
              type="file"
              accept={input === "png" ? ".png,image/png" : ".jpg,.jpeg,image/jpeg"}
              onChange={(event) => {
                setFile(event.target.files?.[0]);
                setError("");
                setResult(undefined);
              }}
              className="bg-background mt-2 block w-full rounded-lg border p-3 text-sm file:mr-3 file:cursor-pointer file:font-semibold"
            />
          </label>
          {toolId === "png-to-jpg" && (
            <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
              Background for transparency
              <input
                type="color"
                value={background}
                onChange={(event) => {
                  setBackground(event.target.value);
                  setResult(undefined);
                }}
                className="h-9 w-12 cursor-pointer"
              />
            </label>
          )}
          {output === "svg" && (
            <label className="block text-sm font-medium">
              Detail
              <select
                value={colors}
                onChange={(event) => {
                  setColors(Number(event.target.value));
                  setResult(undefined);
                }}
                className="bg-background ml-3 rounded-lg border p-2"
              >
                <option value={4}>Low</option>
                <option value={8}>Medium</option>
                <option value={16}>High</option>
              </select>
              <span className="text-muted-foreground mt-2 block font-normal">
                Best for logos and illustrations. Tracing uses up to 512 pixels on the longest edge.
              </span>
            </label>
          )}
          <button
            type="submit"
            disabled={!file}
            className="hover:bg-background min-h-11 rounded-lg border border-[#62738b] px-4 text-sm font-semibold disabled:opacity-50"
          >
            {toolId === "jpeg-to-jpg" ? "Prepare JPG" : "Convert to " + output.toUpperCase()}
          </button>
        </fieldset>
      </form>
      <p role="status" className="text-muted-foreground text-sm">
        {busy ? "Processing image…" : result ? "Conversion complete." : ""}
      </p>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-300">
          {error}
        </p>
      )}
      {result && <ConversionPreview conversion={result} />}
    </section>
  );
}
