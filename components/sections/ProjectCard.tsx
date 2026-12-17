"use client"; // remembers whether the video is open

import { useState } from "react";
import { FaPlay } from "react-icons/fa6";
import VideoModal from "@/components/ui/VideoModal";
import type { Project } from "@/lib/domain/types";

export default function ProjectCard({ project }: { project: Project }) {
  const [playing, setPlaying] = useState(false);

  return (
    <article className="rounded-3xl bg-surface p-6 shadow-neu-raised">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-semibold">{project.title}</h3>

        {project.video && (
          <button
            onClick={() => setPlaying(true)}
            aria-label={`Watch ${project.title} demo`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/70 shadow-neu-raised transition hover:text-white active:shadow-neu-inset"
          >
            <FaPlay size={14} />
          </button>
        )}
      </div>

      <p className="mt-3 text-white/70">{project.description}</p>

      {project.video && (
        <VideoModal
          open={playing}
          src={project.video}
          title={project.title}
          onClose={() => setPlaying(false)}
        />
      )}
    </article>
  );
}