import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { imageTools, isImageToolId } from "@/lib/image-tools";
import { ImageConverter } from "@/components/tools/image-converter";

type ToolPageProps = { params: Promise<{ tool: string }> };

export function generateStaticParams() {
  return Object.keys(imageTools).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { tool } = await params;
  if (!isImageToolId(tool)) notFound();
  return { title: imageTools[tool].title + " | ROVE", description: imageTools[tool].description };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { tool } = await params;
  if (!isImageToolId(tool)) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:py-20">
      <Link
        href="/tools"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> All tools
      </Link>
      <h1 className="mt-6 font-serif text-5xl tracking-tight sm:text-7xl">
        {imageTools[tool].title}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-xl text-lg">{imageTools[tool].description}</p>
      <ImageConverter key={tool} toolId={tool} />
    </div>
  );
}
