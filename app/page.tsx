import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ToolGrid } from "@/components/tools/grid";
import { Art } from "@/components/art";
import { Compare } from "@/components/compare";
import { meta } from "@/lib/seo";
export const metadata = meta(
  "/",
  "ROVE | Free, private tools",
  "Convert images, organize PDFs and work with text in your browser without uploads.",
);
export default function Home() {
  return (
    <>
      <section className="hero">
        <Art />
        <div className="relative">
          <h1>
            Small tools.
            <br />
            <em>Big possibilities.</em>
          </h1>
          <p>
            Free, fast tools in your browser.{" "}
            <strong className="text-foreground font-medium whitespace-nowrap">No uploads.</strong>
          </p>
          <Link className="action" href="/tools">
            Explore tools <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <div className="wrap section">
        <div className="mb-6 flex items-center justify-between">
          <h2>Featured tools</h2>
          <Link className="inline-flex items-center gap-1 text-sm font-medium" href="/tools">
            View all tools <ArrowUpRight size={17} />
          </Link>
        </div>
        <ToolGrid />
        <section className="story">
          <Compare />
          <div>
            <h2>
              From pixels
              <br />
              <em>to paths.</em>
            </h2>
            <p>
              Slide across the bird to see the difference between pixels and smooth vector curves.
              Trace your own logo or illustration into editable paths.
            </p>
            <Link href="/tools/png-to-svg" className="action">
              Try PNG to SVG <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <section id="about" className="mx-auto max-w-xl text-center">
          <h2>About ROVE</h2>
          <p>
            We build tools for everyday digital tasks. Our tools work in your browser, so your files
            stay on your device. No account or installation required.
          </p>
        </section>
      </div>
    </>
  );
}
