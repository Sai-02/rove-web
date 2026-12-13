import { origin } from "@/lib/image-tools";
export default function robots() {
  return origin
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", origin).href }
    : { rules: { userAgent: "*", disallow: "/" } };
}
