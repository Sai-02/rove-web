import Link from "next/link";
import {
  ArrowUpRight,
  Image as Photo,
  FilePenLine,
  Blend,
  PenTool,
  Scaling,
  Images,
  Minimize,
  Crop,
  Shapes,
  Feather,
  FileImage,
  Files,
  Scissors,
  GalleryVerticalEnd,
  ShieldCheck,
  Contact,
  QrCode,
  Braces,
  WholeWord,
  SlidersHorizontal,
  PanelsTopLeft,
  BookOpen,
  Stamp,
  GalleryHorizontal,
  LayoutTemplate,
  Palette,
  ScanFace,
  FileDown,
  FileText,
  FileArchive,
  FileSearch,
  Table2,
  NotebookPen,
  Eraser,
  FileDiff,
  KeyRound,
  Ruler,
  Proportions,
  Pipette,
  Contrast,
  Regex,
  Binary,
  Link2,
  Clock3,
  Fingerprint,
  ReceiptText,
  Film,
} from "lucide-react";
import { tools, lookup, type Slug } from "@/lib/image-tools";
const icons = {
  "png-to-jpg": Photo,
  "jpg-to-png": FilePenLine,
  "jpeg-to-jpg": Blend,
  "png-to-svg": PenTool,
  "image-resizer": Scaling,
  "webp-converter": Images,
  "image-compressor": Minimize,
  "image-cropper": Crop,
  "svg-to-png": Shapes,
  "jpg-to-svg": Feather,
  "image-to-pdf": FileImage,
  "merge-pdf": Files,
  "split-pdf": Scissors,
  "pdf-to-jpg": GalleryVerticalEnd,
  "image-metadata-remover": ShieldCheck,
  "passport-photo-maker": Contact,
  "qr-code-generator": QrCode,
  "json-formatter": Braces,
  "word-counter": WholeWord,
  "photo-editor": SlidersHorizontal,
  "screenshot-studio": PanelsTopLeft,
  "image-watermark": Stamp,
  "carousel-splitter": GalleryHorizontal,
  "social-image-maker": LayoutTemplate,
  "image-palette": Palette,
  "application-photo": ScanFace,
  "pdf-studio": BookOpen,
  "compress-pdf": FileDown,
  "pdf-to-png": FileImage,
  "pdf-to-text": FileText,
  "pdf-editor": FilePenLine,
  "zip-creator": FileArchive,
  "file-inspector": FileSearch,
  "csv-studio": Table2,
  "markdown-editor": NotebookPen,
  "text-cleaner": Eraser,
  "diff-checker": FileDiff,
  "password-generator": KeyRound,
  "unit-converter": Ruler,
  "aspect-ratio": Proportions,
  "color-picker": Pipette,
  "gradient-generator": Blend,
  "contrast-checker": Contrast,
  "regex-tester": Regex,
  "base64-converter": Binary,
  "url-toolkit": Link2,
  "timestamp-converter": Clock3,
  "uuid-generator": Fingerprint,
  "invoice-generator": ReceiptText,
  "video-frame-extractor": Film,
};
export function ToolIcon({ id }: { id: Slug }) {
  const Icon = icons[id];
  return (
    <span className={"tile " + lookup(id)!.accent}>
      <Icon size={24} />
    </span>
  );
}
export function ToolGrid({
  items = tools.slice(0, 4),
}: {
  items?: readonly (typeof tools)[number][];
}) {
  return (
    <div className={"toolgrid " + (items.length === 3 ? "related" : "")}>
      {items.map((t) => (
        <Link key={t.slug} prefetch={false} href={"/tools/" + t.slug} className="toolcard">
          <div className="flex items-center justify-between">
            <ToolIcon id={t.slug} />
            <ArrowUpRight size={20} aria-hidden />
          </div>
          <h3>{t.name}</h3>
          <p>{t.description}</p>
        </Link>
      ))}
    </div>
  );
}
