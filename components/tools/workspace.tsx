"use client";
import { useMounted } from "@/hooks/use-mounted";
import dynamic from "next/dynamic";
import { lookup, type Slug } from "@/lib/image-tools";
import { ShieldCheck } from "lucide-react";
const Files = dynamic(() => import("./image-converter"));
const Editor = dynamic(() => import("./editor"));
export function Workspace({ id }: { id: Slug }) {
  const mounted = useMounted();
  return (
    <section className="studio converter">
      {!mounted ? (
        <div role="status" className="drop min-h-64">
          Preparing local tools…
        </div>
      ) : lookup(id)!.workspace === "editor" ? (
        <Editor id={id} />
      ) : (
        <Files id={id} />
      )}
      <details className="mt-6 text-sm">
        <summary className="cursor-pointer font-medium">
          <ShieldCheck className="inline text-[var(--ink)]" size={18} /> Processed on your device
        </summary>
        <p>
          Files and anything you type stay in this browser. ROVE never uploads them. Downloads and
          clipboard copies are yours to manage.
        </p>
      </details>
    </section>
  );
}
