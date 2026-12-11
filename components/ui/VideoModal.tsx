"use client";

import { useEffect, useRef } from "react";
import { FaXmark } from "react-icons/fa6";

type Props = { open: boolean; src: string; title: string; onClose: () => void };

export default function VideoModal({ open, src, title, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // Keep the native <dialog> in sync with the `open` prop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const isFile = src.endsWith(".mp4") || src.endsWith(".webm");

  return (
    <dialog
      ref={ref}
      onClose={onClose} // fires on the Esc key too
      onClick={(e) => e.target === ref.current && onClose()} // click on the dark backdrop
      className="m-auto w-[92vw] max-w-4xl rounded-3xl bg-surface p-0 text-white shadow-neu-raised backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {/* Video only exists while open, so closing stops playback */}
      {open && (
        <div className="p-3">
          <button
            onClick={onClose}
            aria-label="Close video"
            className="mb-3 ml-auto flex h-9 w-9 items-center justify-center rounded-xl text-white/70 shadow-neu-raised transition hover:text-white active:shadow-neu-inset"
          >
            <FaXmark size={16} />
          </button>

          <div className="aspect-video overflow-hidden rounded-2xl bg-black">
            {isFile ? (
              <video src={src} controls autoPlay className="h-full w-full" />
            ) : (
              <iframe
                src={src}
                title={title}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
                className="h-full w-full"
              />
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}