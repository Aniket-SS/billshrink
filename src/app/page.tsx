import { OptimizerWorkspace } from "@/components/OptimizerWorkspace";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070b10] bg-[radial-gradient(ellipse_80%_40%_at_50%_-10%,rgba(16,185,129,0.14),transparent)] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-[#070b10]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
            />
            <span className="text-lg font-bold tracking-tight text-white">
              Bill<span className="text-emerald-400">Shrink</span>
            </span>
          </div>
          <span className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-300">
            16 models · 6 providers · No login
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <section className="mb-10 max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Deterministic LLM Cost Optimizer
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Stop overpaying for frontier LLM tokens.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            Describe your LLM workloads to see which cheaper models match your quality bar—plus
            exact prompt caching, batch, and routing savings.
          </p>
        </section>

        <OptimizerWorkspace />
      </main>
    </div>
  );
}
