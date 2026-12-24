import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Labs",
  description:
    "Small, ad-free developer utilities that run 100% locally in your browser.",
};

const TOOLS = [
  {
    title: "Smart JSON Workbench",
    description:
      "Recursively unescape stringified JSON from logs or queues, format, minify, and sort keys alphabetically.",
    href: "/labs/json",
    tag: "JSON",
  },
];

export default function LabsPage() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-12 md:py-24">
      <div className="mb-12 space-y-3">
        <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
          Labs
        </h1>
        <p className="max-w-2xl text-base text-white/65">
          Small developer utilities I actually use. Everything runs 100% locally
          in your browser—no payloads ever leave your tab.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex flex-col justify-between rounded-2xl border border-white/5 bg-surface p-6 shadow-neu-raised transition hover:border-white/15 active:shadow-neu-inset"
          >
            <div>
              <span className="inline-block rounded-lg bg-surface px-2.5 py-1 font-mono text-xs text-white/60 shadow-neu-inset">
                {tool.tag}
              </span>
              <h2 className="mt-4 text-xl font-semibold text-white group-hover:text-white">
                {tool.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {tool.description}
              </p>
            </div>
            <span className="mt-6 font-mono text-xs text-white/40 transition group-hover:text-white/80">
              Open tool -&gt;
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
