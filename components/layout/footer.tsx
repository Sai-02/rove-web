import Link from "next/link";
import { Terminal } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/50 py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center space-x-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="font-semibold text-foreground tracking-tight">ROVE</span>
          </div>

          <p className="text-center text-xs leading-5 text-muted-foreground md:order-1">
            &copy; {new Date().getFullYear()} ROVE Platform. Helping engineers understand technology, interactively.
          </p>

          <div className="flex space-x-6 text-sm text-muted-foreground md:order-2">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Docs
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
