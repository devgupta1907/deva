"use client";

import { useEffect, useRef, useState } from "react";
import { buildJsonPath, type SearchResult } from "@/lib/labs/json";

export type CollapseSignal = {
  mode: "expand" | "collapse" | "depth2";
  version: number;
};

type JsonTreeProps = {
  data: unknown;
  collapseSignal: CollapseSignal;
  searchQuery: string;
  searchResult: SearchResult;
  activeMatchPath: string | null;
  onCopy: (text: string, feedback: string) => void;
};

type NodeProps = {
  label?: string | number;
  value: unknown;
  path: string;
  depth: number;
  isLast: boolean;
  collapseSignal: CollapseSignal;
  searchQuery: string;
  searchResult: SearchResult;
  activeMatchPath: string | null;
  onCopy: (text: string, feedback: string) => void;
};

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;

  const lowerText = text.toLowerCase();
  const lowerQuery = q.toLowerCase();
  const parts: React.ReactNode[] = [];

  let start = 0;
  let idx = lowerText.indexOf(lowerQuery, start);

  while (idx !== -1) {
    if (idx > start) {
      parts.push(text.slice(start, idx));
    }
    parts.push(
      <mark
        key={idx}
        className="rounded bg-brand-purple/35 px-0.5 text-white"
      >
        {text.slice(idx, idx + q.length)}
      </mark>
    );
    start = idx + q.length;
    idx = lowerText.indexOf(lowerQuery, start);
  }

  if (start < text.length) {
    parts.push(text.slice(start));
  }

  return <>{parts}</>;
}

function renderPrimitive(value: unknown, query: string) {
  if (value === null) {
    return (
      <span className="text-brand-pink/80">
        <HighlightText text="null" query={query} />
      </span>
    );
  }
  if (typeof value === "boolean") {
    return (
      <span className="text-brand-purple">
        <HighlightText text={String(value)} query={query} />
      </span>
    );
  }
  if (typeof value === "number") {
    return (
      <span className="text-brand-blue">
        <HighlightText text={String(value)} query={query} />
      </span>
    );
  }
  if (typeof value === "string") {
    return (
      <span className="text-emerald-300">
        <HighlightText text={JSON.stringify(value)} query={query} />
      </span>
    );
  }
  return <span className="text-white/75">{String(value)}</span>;
}

