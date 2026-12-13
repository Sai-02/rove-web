import { tools, lookup, origin } from "@/lib/image-tools";
import { meta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolGrid, ToolIcon } from "@/components/tools/grid";
import { Workspace } from "@/components/tools/workspace";
type Props = { params: Promise<{ tool: string }> };
export function generateStaticParams() {
  return tools.map((t) => ({ tool: t.slug }));
}
export async function generateMetadata({ params }: Props) {
  const t = lookup((await params).tool) ?? notFound();
  return meta("/tools/" + t.slug, t.title + " | ROVE", t.description);
}
export default async function Page({ params }: Props) {
  const t = lookup((await params).tool) ?? notFound();
  const crumbs = [
    ["Home", "/"],
    ["Tools", "/tools"],
  ];
  if (["pdf", "image"].includes(t.category))
    crumbs.push([t.category === "pdf" ? "PDF" : "Image", "/tools/category/" + t.category]);
  crumbs.push([t.name, "/tools/" + t.slug]);
  return (
    <div className="wrap section detail">
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Breadcrumb">
        {crumbs.map(([name, url], i) => (
          <span key={url}>
            {i ? " / " : ""}
            {i === crumbs.length - 1 ? name : <Link href={url}>{name}</Link>}
          </span>
        ))}
      </nav>
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map(([name, url], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: new URL(url, origin).href,
              })),
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <header className="intro">
        <ToolIcon id={t.slug} />
        <h1>{t.name}</h1>
        <p>{t.description}</p>
      </header>
      <Workspace key={t.slug} id={t.slug} />
      <noscript>Enable JavaScript to use this tool locally.</noscript>
      <section className="mx-auto max-w-xl text-center">
        <h2 className="mb-4 text-2xl">How it works</h2>
        <p className="mb-4">{t.steps}</p>
        <p>{t.tip}</p>
      </section>
      <h2 className="sub">Related tools</h2>
      <ToolGrid items={t.related.map((id) => lookup(id)!)} />
    </div>
  );
}
