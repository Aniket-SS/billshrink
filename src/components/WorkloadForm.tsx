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
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
          Your LLM Workload{" "}
          <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
            ({lines.length} {lines.length === 1 ? "line" : "lines"})
          </span>
        </h2>
        <button
          type="button"
          onClick={resetExample}
          className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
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
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          + Add workload line
        </button>

        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          Calculate savings
        </button>
      </div>
    </form>
  );
}
