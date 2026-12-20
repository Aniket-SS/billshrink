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
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Describe your workload in plain English (optional)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            AI only fills the form—you review every inferred field before any cost is calculated.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDescription(SAMPLE_PROMPT)}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
        >
          Try sample description
        </button>
      </div>

      <form onSubmit={handleExtract} className="mt-3 space-y-3">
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
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>All cost math stays 100% deterministic.</span>
            <span className="font-mono tabular-nums">
              {description.length} / {MAX_INTAKE_CHARS}
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || description.trim().length < 10}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Extracting workload..." : "Fill form with AI"}
        </button>
      </form>
    </section>
  );
}
