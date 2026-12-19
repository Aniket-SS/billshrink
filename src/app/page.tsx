import { OptimizerWorkspace } from "@/components/OptimizerWorkspace";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Bill<span className="text-emerald-700">Shrink</span>
          </span>
          <span className="text-xs font-medium text-slate-600">
            16 models · 6 providers · No login required
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <section className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Stop overpaying for frontier LLM tokens.
          </h1>
          <p className="mt-3 text-base text-slate-700">
            Describe your LLM workloads to see which cheaper models match your quality bar—plus
            exact prompt caching, batch, and routing savings.
          </p>
        </section>

        <OptimizerWorkspace />
      </main>
    </div>
  );
}
