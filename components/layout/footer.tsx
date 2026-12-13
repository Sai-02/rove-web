import { Brand } from "./navbar";
import Link from "next/link";
export function Footer() {
  return (
    <footer className="wrap flex items-center justify-between border-t py-8 text-sm">
      <Brand />
      <Link href="/privacy">Privacy</Link>
      <Link href="/tools">All tools ↗</Link>
    </footer>
  );
}
