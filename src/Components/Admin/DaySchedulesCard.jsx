/* eslint-disable no-unused-vars */
import { useMemo } from "react";
import { MoreVertical } from "lucide-react";

/** Light-theme tokens to match your look */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
  tableBorder: "border-border-blue",
};

/** utilities */
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const fmtDateKey = (d) =>
  `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(
    d.getDate()
  ).padStart(2, "0")}`;

const fmtTime = (date) => {
  const h = date.getHours();
  const m = date.getMinutes();
  const am = h < 12;
  const hh = ((h + 11) % 12) + 1; // 0..23 -> 1..12
  const mm = String(m).padStart(2, "0");
  return `${hh}.${mm}${am ? "am" : "pm"}`;
};
const fmtRange = (start, end) => `${fmtTime(start)} – ${fmtTime(end)}`;

/**
 * props:
 * - date: Date (selected date)
 * - items: [{ id, title, start, end, location?, code?, audience?, type? }]
 */
export default function DaySchedulesCard({ date, items = [] }) {
  const day = useMemo(() => startOfDay(date || new Date()), [date]);

  const rows = useMemo(() => {
    return (items || [])
      .map((e) => ({
        ...e,
        start: new Date(e.start),
        end: new Date(e.end),
      }))
      .sort((a, b) => +a.start - +b.start);
  }, [items]);

  return (
    <div className={`rounded-2xl border p-5 ${t.card}`}>
      <h3 className={`mb-4 text-lg font-semibold ${t.title}`}>
        Schedules on – {fmtDateKey(day)}
      </h3>

      {/* header (hidden on small screens) */}
      <div
        className={`hidden sm:grid grid-cols-12 items-center px-2 pb-2 text-xs font-medium ${t.subtle}`}
      >
        <div className="col-span-6">Event/Exam</div>
        <div className="col-span-3">Location</div>
        <div className="col-span-2">Time</div>
        <div className="col-span-1" />
      </div>

      <div className={`divide-y ${t.tableBorder}`}>
        {rows.length === 0 ? (
          <div className="py-8 text-center text-sm text-blue-gray">
            No schedules on this day.
          </div>
        ) : (
          rows.map((r) => (
            <div
              key={r.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 py-4 sm:py-3 items-start sm:items-center"
            >
              {/* title / code / audience */}
              <div className="sm:col-span-6">
                <div className="text-sm font-semibold text-dark-blue truncate">
                  {r.title || "Untitled"}
                </div>
                <div className="text-[11px] text-blue-gray truncate">
                  {r.code ? r.code : r.type ? r.type.toUpperCase() : ""}
                  {r.audience ? ` • ${r.audience}` : ""}
                </div>
              </div>

              {/* location */}
              <div className="sm:col-span-3 text-sm text-blue-gray truncate">
                <span className="sm:hidden font-medium text-dark-blue">
                  Venue:{" "}
                </span>
                {r.location || "—"}
              </div>

              {/* time */}
              <div className="sm:col-span-2 text-sm text-blue-gray">
                <span className="sm:hidden font-medium text-dark-blue">
                  Time:{" "}
                </span>
                {r.start && r.end ? fmtRange(r.start, r.end) : "—"}
              </div>

              {/* actions */}
              <div className="sm:col-span-1 flex justify-end sm:justify-end">
                <button
                  className="rounded-full p-1.5 text-blue-gray hover:bg-light-blue transition"
                  aria-label="More"
                >
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
