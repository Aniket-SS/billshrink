import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SiteHeaderProps {
  rightNote?: string;
}

export function SiteHeader({ rightNote = "16 models · 6 providers · No login" }: SiteHeaderProps) {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-[#0c0c0e]/80">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-baseline gap-2 text-sm font-semibold tracking-tight text-zinc-950 transition-opacity hover:opacity-80 dark:text-zinc-50"
        >
          <span>BillShrink</span>
          <span className="hidden font-mono text-[11px] font-normal text-zinc-400 sm:inline dark:text-zinc-500">
            cost calculator
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
            {rightNote}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
