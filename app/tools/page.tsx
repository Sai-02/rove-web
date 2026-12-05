import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileImage } from "lucide-react";
import { imageTools } from "@/lib/image-tools";

export const metadata: Metadata = {
  title: "Tools | ROVE",
  description: "Convert and vectorize images directly in your browser with ROVE Tools.",
};

export default function ToolsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 pt-16 pb-24 sm:pt-24">
      <h1 className="font-serif text-6xl leading-none tracking-tight sm:text-7xl">Tools</h1>
      <p className="text-muted-foreground mt-5 max-w-lg text-lg leading-relaxed">
        Convert and vectorize images right in your browser. Your files stay on your device.
      </p>
      <section aria-labelledby="image-tools-heading" className="mt-12 border-t pt-8">
        <h2 id="image-tools-heading" className="text-xl font-semibold">
          Image tools
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {Object.entries(imageTools).map(([id, tool]) => (
            <li key={id}>
              <Link
                href={"/tools/" + id}
                className="group bg-card flex h-full gap-4 rounded-xl border p-5 transition-colors hover:border-[#8293ac] sm:p-6"
              >
                <FileImage aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#dbe9ff]" />
                <div className="flex-1">
                  <h3 className="font-semibold">{tool.title}</h3>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {tool.description}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  className="text-muted-foreground group-hover:text-foreground size-4 shrink-0"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
