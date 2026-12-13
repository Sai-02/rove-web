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
