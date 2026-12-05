import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileImage, Shapes } from "lucide-react";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6">
      <section
        id="about"
        aria-labelledby="home-heading"
        className="grid scroll-mt-14 items-center gap-10 pt-16 pb-14 sm:pt-24 sm:pb-20 lg:grid-cols-[1.2fr_1fr] lg:gap-12"
      >
        <div>
          <h1
            id="home-heading"
            className="max-w-xl font-serif text-[clamp(3.5rem,8vw,6.25rem)] leading-[0.94] tracking-tight"
          >
            Practical tools for <span className="text-[#bfc7d4]">digital work.</span>
          </h1>
          <p className="text-muted-foreground mt-7 max-w-sm text-base leading-7 sm:text-lg">
            ROVE builds software that simplifies everyday tasks, starting with file utilities.
          </p>
          <Link
            href="/tools"
            className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#dbe9ff] px-5 text-sm font-semibold text-[#111b2d] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dbe9ff]"
          >
            Browse tools <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-[#282d36] bg-[#101217]">
          <div
            aria-hidden="true"
            className="flex min-h-48 items-center justify-center gap-3 bg-[radial-gradient(circle,#303743_1px,transparent_1px)] bg-[size:20px_20px] px-4 py-10 sm:gap-6 lg:min-h-60"
          >
            <div className="flex size-20 flex-col items-center justify-center gap-2 rounded-xl border border-[#343c4a] bg-[#161c26] text-[#dbe9ff] sm:size-24">
              <FileImage className="size-6" strokeWidth={1.5} />
              <span className="font-mono text-xs">PNG</span>
            </div>
            <ArrowRight className="size-5 shrink-0 text-[#a2adc1]" strokeWidth={1.5} />
            <div className="flex size-20 flex-col items-center justify-center gap-2 rounded-xl border border-[#dbe9ff] bg-[#dbe9ff] text-[#111b2d] sm:size-24">
              <Shapes className="size-6" strokeWidth={1.5} />
              <span className="font-mono text-xs">SVG</span>
            </div>
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#282d36] px-5 py-4 text-sm sm:px-6">
            <Link href="/tools/png-to-svg" className="text-foreground font-medium hover:underline">
              PNG to SVG
            </Link>
            <span className="text-[#bfc7d4]">Image tools</span>
          </figcaption>
        </figure>
      </section>

      <section
        aria-labelledby="tools-heading"
        className="mb-16 grid gap-6 border-t pt-8 sm:mb-20 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-10"
      >
        <div>
          <h2 id="tools-heading" className="font-serif text-4xl tracking-tight">
            ROVE Tools
          </h2>
          <p className="text-muted-foreground mt-2 max-w-lg leading-relaxed">
            Convert images and trace PNGs into vectors directly in your browser.
          </p>
        </div>
        <Link
          href="/tools"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-[#353c47] px-4 text-sm font-medium transition-colors hover:border-[#a2adc1] hover:bg-[#101217] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dbe9ff]"
        >
          View directory <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </div>
  );
}
