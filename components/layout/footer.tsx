import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto max-w-5xl px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        {/* Brand */}
        <div className="space-y-1">
          <p className="text-[15px] font-semibold tracking-widest uppercase text-foreground font-sans">ROVE</p>
          <p className="text-[15px] font-sans text-muted-foreground">Stay Curious.</p>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-medium font-sans text-[#A0A0A0] transition-colors duration-300 hover:text-foreground"
          >
            GitHub
          </Link>
          <Link
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-medium font-sans text-[#A0A0A0] transition-colors duration-300 hover:text-foreground"
          >
            Twitter
          </Link>
        </div>
      </div>
    </footer>
  );
}
