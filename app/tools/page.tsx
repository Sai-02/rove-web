import { Directory } from "@/components/tools/directory";
import { meta } from "@/lib/seo";
export const metadata = meta(
  "/tools",
  "Free Online Tools | ROVE",
  "Browse private image, PDF, text, developer and QR tools.",
);
export default function Tools() {
  return (
    <div className="wrap section">
      <header className="intro">
        <h1>
          Explore <em>tools.</em>
        </h1>
        <p>Free tools that run in your browser. No uploads or sign-in.</p>
      </header>
      <Directory />
    </div>
  );
}
