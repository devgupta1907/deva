"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/domain/types";

export default function ProjectCard({ project }: { project: Project }) {
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;

    const checkOverflow = () => {
      // +1px buffer avoids false positives from fractional display scaling
      setIsTruncated(el.scrollHeight > el.clientHeight + 1);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [project.description, expanded]);

  return (
    <article className="flex flex-col rounded-3xl bg-surface p-6 shadow-neu-raised">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-semibold">{project.title}</h3>
      </div>

      <p
        ref={textRef}
        className={`mt-3 min-h-[4.875rem] whitespace-pre-line leading-relaxed text-white/70 ${
          expanded ? "" : "line-clamp-3"
        }`}
      >
        {project.description}
      </p>

      <div className="mt-4 flex h-8 items-center">
        {(isTruncated || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-xl border border-white/5 bg-surface px-3 py-1 font-mono text-xs text-white/70 shadow-neu-raised transition hover:border-white/15 hover:text-white active:shadow-neu-inset"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
    </article>
  );
}