"use client";

import { useSyncExternalStore } from "react";
import { WorkloadLineCard } from "@/components/WorkloadLineCard";
import type { WorkloadLine } from "@/lib/engine/types";
import {
  createNewWorkloadLine,
  DEFAULT_WORKLOAD_LINES,
  getServerWorkloadSnapshot,
  getWorkloadSnapshot,
  saveWorkloadLines,
  subscribeWorkload,
} from "@/lib/storage/workload";

interface WorkloadFormProps {
  onCalculate: (lines: WorkloadLine[]) => void;
}

export function WorkloadForm({ onCalculate }: WorkloadFormProps) {
  const lines = useSyncExternalStore(
    subscribeWorkload,
    getWorkloadSnapshot,
    getServerWorkloadSnapshot,
  );

  const updateLine = (index: number, updated: WorkloadLine) => {
    const next = lines.map((item, i) => (i === index ? updated : item));
    saveWorkloadLines(next);
  };

  const removeLine = (index: number) => {
    if (lines.length <= 1) return;
    saveWorkloadLines(lines.filter((_, i) => i !== index));
  };

  const addLine = () => {
    saveWorkloadLines([...lines, createNewWorkloadLine()]);
  };

  const resetExample = () => {
    saveWorkloadLines(DEFAULT_WORKLOAD_LINES);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCalculate(lines);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">
          Your LLM Workload{" "}
          <span className="text-sm font-normal text-zinc-400">
            ({lines.length} {lines.length === 1 ? "line" : "lines"})
          </span>
        </h2>
        <button
          type="button"
          onClick={resetExample}
          className="text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:underline"
        >
          Reset to sample workload
        </button>
      </div>

      <div className="space-y-4">
        {lines.map((line, idx) => (
          <WorkloadLineCard
            key={line.id}
            line={line}
            index={idx}
            canRemove={lines.length > 1}
            onChange={(updated) => updateLine(idx, updated)}
            onRemove={() => removeLine(idx)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={addLine}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:border-zinc-600 hover:bg-zinc-800"
        >
          + Add workload line
        </button>

        <button
          type="submit"
          className="rounded-lg bg-emerald-400 px-6 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(52,211,153,0.25)] hover:bg-emerald-300"
        >
          Calculate my savings
        </button>
      </div>
    </form>
  );
}
