"use client"; // needs the current URL to highlight the active item

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/config/nav";
import TerminalOverlay from "@/components/terminal/TerminalOverlay";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-surface">
      <nav className="flex flex-wrap items-center justify-between gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-6 md:px-12">
        <Link href="/" className="text-xl font-bold text-white">
          DevaM
        </Link>

        <ul className="order-3 flex w-full items-center justify-center gap-2 sm:order-2 sm:ml-auto sm:mr-3 sm:w-auto sm:gap-3">
          {navItems.map(({ label, href }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`inline-block rounded-xl px-3 py-1.5 text-xs transition sm:px-4 sm:py-2 sm:text-sm ${
                    isActive
                      ? "shadow-neu-inset text-white"
                      : "shadow-neu-raised text-white/70 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="order-2 sm:order-3">
          <TerminalOverlay />
        </div>
      </nav>
    </header>
  );
}