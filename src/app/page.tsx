import { OptimizerWorkspace } from "@/components/OptimizerWorkspace";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            Stop overpaying for frontier LLM tokens.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-400">
            Enter your monthly LLM workloads to compare cheaper models that match your quality bar,
            along with deterministic savings from prompt caching, batch APIs, and routing.
          </p>
        </div>

        <OptimizerWorkspace />
      </main>

      <footer className="border-t border-zinc-200 py-5 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:px-6 dark:text-zinc-500">
          <span>BillShrink · Pricing last verified Dec 2026</span>
          <span>All cost calculations run deterministically from published provider rates.</span>
        </div>
      </footer>
    </div>
  );
}
