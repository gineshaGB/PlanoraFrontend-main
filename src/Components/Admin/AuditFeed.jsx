import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  CalendarCheck,
  FileText,
  Clock,
} from "lucide-react";

/**
 * Enhanced AuditFeed (scrollable + 6 visible initially)
 */
export default function AuditFeed({ items, loading = false }) {
  const defaultItems = [
    {
      id: 1,
      title: 'Exam "Midterm Physical II" scheduled',
      type: "schedule",
      ago: "2 hours ago",
    },
    {
      id: 2,
      title: 'Created event "Robotic Workshop"',
      type: "create",
      ago: "4 hours ago",
    },
    {
      id: 3,
      title: 'Updated event "Robotic Workshop"',
      type: "update",
      ago: "4 hours ago",
    },
    {
      id: 4,
      title: 'Deleted event "Old Draft"',
      type: "delete",
      ago: "yesterday",
    },
    {
      id: 5,
      title: 'Created event "Chemistry Lab"',
      type: "create",
      ago: "2 days ago",
    },
    {
      id: 6,
      title: 'Scheduled exam "Final SE4003"',
      type: "schedule",
      ago: "3 days ago",
    },
    {
      id: 7,
      title: 'Deleted event "Cancelled Fair"',
      type: "delete",
      ago: "4 days ago",
    },
  ];

  const data = items ?? defaultItems;

  const [q, setQ] = useState("");
  const [activeType, setActiveType] = useState("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return data.filter((it) => {
      const matchesType =
        activeType === "all" ? true : (it.type || "other") === activeType;
      if (!query) return matchesType;
      const hay = [it.title, it.actor].filter(Boolean).join(" ").toLowerCase();
      return matchesType && hay.includes(query);
    });
  }, [data, q, activeType]);

  const grouped = useMemo(() => groupByDateLabel(filtered), [filtered]);

  // Limit to first 6 visible by default
  const visibleItems = grouped.slice(0, 6);

  return (
    <div className="rounded-2xl border border-border-blue bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Audit Feed</h3>
          <p className="text-xs text-slate-500">{filtered.length} events</p>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Search size={16} className="text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search events…"
              className="h-6 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
            {["all", "create", "update", "delete", "schedule"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={[
                  "px-3 py-1.5 text-xs rounded-full capitalize",
                  activeType === t
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100",
                ].join(" ")}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable List */}
      <div className="max-h-[400px] overflow-y-auto pr-2 custom-scroll">
        {loading ? (
          <SkeletonList />
        ) : filtered.length === 0 ? (
          <EmptyState
            onReset={() => {
              setQ("");
              setActiveType("all");
            }}
          />
        ) : (
          <ul className="space-y-6">
            {visibleItems.map(({ label, events }) => (
              <li key={label}>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </h4>
                <ul className="mt-2 space-y-4">
                  {events.map((it, i) => (
                    <FeedItem
                      key={it.id}
                      it={it}
                      showLine={i !== events.length - 1}
                    />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---- FeedItem ---- */
function FeedItem({ it, showLine }) {
  const { Icon, styles } = iconAndStyles(it.type);
  return (
    <li className="relative pl-10">
      <span
        className={[
          "absolute left-0 top-2 grid h-6 w-6 place-items-center rounded-full border",
          styles.bg,
          styles.border,
        ].join(" ")}
      >
        <Icon size={14} className={styles.icon} />
      </span>
      <p className="text-sm text-slate-800">{it.title}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
        <Clock size={12} /> {it.ago || "just now"}
        {it.actor && (
          <>
            <span aria-hidden="true">•</span>
            <span>by {it.actor}</span>
          </>
        )}
      </p>
      {showLine && (
        <span className="absolute left-[11px] top-7 h-6 w-px bg-slate-200" />
      )}
    </li>
  );
}

/* ---- Helpers ---- */
function iconAndStyles(type = "other") {
  const map = {
    create: {
      Icon: Plus,
      styles: {
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        icon: "text-emerald-600",
      },
    },
    update: {
      Icon: Edit3,
      styles: {
        bg: "bg-amber-50",
        border: "border-amber-200",
        icon: "text-amber-600",
      },
    },
    delete: {
      Icon: Trash2,
      styles: {
        bg: "bg-rose-50",
        border: "border-rose-200",
        icon: "text-rose-600",
      },
    },
    schedule: {
      Icon: CalendarCheck,
      styles: {
        bg: "bg-sky-50",
        border: "border-sky-200",
        icon: "text-sky-600",
      },
    },
    other: {
      Icon: FileText,
      styles: {
        bg: "bg-slate-50",
        border: "border-slate-200",
        icon: "text-slate-600",
      },
    },
  };
  return map[type] || map.other;
}

function groupByDateLabel(items) {
  const today = new Date();
  const yday = new Date(today);
  yday.setDate(today.getDate() - 1);
  const map = new Map();
  for (const it of items) {
    const ago = (it.ago || "").toLowerCase();
    let label = "Earlier";
    if (ago.includes("today")) label = "Today";
    else if (ago.includes("yesterday")) label = "Yesterday";
    else if (ago.includes("day")) label = ago;
    if (!map.has(label)) map.set(label, []);
    map.get(label).push(it);
  }
  return Array.from(map, ([label, events]) => ({ label, events }));
}

/* ---- Skeleton ---- */
function SkeletonList() {
  return (
    <ul className="space-y-4 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <li key={i} className="relative pl-10">
          <span className="absolute left-0 top-2 h-6 w-6 rounded-full bg-slate-100" />
          <div className="h-3 w-2/3 rounded bg-slate-100" />
          <div className="mt-2 h-2 w-32 rounded bg-slate-100" />
        </li>
      ))}
    </ul>
  );
}

/* ---- Empty ---- */
function EmptyState({ onReset }) {
  return (
    <div className="grid place-items-center rounded-xl border border-slate-200 bg-slate-50 py-10 text-center">
      <div className="mx-auto max-w-xs space-y-3">
        <div className="mx-auto h-10 w-10 rounded-full bg-slate-200" />
        <p className="text-sm text-slate-600">No events found.</p>
        <button
          onClick={onReset}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}
