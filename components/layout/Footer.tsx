import type { IconType } from "react-icons";
import { FaEnvelope, FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { portfolioRepo } from "@/lib/repositories";

const socials = await portfolioRepo.getSocials();

// Maps the names in config to the actual icons
const icons: Record<string, IconType> = {
  Instagram: FaInstagram,
  GitHub: FaGithub,
  LinkedIn: FaLinkedinIn,
  Email: FaEnvelope,
};

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-6 md:px-12">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-white/60">
          © 2026 DevaM. All rights reserved.
        </p>

        <ul className="flex gap-3">
          {socials.map(({ name, href }: { name: string; href: string }) => {
            const Icon = icons[name];
            return (
              <li key={name}>
                <a
                  href={href}
                  aria-label={name}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 shadow-neu-raised transition hover:text-white active:shadow-neu-inset"
                >
                  <Icon size={18} />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}