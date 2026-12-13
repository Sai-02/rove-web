import Link from "next/link";
import { Theme } from "./theme";
export function Brand() {
  return (
    <Link className="brand" href="/">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M2 29 11 3h11c12 0 10 16-1 18l6 8h-9l-6-10-3 10zm12-14h5c4 0 6-6 2-6h-5z" />
      </svg>
      ROVE
    </Link>
  );
}
export function Navbar() {
  return (
    <header className="wrap mast">
      <Brand />
      <nav className="flex gap-8 text-sm font-medium">
        <Link href="/tools">Tools</Link>
        <Link href="/#about">About</Link>
      </nav>
      <Theme />
    </header>
  );
}
