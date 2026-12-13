import { Directory } from "@/components/tools/directory";
import { meta } from "@/lib/seo";
export const metadata = meta(
  "/tools",
  "Rove Tools | 50 free browser tools",
  "Find free tools for images, documents, design, video, text and code. Work locally without uploading files.",
);
export default function Tools() {
  return (
    <div className="wrap section">
      <header className="intro">
        <h1>
          Rove <em>Tools.</em>
        </h1>
        <p>50 free tools in your browser. No uploads or sign-in.</p>
      </header>
      <Directory />
    </div>
  );
}
