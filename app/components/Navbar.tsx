
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  {
  name: "Download Android App",
  href: "https://bucket.appilix.com/app-apk-c138a040a07a4a67b36b4c3d8979d3b0-1797448533.apk",
  description: "Install the MOSCO DEVELOPER Android app"
},
  { name: "Home", href: "/", description: "Welcome to MOSCO Developer" },
  { name: "About", href: "/about", description: "Learn about MOSCO Developer" },
  { name: "Services", href: "/services", description: "Explore development services" },
  { name: "Portfolio", href: "/portfolio", description: "View projects and builds" },
  { name: "Reviews", href: "/reviews", description: "Read client feedback" },
  { name: "Testimonials", href: "/testimonials", description: "Watch client video testimonials" },
  { name: "News & Updates", href: "/news", description: "Latest announcements and updates" },
  { name: "Contact", href: "/contact", description: "Start a project" },
  { name: "Trainings", href: "/trainings", description: "Explore training programmes" },
  {
  name: "Admin Dashboard",
  href: "/admin",
  description: "Administrator sign-in and management for only our secure 🔐 Mosco the ceo himself only"
},
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-xl">
      <div className="relative mx-auto max-w-7xl px-5 py-4">
        <div className="flex items-center justify-between gap-4">

          {/* MOSCO BRAND */}
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold text-white">
              M
            </div>

            <span className="text-xl font-bold tracking-wider text-white">
              MOSCO<span className="text-blue-500">DEV.</span>
            </span>
          </Link>

          {/* RIGHT-SIDE HAMBURGER */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mosco-navigation"
            className="flex h-12 w-12 flex-col items-center justify-center gap-[6px] rounded-xl border border-white/15 bg-white/5 transition hover:border-blue-500 hover:bg-blue-600/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <span
              className={`h-[2px] w-6 rounded-full bg-white transition-all duration-300 ${
                menuOpen ? "translate-y-[8px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-6 rounded-full bg-white transition-all duration-300 ${
                menuOpen ? "scale-0 opacity-0" : ""
              }`}
            />
            <span
              className={`h-[2px] w-6 rounded-full bg-white transition-all duration-300 ${
                menuOpen ? "-translate-y-[8px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>

        {/* NAVIGATION DROPDOWN */}
        <div
          id="mosco-navigation"
          aria-hidden={!menuOpen}
          className={`absolute right-4 top-full mt-2 w-[min(360px,calc(100vw-32px))] origin-top-right rounded-2xl border border-white/10 bg-[#0b192b] p-4 shadow-2xl shadow-black/40 transition-all duration-200 ${
            menuOpen
              ? "visible translate-y-0 scale-100 opacity-100"
              : "invisible -translate-y-2 scale-95 opacity-0 pointer-events-none"
          }`}
        >
          <div className="mb-4 border-b border-white/10 px-2 pb-4">
            <p className="text-xs font-semibold uppercase tracking-[2px] text-blue-400">
              MOSCO DEVELOPER
            </p>

            <h2 className="mt-2 text-lg font-bold text-white">
              Explore Our Website
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Discover all our pages, projects and services.
            </p>
          </div>

          <nav aria-label="Main navigation" className="max-h-[65vh] space-y-1 overflow-y-auto">
            {links.map((link, index) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                    active
                      ? "border border-blue-500/20 bg-blue-600/15"
                      : "hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      active
                        ? "bg-blue-600 text-white"
                        : "bg-white/5 text-slate-400"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm font-semibold ${
                        active ? "text-blue-400" : "text-white"
                      }`}
                    >
                      {link.name}
                    </span>

                    <span className="mt-0.5 block text-xs text-slate-500">
                      {link.description}
                    </span>
                  </span>

                  {active && (
                    <span className="h-2 w-2 rounded-full bg-blue-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              Hire Me <span aria-hidden="true">↗</span>
            </Link>

            <p className="mt-3 text-center text-[10px] tracking-wider text-slate-500">
              BUILD • AUTOMATE • GROW
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
