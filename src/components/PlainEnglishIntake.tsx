"use client";

import { useState } from "react";
import { MAX_INTAKE_CHARS, type ParsedIntakeLine } from "@/lib/intake/schema";

const SAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month with a long system prompt, plus a nightly job that tags 200k support tickets.";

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
    <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-6 shadow-lg shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">
            Describe your workload in plain English{" "}
            <span className="font-normal text-zinc-400">(optional)</span>
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            AI only pre-fills the form—you review every inferred field before any cost is
            calculated.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDescription(SAMPLE_PROMPT)}
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
        >
          Try sample description
        </button>
      </div>

      <form onSubmit={handleExtract} className="mt-4 space-y-3">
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
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 focus:outline-none"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-400">
            <span>All cost math stays 100% deterministic.</span>
            <span className="font-mono text-zinc-400 tabular-nums">
              {description.length} / {MAX_INTAKE_CHARS}
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || description.trim().length < 10}
          className="rounded-lg border border-zinc-700 bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Extracting workload..." : "Fill form with AI"}
        </button>
      </form>
    </section>
  );
}
