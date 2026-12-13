import { notFound } from "next/navigation";
import { tools } from "@/lib/image-tools";
import { meta } from "@/lib/seo";
import { ToolGrid } from "@/components/tools/grid";
import Link from "next/link";
const info = {
  image: [
    "Image",
    "Resize to change pixels, compress to reduce bytes or trace a logo into editable paths.",
  ],
  pdf: [
    "PDF",
    "Create pages from photos, combine documents, extract ranges or render pages as JPGs.",
  ],
};
export function generateStaticParams() {
  return Object.keys(info).map((category) => ({ category }));
}
type Props = { params: Promise<{ category: string }> };
function get(c: string) {
  if (c !== "image" && c !== "pdf") notFound();
  return info[c];
}
export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  const [n, d] = get(category);
  return meta("/tools/category/" + category, n + " Tools | ROVE", d);
}
export default async function Hub({ params }: Props) {
  const { category } = await params;
  const [n, d] = get(category);
  return (
    <div className="wrap section">
      <Link href="/tools">← Tools</Link>
      <header className="intro mb-12">
        <h1>{n} tools</h1>
        <p>{d}</p>
      </header>
      <ToolGrid items={tools.filter((t) => t.category === category)} />
    </div>
  );
}
