import { tools, origin } from "@/lib/image-tools";
export default function sitemap() {
  return origin
    ? [
        "/",
        "/privacy",
        "/tools",
        "/tools/category/image",
        "/tools/category/pdf",
        ...tools.map((t) => "/tools/" + t.slug),
      ].map((p) => ({ url: new URL(p, origin).href }))
    : [];
}
