import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, ArrowRight, LayoutGrid } from "lucide-react";
import { Compare } from "@/components/compare";
import { Stories } from "@/components/stories";
import { meta } from "@/lib/seo";
import { tools, type Slug } from "@/lib/image-tools";
import { ToolIcon } from "@/components/tools/grid";
import { instagram } from "@/components/layout/navbar";

export const metadata = meta(
  "/",
  "Rove. Stay curious.",
  "Discover the technology behind everyday life with Rove’s tech news, visual explainers and free browser tools.",
);
const picks: Slug[] = ["image-compressor", "pdf-studio", "screenshot-studio", "qr-code-generator"];
export default function Home() {
  return (
    <div className="home">
      <section className="orbit">
        <div className="orbit-visual">
          <Image
            alt=""
            src="/editorial/orbit.webp"
            width={1536}
            height={1024}
            preload
            unoptimized
          />
        </div>
        <div className="wrap">
          <h1>
            Rove<span>.</span>
            <br />
            Stay <em>curious.</em>
          </h1>
          <p>
            We explore the technology behind everyday life and build free tools to make it easier.
          </p>
          <div className="hero-links">
            <Link className="action" href="/tools">
              <LayoutGrid size={18} /> Explore Rove Tools
            </Link>
            <a href="#discover">
              Discover stories <ArrowDown size={17} />
            </a>
          </div>
        </div>
      </section>
      <section className="wrap discover" id="discover">
        <div className="spread">
          <h2>
            From Rove<span>.</span>
          </h2>
          <a href={instagram} target="_blank" rel="noopener noreferrer">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r=".5" />
            </svg>
            @discover.rove <ArrowUpRight size={16} />
          </a>
        </div>
        <Stories />
      </section>
      <section id="explains" className="wrap story">
        <Compare />
        <div>
          <strong className="eyebrow">Rove Explains</strong>
          <h2>Why do vectors stay sharp?</h2>
          <p>
            Zoom in on a photo and each pixel grows into a block. A vector stores curves instead.
            Your screen redraws those curves at every size.
          </p>
          <p>Drag the slider to compare the two. Try tracing a simple logo of your own.</p>
          <Link href="/tools/png-to-svg" className="action">
            Try PNG to SVG <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <section className="tool-shelf">
        <div className="wrap">
          <div>
            <strong className="eyebrow">Built by Rove</strong>
            <h2>
              Rove Tools<span>.</span>
            </h2>
            <p>
              Edit photos, organise PDFs and create content. Work right in your browser, with no
              account or uploads.
            </p>
            <Link className="action" href="/tools">
              Explore all {tools.length} tools <ArrowUpRight size={18} />
            </Link>
          </div>
          <div>
            {picks.map((id) => (
              <Link href={"/tools/" + id} key={id}>
                <ToolIcon id={id} />
                {tools.find((t) => t.slug === id)!.name}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="about" className="wrap">
        <h2>
          About Rove<span>.</span>
        </h2>
        <p>
          Rove is an independent technology company. We follow tech news, explain the science behind
          familiar things and make software for everyday tasks.
        </p>
        <a href={instagram} target="_blank" rel="noopener noreferrer">
          Follow Rove on Instagram <ArrowUpRight size={17} />
        </a>
      </section>
    </div>
  );
}
