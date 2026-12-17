"use client"; // needs the current URL to highlight the active item

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/config/nav";
import TerminalOverlay from "@/components/terminal/TerminalOverlay";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-surface">
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <Link href="/" className="text-xl font-bold text-white">
          DevaM
        </Link>

        <ul className="flex gap-3">
          {navItems.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className={`rounded-xl px-4 py-2 text-sm transition ${
                  pathname === href
                    ? "shadow-neu-inset text-white"
                    : "shadow-neu-raised text-white/70 hover:text-white"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
          <TerminalOverlay />
        </ul>
      </nav>
    </header>
  );
}