function formatCopyValue(value: unknown): string {
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

function JsonNode({
  label,
  value,
  path,
  depth,
  isLast,
  collapseSignal,
  searchQuery,
  searchResult,
  activeMatchPath,
  onCopy,
}: NodeProps) {
  const isArray = Array.isArray(value);
  const isObject = value !== null && typeof value === "object" && !isArray;
  const isContainer = isArray || isObject;

  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (collapseSignal.version === 0) return;
    if (collapseSignal.mode === "expand") setIsOpen(true);
    else if (collapseSignal.mode === "collapse") setIsOpen(false);
    else if (collapseSignal.mode === "depth2") setIsOpen(depth < 2);
  }, [collapseSignal.mode, collapseSignal.version, depth]);

  // Auto-expand this branch whenever a descendant matches the active search
  useEffect(() => {
    if (searchQuery.trim() && searchResult.ancestorPaths.has(path)) {
      setIsOpen(true);
    }
  }, [searchQuery, searchResult, path]);

  const isActiveMatch = activeMatchPath === path;
  const rowHighlight = isActiveMatch
    ? "rounded-md bg-brand-purple/20 ring-1 ring-brand-purple/50"
    : "";

  const comma = isLast ? "" : ",";

  const keyPrefix =
    label !== undefined ? (
      typeof label === "number" ? (
        <span className="mr-1.5 text-white/35">{label}:</span>
      ) : (
        <span className="mr-1.5 text-white/90">
          &quot;
          <HighlightText text={label} query={searchQuery} />
          &quot;
          <span className="text-white/45">:</span>
        </span>
      )
    ) : null;

  const hoverActions = (
    <span className="ml-3 inline-flex items-center gap-1.5 opacity-0 transition group-hover/row:opacity-100 focus-within:opacity-100">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCopy(path, `Copied path: ${path}`);
        }}
        className="rounded-md border border-white/10 bg-surface px-1.5 py-0.5 text-[10px] text-white/60 shadow-neu-raised hover:text-brand-blue active:shadow-neu-inset"
      >
        Path
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCopy(formatCopyValue(value), `Copied value at ${path}`);
        }}
        className="rounded-md border border-white/10 bg-surface px-1.5 py-0.5 text-[10px] text-white/60 shadow-neu-raised hover:text-emerald-300 active:shadow-neu-inset"
      >
        Value
      </button>
    </span>
  );

  // Leaf node (string, number, boolean, null)
  if (!isContainer) {
    return (
      <div
        data-json-path={path}
        className={`group/row flex items-center whitespace-nowrap px-1 py-0.5 leading-6 ${rowHighlight}`}
      >
        <span className="inline-block w-4 shrink-0" />
        {keyPrefix}
        {renderPrimitive(value, searchQuery)}
        <span className="text-white/40">{comma}</span>
        {hoverActions}
      </div>
    );
  }

  // Container node (Array or Object)
  const entries: [string | number, unknown][] = isArray
    ? value.map((item, idx) => [idx, item])
    : Object.entries(value as Record<string, unknown>);

  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";
  const countLabel = isArray
    ? `${entries.length} ${entries.length === 1 ? "item" : "items"}`
    : `${entries.length} ${entries.length === 1 ? "key" : "keys"}`;

  if (entries.length === 0) {
    return (
      <div
        data-json-path={path}
        className={`group/row flex items-center whitespace-nowrap px-1 py-0.5 leading-6 ${rowHighlight}`}
      >
        <span className="inline-block w-4 shrink-0" />
        {keyPrefix}
        <span className="text-white/55">
          {openBracket}
          {closeBracket}
        </span>
        <span className="text-white/40">{comma}</span>
        {hoverActions}
      </div>
    );
  }

  return (
    <div>
      {/* Container Header Row */}
      <div
        data-json-path={path}
        className={`group/row flex items-center whitespace-nowrap px-1 py-0.5 leading-6 ${rowHighlight}`}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Collapse node" : "Expand node"}
          className="mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] text-white/45 transition hover:bg-white/10 hover:text-white"
        >
          {isOpen ? "▾" : "▸"}
        </button>

        {keyPrefix}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-left"
        >
          <span className="text-white/55">{openBracket}</span>
          {!isOpen && (
            <>
              <span className="rounded bg-white/5 px-1.5 py-0.5 text-[11px] text-white/45">
                {countLabel}
              </span>
              <span className="text-white/55">{closeBracket}</span>
              <span className="text-white/40">{comma}</span>
            </>
          )}
        </button>

        {hoverActions}
      </div>

      {/* Children */}
      {isOpen && (
        <>
          <div className="ml-2 border-l border-white/10 pl-4">
            {entries.map(([childKey, childVal], idx) => (
              <JsonNode
                key={String(childKey)}
                label={childKey}
                value={childVal}
                path={buildJsonPath(path, childKey)}
                depth={depth + 1}
                isLast={idx === entries.length - 1}
                collapseSignal={collapseSignal}
                searchQuery={searchQuery}
                searchResult={searchResult}
                activeMatchPath={activeMatchPath}
                onCopy={onCopy}
              />
            ))}
          </div>
          <div className="flex items-center whitespace-nowrap px-1 py-0.5 leading-6">
            <span className="inline-block w-4 shrink-0" />
            <span className="text-white/55">{closeBracket}</span>
            <span className="text-white/40">{comma}</span>
          </div>
        </>
      )}
    </div>
  );
}

export default function JsonTree({
  data,
  collapseSignal,
  searchQuery,
  searchResult,
  activeMatchPath,
  onCopy,
}: JsonTreeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll the active match smoothly into view inside the tree container
  useEffect(() => {
    if (!activeMatchPath || !containerRef.current) return;
    const escaped = CSS.escape(activeMatchPath);
    const el = containerRef.current.querySelector(
      `[data-json-path="${escaped}"]`
    );
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activeMatchPath]);

  return (
    <div
      ref={containerRef}
      className="h-[55vh] w-full overflow-auto rounded-2xl border border-white/5 bg-surface p-4 font-mono text-sm shadow-neu-inset"
    >
      <JsonNode
        value={data}
        path="$"
        depth={0}
        isLast={true}
        collapseSignal={collapseSignal}
        searchQuery={searchQuery}
        searchResult={searchResult}
        activeMatchPath={activeMatchPath}
        onCopy={onCopy}
      />
    </div>
  );
}