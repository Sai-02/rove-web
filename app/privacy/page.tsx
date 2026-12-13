import { meta } from "@/lib/seo";
export const metadata = meta(
  "/privacy",
  "How ROVE handles files | ROVE",
  "Learn how local file processing, theme storage and downloads work.",
);
export default function Privacy() {
  return (
    <article className="wrap section max-w-2xl space-y-5">
      <h1 className="text-5xl">
        Your files stay <em>with you.</em>
      </h1>
      <p>
        Rove processes files, video frames, pasted text, invoice details and generated passwords in
        your browser. The tools do not send these inputs or filenames to our servers. We don’t use
        analytics or advertising scripts.
      </p>
      <h2>What your browser stores</h2>
      <p>
        We save your appearance preference on this device. We don’t save your work as a draft. If
        you choose to continue with an image, a temporary in-memory copy passes to the next tool in
        this tab. It expires after 30 seconds if unused. Use Clear or remove your files when you
        finish. Downloads and anything you copy remain under your control.
      </p>
      <h2>What needs a connection</h2>
      <p>
        Pages, fonts and processing code load from this site. These requests can expose normal
        connection details such as your IP address and the page visited to the host. Some tools load
        extra code the first time you use them. Opening Instagram or a story source takes you to a
        separate site with its own privacy practices.
      </p>
      <h2>Before sharing</h2>
      <p>
        A QR code reveals its contents to anyone who scans it. Renaming a JPEG preserves metadata.
        PDF editing does not sanitize documents. Review your output before sharing it.
      </p>
    </article>
  );
}
