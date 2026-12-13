import { Theme } from "./theme";
import { Brand, instagram } from "./navbar";
import Link from "next/link";
export function Footer() {
  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-5 border-t py-8 text-sm">
      <Brand />
      <Theme />
      <a href={instagram} target="_blank" rel="noopener noreferrer">
        Instagram ↗
      </a>
      <Link href="/privacy">Privacy</Link>
      <Link href="/tools">All tools ↗</Link>
    </footer>
  );
}
