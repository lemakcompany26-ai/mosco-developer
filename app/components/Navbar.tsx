
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Reviews", href: "/reviews" },
  { name: "Contact", href: "/contact" },
  { name: "Trainings", href: "/trainings" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-5 py-5">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold text-white">
              M
            </div>
            <span className="text-xl font-bold tracking-wider text-white">
              MOSCO<span className="text-blue-500">DEV.</span>
            </span>
          </Link>

          <nav className="flex w-full flex-wrap items-center gap-x-6 gap-y-4 md:w-auto">
            {links.map((link) => {
              const active = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm transition ${
                    active
                      ? "font-semibold text-blue-400"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <Link
              href="/contact"
              className="rounded-xl border border-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              Hire Me ↗
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
