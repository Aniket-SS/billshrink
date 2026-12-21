"use client";

import { useState } from "react";
import { MAX_INTAKE_CHARS, type ParsedIntakeLine } from "@/lib/intake/schema";

const SAMPLE_PROMPT =
  "We run a customer-facing docs Q&A assistant on Claude Opus 5.5 handling 60k queries a month with a 3,000-token system prompt, plus an overnight pipeline on GPT-6.3 Astra that summarizes 150k call transcripts every month.";

interface PlainEnglishIntakeProps {
  onExtracted: (extracted: ParsedIntakeLine[]) => void;
}

export function PlainEnglishIntake({ onExtracted }: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        lines?: ParsedIntakeLine[];
        message?: string;
      };

      if (!res.ok || !data.ok || !data.lines) {
        setError(
          data.message ?? "AI intake is unavailable right now. Please use the manual form below.",
        );
        return;
      }

      onExtracted(data.lines);
    } catch {
      setError("Network error reaching AI intake. Please fill in the manual form below.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            Describe your workload in plain English{" "}
            <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Pre-fills the form below. You can review and edit every inferred field before running
            the calculation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDescription(SAMPLE_PROMPT)}
          className="text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-950 hover:decoration-zinc-500 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100"
        >
          Insert sample description
        </button>
      </div>

      <form onSubmit={handleExtract} className="mt-3.5 space-y-3">
        <div>
          <label htmlFor="plain-english-input" className="sr-only">
            Describe your LLM workload
          </label>
          <textarea
            id="plain-english-input"
            rows={3}
            maxLength={MAX_INTAKE_CHARS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={SAMPLE_PROMPT}
            className="w-full rounded-md border border-zinc-300 bg-zinc-50/50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900/15 focus:outline-none dark:border-zinc-700/80 dark:bg-[#0c0c0e] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Cost calculations run deterministically without AI.</span>
            <span className="font-mono tabular-nums">
              {description.length} / {MAX_INTAKE_CHARS}
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || description.trim().length < 10}
          className="rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          {loading ? "Extracting workload..." : "Fill form with AI"}
        </button>
      </form>
    </section>
  );
}
