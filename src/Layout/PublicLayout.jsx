// src/layouts/PublicLayout.tsx
import { Link, Outlet } from "react-router-dom";
import { Search } from "lucide-react";

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top header (full width) */}
      <header className="w-full border-b border-border-blue">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          {/* Logo + Search (left) */}
          <div className="flex w-full items-center gap-3 md:w-[56%]">
            <Link
              to="/"
              aria-label="Planora Home"
              className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-emerald-400 text-white shadow"
            >
              <span className="sr-only">Planora</span>
            </Link>

            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
              />
              <input
                placeholder="Search of events, venues, exams…"
                className="w-full rounded-2xl border border-border-blue bg-white px-10 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          {/* Welcome title (right) */}
          <h1 className="text-center text-xl font-semibold text-dark-blue md:w-[44%] md:text-right md:text-2xl">
            Welcome to Planora Public Interface
          </h1>
        </div>
      </header>

      {/* Routed content (full width container) */}
      <main className="mx-auto w-full max-w-[1400px] px-5 py-6">
        <Outlet />
      </main>
    </div>
  );
}
