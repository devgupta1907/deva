"use client";

import { useEffect, useRef, useState } from "react";
import type { Profile, Project, StackGroup } from "@/lib/domain/types";

type LogEntry = {
  id: number;
  command?: string;
  meta?: string; // e.g., "GET /api/me -> 200 OK (14ms)"
  lines: string[];
  isError?: boolean;
};

const WELCOME_LOG: LogEntry = {
  id: 0,
  lines: [
    "Welcome to dev@portfolio.",
    "Type 'help' to see available commands, or click a shortcut below.",
  ],
};

const QUICK_COMMANDS = ["whoami", "projects", "stack", "help", "clear"];

export default function TerminalOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([WELCOME_LOG]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K to toggle, Esc to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Auto-scroll to latest output
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Small helper to fetch an API route and measure real latency
  async function fetchApi<T>(url: string) {
    const start = performance.now();
    const res = await fetch(url);
    const ms = Math.round(performance.now() - start);

    if (!res.ok) {
      throw new Error(`GET ${url} -> ${res.status} (${ms}ms)`);
    }

    const data = (await res.json()) as T;
    return { data, meta: `GET ${url} -> ${res.status} OK (${ms}ms)` };
  }

  async function runCommand(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const [cmd, ...rest] = trimmed.split(/\s+/);
    const command = cmd.toLowerCase();
    const arg = rest.join(" ");

    setInput("");

    if (command === "clear") {
      setLogs([]);
      return;
    }

    if (command === "exit") {
      setIsOpen(false);
      return;
    }

    if (command === "help") {
      setLogs((prev) => [
        ...prev,
        {
          id: Date.now(),
          command: trimmed,
          lines: [
            "whoami                Fetch profile from /api/me",
            "projects [tech]       List projects (e.g. 'projects aws')",
            "stack [category]      List tech stack (e.g. 'stack backend')",
            "clear                 Clear terminal output",
            "exit                  Close overlay",
          ],
        },
      ]);
      return;
    }

    setLoading(true);
    try {
      if (command === "whoami") {
        const { data: profile, meta } = await fetchApi<Profile>("/api/me");
        setLogs((prev) => [
          ...prev,
          {
            id: Date.now(),
            command: trimmed,
            meta,
            lines: [
              `${profile.name} — ${profile.role} @ ${profile.company}`,
              `${profile.education.degree}, ${profile.education.institution}`,
              `${profile.location}`,
              `Focus: ${profile.tagline}`,
            ],
          },
        ]);
      } else if (command === "projects") {
        const url = arg
          ? `/api/projects?tech=${encodeURIComponent(arg)}`
          : "/api/projects";
        const { data: projects, meta } = await fetchApi<Project[]>(url);

        const lines =
          projects.length === 0
            ? [`No projects matched "${arg}".`]
            : projects.flatMap((p) => [
                `• ${p.title}`,
                `  ${p.description}`,
                "",
              ]);

        setLogs((prev) => [
          ...prev,
          { id: Date.now(), command: trimmed, meta, lines },
        ]);
      } else if (command === "stack") {
        const url = arg
          ? `/api/stack?category=${encodeURIComponent(arg)}`
          : "/api/stack";
        const { data: groups, meta } = await fetchApi<StackGroup[]>(url);

        const lines =
          groups.length === 0
            ? [`No stack categories matched "${arg}".`]
            : groups.map((g) => `[${g.category}]  ${g.items.join(" · ")}`);

        setLogs((prev) => [
          ...prev,
          { id: Date.now(), command: trimmed, meta, lines },
        ]);
      } else {
        setLogs((prev) => [
          ...prev,
          {
            id: Date.now(),
            command: trimmed,
            isError: true,
            lines: [`Command not found: '${command}'. Type 'help' for options.`],
          },
        ]);
      }
    } catch (err) {
      setLogs((prev) => [
        ...prev,
        {
          id: Date.now(),
          command: trimmed,
          isError: true,
          lines: [err instanceof Error ? err.message : "Request failed."],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loading) {
      void runCommand(input);
    }
  }

  return (
    <>
      {/* Navbar Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open terminal"
        title="Open terminal (Ctrl + K)"
        className="flex items-center gap-2 rounded-xl bg-surface px-3 py-1.5 font-mono text-xs text-white/80 shadow-neu-raised transition hover:text-white active:shadow-neu-inset"
      >
        <span>&gt;_</span>
        <span className="hidden text-[11px] text-white/40 sm:inline">
          Ctrl+K
        </span>
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface font-mono text-sm shadow-neu-raised"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-white/60">
              <span>deva@termX:~</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2 py-1 text-white/50 transition hover:bg-white/5 hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Output Area */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 text-white/85">
              {logs.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  {entry.command && (
                    <div className="text-white">
                      <span className="mr-2 text-emerald-400">$</span>
                      {entry.command}
                    </div>
                  )}
                  {entry.meta && (
                    <div className="text-xs text-white/40">{entry.meta}</div>
                  )}
                  <div
                    className={
                      entry.isError
                        ? "whitespace-pre-wrap text-red-400"
                        : "whitespace-pre-wrap text-white/75"
                    }
                  >
                    {entry.lines.join("\n")}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-white/40">Fetching...</div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick-Tap Chips (useful on mobile & for non-CLI visitors) */}
            <div className="flex flex-wrap gap-2 border-t border-white/5 px-4 py-2">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={loading}
                  onClick={() => void runCommand(cmd)}
                  className="rounded-lg bg-surface px-2.5 py-1 text-xs text-white/60 shadow-neu-raised transition hover:text-white active:shadow-neu-inset disabled:opacity-40"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Input Prompt */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-black/20 px-4 py-3"
            >
              <span className="text-emerald-400">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="Type a command (try 'whoami' or 'projects aws')..."
                className="w-full bg-transparent text-white placeholder-white/30 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
            </form>
          </div>
        </div>
      )}
    </>
  );
}