import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-border border-t py-10">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 text-sm">
        <Link href="/" className="font-semibold tracking-widest hover:opacity-75">
          ROVE
        </Link>
        <Link href="/tools" className="text-muted-foreground hover:text-foreground">
          Tools
        </Link>
      </div>
    </footer>
  );
}
