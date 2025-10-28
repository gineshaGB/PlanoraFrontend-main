export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* background gradient blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute -top-40 -left-20 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(60% 60% at 50% 50%, #7c3aed 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(60% 60% at 50% 50%, #22d3ee 0%, transparent 70%)",
          }}
        />
      </div>

      {/* center card */}
      <div className="mx-auto grid max-w-xl place-items-center px-6 py-20">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-wider text-white/70">
          <span className="inline-block h-2 w-2 rounded-full bg-rose-400"></span>
          Page not found
        </div>

        <div className="w-full rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.4)] backdrop-blur">
          <div className="flex items-center gap-4">
            <span className="text-6xl font-black leading-none tracking-tighter text-white/90">
              404
            </span>
            <div>
              <h1 className="text-2xl font-semibold">
                This page went exploring
              </h1>
              <p className="mt-1 text-sm text-white/70">
                The link may be broken or the page may have moved.
              </p>
            </div>
          </div>

          {/* quick search */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-6 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              className="mx-2 opacity-70"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M10 18a8 8 0 1 1 5.293-14.293A8 8 0 0 1 10 18m11 3l-6-6"
              />
            </svg>
            <input
              className="h-10 w-full bg-transparent outline-none placeholder:text-white/50"
              placeholder="Search events, venues, exams…"
            />
            <button
              type="submit"
              className="rounded-xl bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20 active:bg-white/25"
            >
              Search
            </button>
          </form>

          {/* actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-black px-4 py-2 text-sm font-semibold hover:opacity-90 active:opacity-80"
            >
              <ArrowLeftIcon />
              Go Home
            </a>
            <a
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium hover:bg-white/10"
            >
              Open Admin
            </a>
            <a
              href="/support"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
            >
              <LifeBuoyIcon />
              Contact Support
            </a>
          </div>
        </div>

        {/* micro copy */}
        <p className="mt-6 text-center text-xs text-white/50">
          Error code: <span className="font-mono">404_NOT_FOUND</span>
        </p>
      </div>
    </div>
  );
}

/* tiny inline icons (no extra libs needed) */
function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M14 7l-5 5l5 5V7zM6 6h2v12H6z" />
    </svg>
  );
}
function LifeBuoyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 22a10 10 0 1 1 10-10a10.011 10.011 0 0 1-10 10m0-18a8 8 0 1 0 8 8a8.009 8.009 0 0 0-8-8m0 13a5 5 0 1 1 5-5a5.006 5.006 0 0 1-5 5m0-8a3 3 0 1 0 3 3a3.006 3.006 0 0 0-3-3zM4.221 4.221l2.122 2.122l-1.414 1.414L2.808 5.635zm13.436 0l1.414 1.414l-2.121 2.121l-1.415-1.414zM4.221 19.779l1.414-1.414l2.121 2.121l-1.414 1.415zM17.657 18.365l2.121 2.121l-1.414 1.415l-2.121-2.122z"
      />
    </svg>
  );
}
