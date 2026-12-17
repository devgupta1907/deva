"use client";

import { useState } from "react";
import Link from "next/link";

const neuButton =
  "inline-flex items-center justify-center rounded-xl border border-white/5 bg-surface font-mono text-xs shadow-neu-raised transition hover:border-white/15 active:shadow-neu-inset disabled:pointer-events-none disabled:opacity-40";

// Sample realistic messy payload (doubly stringified nested body)
const SAMPLE_PAYLOAD = JSON.stringify(
  {
    event: "sqs_message_received",
    timestamp: 1766000000,
    body: JSON.stringify({
      invoiceId: "INV-2026-042",
      status: "queued",
      meta: JSON.stringify({ retries: 2, region: "ap-south-1" }),
    }),
  },
  null,
  0
);

function parseInput(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch (firstErr) {
    // Fallback for escaped logs pasted without outer quotes: {\"key\":\"val\"}
    if (trimmed.includes('\\"')) {
      try {
        const unescaped = trimmed
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
        return JSON.parse(unescaped);
      } catch {
        // Fall through to throw the original JSON.parse error
      }
    }
    throw firstErr;
  }
}

function deepUnescape(value: unknown): unknown {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const looksLikeJson =
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'));

    if (looksLikeJson) {
      try {
        return deepUnescape(JSON.parse(trimmed));
      } catch {
        return value;
      }
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(deepUnescape);
  }

  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = deepUnescape(val);
    }
    return result;
  }

  return value;
}

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }

  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }

  return value;
}

export default function JsonWorkbench() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function transform(options: {
    unescape?: boolean;
    minify?: boolean;
    sortKeys?: boolean;
  }) {
    setError(null);
    setCopied(false);

    if (!input.trim()) {
      setOutput("");
      return;
    }

    try {
      let parsed = parseInput(input);
      if (options.unescape) parsed = deepUnescape(parsed);
      if (options.sortKeys) parsed = sortObjectKeys(parsed);

      setOutput(JSON.stringify(parsed, null, options.minify ? 0 : 2));
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : "Invalid JSON input.");
    }
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleLoadSample() {
    setInput(SAMPLE_PAYLOAD);
    setError(null);
    setCopied(false);
    const parsed = deepUnescape(parseInput(SAMPLE_PAYLOAD));
    setOutput(JSON.stringify(parsed, null, 2));
  }

  function handleClear() {
    setInput("");
    setOutput("");
    setError(null);
    setCopied(false);
  }

  return (
  <div className="mx-auto max-w-6xl px-6 py-12 md:px-12 md:py-16">
    {/* Header */}
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Link
          href="/labs"
          className={`${neuButton} px-3 py-1.5 text-white/65 hover:text-white`}
        >
          &lt;- Back to Labs
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          Smart JSON Workbench
        </h1>
      </div>

      <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-surface px-3 py-1.5 font-mono text-xs text-white/55 shadow-neu-inset">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        Runs 100% locally in your browser
      </div>
    </div>

    {/* Action Bar */}
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => transform({ unescape: true })}
        className={`${neuButton} px-4 py-2 text-white hover:text-emerald-300`}
      >
        Unescape &amp; Format
      </button>
      <button
        type="button"
        onClick={() => transform({ unescape: false })}
        className={`${neuButton} px-4 py-2 text-white/80 hover:text-white`}
      >
        Format Only
      </button>
      <button
        type="button"
        onClick={() => transform({ unescape: true, sortKeys: true })}
        className={`${neuButton} px-4 py-2 text-white/80 hover:text-white`}
      >
        Sort Keys
      </button>
      <button
        type="button"
        onClick={() => transform({ unescape: true, minify: true })}
        className={`${neuButton} px-4 py-2 text-white/80 hover:text-white`}
      >
        Minify
      </button>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={handleLoadSample}
          className={`${neuButton} px-3 py-2 text-white/65 hover:text-white`}
        >
          Load Sample
        </button>
        <button
          type="button"
          onClick={handleClear}
          className={`${neuButton} px-3 py-2 text-white/65 hover:text-red-300`}
        >
          Clear
        </button>
      </div>
    </div>

    {/* Error Banner */}
    {error && (
      <div className="mb-6 break-words rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
        {error}
      </div>
    )}

    {/* Side-by-Side Workspace */}
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Pane */}
      <div className="flex min-w-0 flex-col">
        <div className="mb-3 flex h-8 items-center justify-between font-mono text-xs text-white/50">
          <span>RAW INPUT</span>
          <span>{input.length} chars</span>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste raw, minified, or stringified JSON here..."
          spellCheck={false}
          className="h-[55vh] w-full resize-none rounded-2xl border border-white/5 bg-surface p-4 font-mono text-sm text-white/90 placeholder-white/25 shadow-neu-inset focus:border-white/15 focus:outline-none"
        />
      </div>

      {/* Output Pane */}
      <div className="flex min-w-0 flex-col">
        <div className="mb-3 flex h-8 items-center justify-between font-mono text-xs text-white/50">
          <span>OUTPUT</span>
          <button
            type="button"
            disabled={!output}
            onClick={handleCopy}
            className={`${neuButton} px-3 py-1.5 text-white/75 hover:text-emerald-300`}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <textarea
          value={output}
          readOnly
          wrap="off"
          placeholder="Formatted JSON will appear here..."
          spellCheck={false}
          className="h-[55vh] w-full resize-none overflow-x-auto whitespace-pre rounded-2xl border border-white/5 bg-surface p-4 font-mono text-sm text-emerald-300/90 placeholder-white/25 shadow-neu-inset focus:outline-none"
        />
      </div>
    </div>
  </div>
);
}