import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export const instagram = "https://www.instagram.com/discover.rove/";
export function Brand() {
  return (
    <Link className="brand" href="/">
      ROVE
      <span aria-hidden />
    </Link>
  );
}
export function Navbar() {
  return (
    <header className="site-head">
      <div className="wrap mast">
        <Brand />
        <nav aria-label="Main">
          <Link href="/#discover">Discover</Link>
          <Link href="/#explains">Explains</Link>
          <Link href="/#about">About</Link>
        </nav>
        <Link className="nav-tools" href="/tools">
          Rove Tools <ArrowUpRight size={16} />
        </Link>
      </div>
    </header>
  );
}
