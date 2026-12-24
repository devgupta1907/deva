"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  deepUnescape,
  findJsonMatches,
  formatBytes,
  getJsonStats,
  parseInput,
  sortObjectKeys,
} from "@/lib/labs/json";
import JsonTree, { type CollapseSignal } from "@/components/labs/JsonTree";

const neuButton =
  "inline-flex items-center justify-center rounded-xl border border-white/5 bg-surface font-mono text-xs shadow-neu-raised transition hover:border-white/15 active:shadow-neu-inset disabled:pointer-events-none disabled:opacity-40";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB safety cap

const SAMPLE_PAYLOAD = JSON.stringify(
  {
    event: "sqs_message_received",
    timestamp: 1766000000,
    isRetry: false,
    error: null,
    body: JSON.stringify({
      invoiceId: "INV-2026-042",
      amount: 14950.5,
      status: "queued",
      tags: ["gst", "einvoice", "priority"],
      meta: JSON.stringify({ retries: 2, region: "ap-south-1" }),
    }),
  },
  null,
  0
);

type ViewMode = "tree" | "raw";

export default function JsonWorkbench() {
  const [input, setInput] = useState("");
  const [parsedData, setParsedData] = useState<unknown>(undefined);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [copyToast, setCopyToast] = useState<string | null>(null);
  const [collapseSignal, setCollapseSignal] = useState<CollapseSignal>({
    mode: "expand",
    version: 0,
  });

  // 3.1 Live Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  // 3.3 File Import / Drag-and-Drop state
  const [isDragging, setIsDragging] = useState(false);
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasOutput = parsedData !== undefined;

  const stats = useMemo(
    () => (hasOutput ? getJsonStats(parsedData) : null),
    [hasOutput, parsedData]
  );

  const searchResult = useMemo(
    () =>
      hasOutput
        ? findJsonMatches(parsedData, searchQuery)
        : {
            matchedPaths: new Set<string>(),
            ancestorPaths: new Set<string>(),
            orderedMatches: [],
          },
    [hasOutput, parsedData, searchQuery]
  );

  const matchCount = searchResult.orderedMatches.length;
  const safeMatchIdx = matchCount > 0 ? activeMatchIdx % matchCount : 0;
  const activeMatchPath =
    matchCount > 0 ? searchResult.orderedMatches[safeMatchIdx] : null;

  function showToast(message: string) {
    setCopyToast(message);
    setTimeout(() => setCopyToast(null), 1800);
  }

  function transform(
    options: {
      unescape?: boolean;
      minify?: boolean;
      sortKeys?: boolean;
    },
    rawOverride?: string
  ) {
    const raw = rawOverride ?? input;
    setError(null);
    setCopyToast(null);

    if (!raw.trim()) {
      setParsedData(undefined);
      setOutput("");
      return;
    }

    try {
      let parsed = parseInput(raw);
      if (options.unescape) parsed = deepUnescape(parsed);
      if (options.sortKeys) parsed = sortObjectKeys(parsed);

      setParsedData(parsed);
      setOutput(JSON.stringify(parsed, null, options.minify ? 0 : 2));
      setActiveMatchIdx(0);

      if (options.minify) {
        setViewMode("raw");
      }
    } catch (err) {
      setParsedData(undefined);
      setOutput("");
      setError(err instanceof Error ? err.message : "Invalid JSON input.");
    }
  }

  async function handleCopyText(text: string, feedback: string) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    showToast(feedback);
  }

  function handleLoadSample() {
    setInput(SAMPLE_PAYLOAD);
    setSourceFileName(null);
    setSearchQuery("");
    setActiveMatchIdx(0);
    setViewMode("tree");
    transform({ unescape: true }, SAMPLE_PAYLOAD);
  }

  function handleClear() {
    setInput("");
    setParsedData(undefined);
    setOutput("");
    setError(null);
    setCopyToast(null);
    setSearchQuery("");
    setActiveMatchIdx(0);
    setSourceFileName(null);
  }

  function triggerCollapse(mode: CollapseSignal["mode"]) {
    setCollapseSignal((prev) => ({ mode, version: prev.version + 1 }));
  }

  // 3.1 Search navigation
  function handleSearchChange(next: string) {
    setSearchQuery(next);
    setActiveMatchIdx(0);
  }

  function stepMatch(delta: number) {
    if (matchCount === 0) return;
    setActiveMatchIdx((prev) => (prev + delta + matchCount) % matchCount);
  }

  // 3.3 File read (shared by Drag-and-Drop and Import button)
  async function loadJsonFile(file: File) {
    if (file.size > MAX_FILE_BYTES) {
      setError(
        `File is too large (${formatBytes(file.size)}). Max supported size is 10 MB.`
      );
      return;
    }

    try {
      const text = await file.text();
      setInput(text);
      setSourceFileName(file.name);
      setSearchQuery("");
      setActiveMatchIdx(0);
      setViewMode("tree");
      transform({ unescape: true }, text);
      showToast(`Loaded ${file.name}`);
    } catch {
      setError("Could not read the dropped file.");
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void loadJsonFile(file);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void loadJsonFile(file);
    }
    // Reset so selecting the same file twice still triggers onChange
    e.target.value = "";
  }

  // 3.3 Download cleaned output as .json
  function handleDownload() {
    if (!output) return;
    const baseName = sourceFileName
      ? sourceFileName.replace(/\.[^.]+$/, "")
      : "formatted";
    const fileName = `${baseName}.formatted.json`;

    const blob = new Blob([output], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${fileName}`);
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
        {/* Input Pane (with Drag-and-Drop + File Import) */}
        <div className="flex min-w-0 flex-col">
          <div className="mb-3 flex min-h-8 flex-wrap items-center justify-between gap-2 font-mono text-xs text-white/50">
            <div className="flex items-center gap-2">
              <span>RAW INPUT</span>
              {sourceFileName && (
                <span className="max-w-[140px] truncate rounded-md bg-surface px-2 py-0.5 text-[11px] text-brand-blue shadow-neu-inset">
                  {sourceFileName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <span>{input.length} chars</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.txt,.log,application/json,text/plain"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`${neuButton} px-2.5 py-1 text-[11px] text-white/70 hover:text-white`}
              >
                Import .json
              </button>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className="relative flex-1"
          >
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (sourceFileName) setSourceFileName(null);
              }}
              placeholder="Paste raw/stringified JSON here, or drag & drop a .json file..."
              spellCheck={false}
              className={`h-[55vh] w-full resize-none rounded-2xl border bg-surface p-4 font-mono text-sm text-white/90 placeholder-white/25 shadow-neu-inset transition focus:border-white/15 focus:outline-none ${
                isDragging
                  ? "border-dashed border-brand-purple/70 bg-brand-purple/5"
                  : "border-white/5"
              }`}
            />

            {isDragging && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-surface/80 font-mono text-xs text-brand-purple">
                Drop .json file to load &amp; format
              </div>
            )}
          </div>
        </div>

        {/* Output Pane */}
        <div className="flex min-w-0 flex-col">
          <div className="mb-3 flex min-h-8 flex-wrap items-center justify-between gap-2 font-mono text-xs text-white/50">
            <div className="flex flex-wrap items-center gap-2">
              {/* Tree | Raw Toggle */}
              <div className="inline-flex rounded-xl bg-surface p-0.5 shadow-neu-inset">
                <button
                  type="button"
                  onClick={() => setViewMode("tree")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] transition ${
                    viewMode === "tree"
                      ? "bg-surface text-white shadow-neu-raised"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  Tree
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("raw")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] transition ${
                    viewMode === "raw"
                      ? "bg-surface text-white shadow-neu-raised"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  Raw
                </button>
              </div>

              {/* Tree Collapse Controls */}
              {viewMode === "tree" && hasOutput && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerCollapse("expand")}
                    className={`${neuButton} px-2 py-1 text-[11px] text-white/65 hover:text-white`}
                  >
                    Expand
                  </button>
                  {/* <button
                    type="button"
                    onClick={() => triggerCollapse("depth2")}
                    className={`${neuButton} px-2 py-1 text-[11px] text-white/65 hover:text-white`}
                  >
                    Depth 2
                  </button> */}
                  <button
                    type="button"
                    onClick={() => triggerCollapse("collapse")}
                    className={`${neuButton} px-2 py-1 text-[11px] text-white/65 hover:text-white`}
                  >
                    Collapse
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!output}
                onClick={handleDownload}
                className={`${neuButton} px-2.5 py-1 text-[11px] text-white/70 hover:text-brand-blue`}
              >
                Download
              </button>
              <button
                type="button"
                disabled={!output}
                onClick={() => handleCopyText(output, "Copied full JSON!")}
                className={`${neuButton} px-3 py-1 text-[11px] text-white/75 hover:text-emerald-300`}
              >
                {copyToast === "Copied full JSON!" ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* 3.1 Live Search Bar (shown in Tree mode when output exists) */}
          {viewMode === "tree" && hasOutput && (
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-white/5 bg-surface px-3 py-1.5 shadow-neu-inset">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    stepMatch(e.shiftKey ? -1 : 1);
                  }
                }}
                placeholder="Search keys or values..."
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white placeholder-white/30 focus:outline-none"
              />

              {searchQuery.trim() && (
                <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px]">
                  <span
                    className={
                      matchCount > 0 ? "text-brand-purple" : "text-white/35"
                    }
                  >
                    {matchCount > 0
                      ? `${safeMatchIdx + 1} / ${matchCount}`
                      : "0 matches"}
                  </span>
                  <button
                    type="button"
                    disabled={matchCount === 0}
                    onClick={() => stepMatch(-1)}
                    aria-label="Previous match"
                    className={`${neuButton} px-1.5 py-0.5 text-[10px] text-white/70 hover:text-white`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={matchCount === 0}
                    onClick={() => stepMatch(1)}
                    aria-label="Next match"
                    className={`${neuButton} px-1.5 py-0.5 text-[10px] text-white/70 hover:text-white`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="px-1 text-white/40 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Output Body */}
          {viewMode === "tree" && hasOutput ? (
            <JsonTree
              data={parsedData}
              collapseSignal={collapseSignal}
              searchQuery={searchQuery}
              searchResult={searchResult}
              activeMatchPath={activeMatchPath}
              onCopy={handleCopyText}
            />
          ) : (
            <textarea
              value={output}
              readOnly
              wrap="off"
              placeholder="Formatted JSON will appear here..."
              spellCheck={false}
              className="h-[55vh] w-full resize-none overflow-x-auto whitespace-pre rounded-2xl border border-white/5 bg-surface p-4 font-mono text-sm text-emerald-300/90 placeholder-white/25 shadow-neu-inset focus:outline-none"
            />
          )}
        </div>
      </div>

      {/* Payload Stats & Copy Feedback Strip */}
      {stats && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/5 bg-surface px-5 py-3 font-mono text-xs shadow-neu-raised">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/55">
            <span>
              KEYS <strong className="ml-1 text-white">{stats.totalKeys}</strong>
            </span>
            <span>
              MAX DEPTH{" "}
              <strong className="ml-1 text-white">{stats.maxDepth}</strong>
            </span>
            <span>
              PRETTY{" "}
              <strong className="ml-1 text-white">
                {formatBytes(stats.prettyBytes)}
              </strong>
            </span>
            <span>
              MINIFIED{" "}
              <strong className="ml-1 text-emerald-300">
                {formatBytes(stats.minifiedBytes)}
              </strong>
            </span>
          </div>

          {copyToast && (
            <span className="truncate text-emerald-300">{copyToast}</span>
          )}
        </div>
      )}
    </div>
  );
}