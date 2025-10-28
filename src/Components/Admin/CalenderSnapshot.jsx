/* eslint-disable no-unused-vars */
import { useMemo, useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

/* ---------- date helpers ---------- */
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const toKey = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const startOfWeek = (date = new Date()) => {
  const d = startOfDay(date);
  d.setDate(d.getDate() - d.getDay()); // Sunday
  return d;
};
const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
const fmtMonth = (d) =>
  d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
const fmtDayNum = (d) => d.toLocaleDateString(undefined, { day: "2-digit" });

const MIN_HOUR = 8;
const MAX_HOUR = 20;
const minutesSinceStart = (date) => date.getHours() * 60 + date.getMinutes();

/* ---------- UI tokens ---------- */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
  chip: "bg-light-blue border-border-blue",
  field: "bg-light-blue border-border-blue",
  fieldHover: "hover:bg-slate-100",
  cell: "bg-white border-border-blue hover:bg-light-blue",
  todayBorder: "border-sky-300",
  selectedRing: "ring-2 ring-sky-400/70",
  divider: "bg-border-blue",
};

/* ---------- main component ---------- */
export default function CalendarSnapshot({
  events = [],
  initialView = "week",
  onSelectDate,
  title = "Calendar Snapshot",
  initialDate,
}) {
  const initial = initialDate ? new Date(initialDate) : new Date();

  const [view, setView] = useState(initialView);
  const [anchor, setAnchor] = useState(initial);
  const [selected, setSelected] = useState(startOfDay(initial));
  const [query, setQuery] = useState("");
  const [jump, setJump] = useState("");

  const didAutoAnchor = useRef(false);
  useEffect(() => {
    if (didAutoAnchor.current || initialDate) return;
    if (!events.length) return;
    const earliest = new Date(
      Math.min(...events.map((e) => +new Date(e.start)))
    );
    setAnchor(earliest);
    setSelected(startOfDay(earliest));
    didAutoAnchor.current = true;
  }, [events, initialDate]);

  const weekStart = useMemo(() => startOfWeek(anchor), [anchor]);
  const weekDays = useMemo(
    () => [...Array(7)].map((_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const handlePrev = () =>
    setAnchor((d) => addDays(d, view === "week" ? -7 : -1));
  const handleNext = () =>
    setAnchor((d) => addDays(d, view === "week" ? +7 : +1));
  const handleToday = () => {
    const tday = new Date();
    setAnchor(tday);
    setSelected(startOfDay(tday));
  };
  const handleJump = () => {
    if (!jump) return;
    const [y, m, da] = jump.split("-").map(Number);
    if (y && m && da) {
      const d = new Date(y, m - 1, da);
      setAnchor(d);
      setSelected(startOfDay(d));
      onSelectDate?.(d);
    }
  };

  const normEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .map((e) => ({
        ...e,
        start: typeof e.start === "string" ? new Date(e.start) : e.start,
        end: typeof e.end === "string" ? new Date(e.end) : e.end,
        color: e.color || "bg-blue-400",
      }))
      .filter((e) => (q ? e.title.toLowerCase().includes(q) : true));
  }, [events, query]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    normEvents.forEach((e) => {
      const k = toKey(startOfDay(e.start));
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(e);
    });
    return map;
  }, [normEvents]);

  return (
    <div
      className={`rounded-2xl border p-3 sm:p-4 md:p-5 ${t.card} w-full overflow-hidden`}
    >
      {/* Header */}
      <div className="mb-4 flex flex-col sm:flex-wrap sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className={`text-base sm:text-lg font-semibold ${t.title}`}>
            {title}
          </h3>
          <div className={`text-xs sm:text-sm ${t.subtle}`}>
            {fmtMonth(anchor)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <input
            type="date"
            value={jump}
            onChange={(e) => setJump(e.target.value)}
            className={`h-9 rounded-xl border px-2 sm:px-3 text-xs sm:text-sm outline-none ${t.field} text-blue-gray w-[45%] sm:w-auto`}
          />
          <button
            onClick={handleJump}
            className={`rounded-xl border px-2 sm:px-3 py-1 text-xs sm:text-sm text-blue-gray ${t.field} ${t.fieldHover}`}
          >
            Go
          </button>

          <button
            onClick={() => {
              if (!events.length) return;
              const earliest = new Date(
                Math.min(...events.map((e) => +new Date(e.start)))
              );
              setAnchor(earliest);
              setSelected(startOfDay(earliest));
              onSelectDate?.(earliest);
            }}
            className={`rounded-xl border px-2 sm:px-3 py-1 text-xs sm:text-sm text-blue-gray ${t.field} ${t.fieldHover}`}
          >
            First
          </button>

          <div
            className={`flex items-center gap-1 sm:gap-2 rounded-xl border px-2 ${t.field} flex-1 sm:flex-initial`}
          >
            <CalendarDays size={14} className="opacity-70 text-blue-gray" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find…"
              className="h-8 bg-transparent outline-none text-xs sm:text-sm placeholder:opacity-60 text-blue-gray w-full"
            />
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={handlePrev}
              className={`grid h-8 w-8 place-items-center rounded-xl border ${t.field} ${t.fieldHover}`}
            >
              <ChevronLeft size={16} className="text-blue-gray" />
            </button>
            <button
              onClick={handleNext}
              className={`grid h-8 w-8 place-items-center rounded-xl border ${t.field} ${t.fieldHover}`}
            >
              <ChevronRight size={16} className="text-blue-gray" />
            </button>
            <button
              onClick={handleToday}
              className="rounded-xl bg-light-blue text-blue-gray px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium hover:opacity-90"
            >
              Today
            </button>
          </div>

          <div
            className={`ml-0 sm:ml-1 flex items-center text-blue-gray gap-1 font-semibold rounded-full border p-1 ${t.chip}`}
          >
            <button
              onClick={() => setView("day")}
              className={`px-2 py-1 rounded-full text-xs sm:text-sm ${
                view === "day" ? "bg-primary text-secondary" : ""
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setView("week")}
              className={`px-2 py-1 rounded-full text-xs sm:text-sm ${
                view === "week" ? "bg-primary text-secondary" : ""
              }`}
            >
              Week
            </button>
          </div>
        </div>
      </div>

      {view === "week" ? (
        <WeekGrid
          days={weekDays}
          eventsByDay={eventsByDay}
          selected={selected}
          onSelect={(d) => {
            const s = startOfDay(d);
            setSelected(s);
            onSelectDate?.(s);
          }}
        />
      ) : (
        <DayTimeline
          date={startOfDay(anchor)}
          events={eventsByDay.get(toKey(startOfDay(anchor))) || []}
        />
      )}
    </div>
  );
}

/* ---------- Week view ---------- */
function WeekGrid({ days, eventsByDay, selected, onSelect }) {
  return (
    <div className="sm:overflow-x-visible overflow-x-auto w-full">
      <div
        className={`min-w-[700px] grid grid-cols-7 gap-2 sm:gap-3 text-center text-[10px] sm:text-xs ${t.subtle}`}
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className="mt-2 min-w-[250px] grid grid-cols-7 gap-2 sm:gap-3">
        {days.map((d) => {
          const key = toKey(d);
          const items = eventsByDay.get(key) || [];
          const isToday = sameDay(d, new Date());
          const isSelected = sameDay(d, selected);

          return (
            <button
              key={key}
              onClick={() => onSelect(d)}
              className={[
                "h-12 md:h-28 rounded-xl border p-1.5 sm:p-2 flex flex-col text-left transition-colors shrink-0",
                t.cell,
                isToday ? t.todayBorder : "",
                isSelected ? t.selectedRing : "",
              ].join(" ")}
            >
              <div className="text-[10px] sm:text-xs flex items-center justify-between">
                <span className={t.subtle}>{fmtDayNum(d)}</span>
                {isToday && (
                  <span className="rounded-full bg-sky-400/20 px-1 sm:px-2 py-[1px] text-[8px] sm:text-[10px] text-sky-700 hidden md:block">
                    Today
                  </span>
                )}
              </div>
              <div className="mt-1 flex-1 space-y-1.5">
                {items.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    className={`h-2 rounded-full ${ev.color || "bg-blue-400"}`}
                    title={ev.title}
                  />
                ))}
                {items.length > 3 && (
                  <div className={`text-[8px] sm:text-[10px] ${t.subtle}`}>
                    +{items.length - 3} more
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Day (timeline) view ---------- */
function DayTimeline({ date, events }) {
  const hours = [...Array(MAX_HOUR - MIN_HOUR + 1)].map((_, i) => i + MIN_HOUR);
  const totalMinutes = (MAX_HOUR - MIN_HOUR) * 60;

  const positioned = events.map((e, idx) => {
    const s = new Date(e.start),
      en = new Date(e.end);
    const clampStart = Math.max(MIN_HOUR * 60, minutesSinceStart(s));
    const clampEnd = Math.min(MAX_HOUR * 60, minutesSinceStart(en));
    const top = ((clampStart - MIN_HOUR * 60) / totalMinutes) * 100;
    const height = Math.max(6, ((clampEnd - clampStart) / totalMinutes) * 100);
    const left = (idx % 3) * 2;
    const width = 100 - left - 2;
    return { ...e, top, height, left, width };
  });

  return (
    <div className="mt-2 grid grid-cols-[40px_1fr] sm:grid-cols-[56px_1fr] gap-2 sm:gap-3 overflow-y-auto max-h-[70vh]">
      {/* hour labels */}
      <div className="relative">
        <div className="relative h-[720px]">
          {hours.map((h) => (
            <div key={h} className="relative h-[60px]">
              <div
                className={`absolute -right-1 top-0 translate-x-full text-[8px] sm:text-[10px] ${t.subtle}`}
              >
                {h.toString().padStart(2, "0")}:00
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* timeline grid */}
      <div
        className={`relative h-[720px] rounded-xl border overflow-hidden ${t.cell}`}
      >
        {hours.map((h, i) => (
          <div
            key={h}
            className={`absolute left-0 right-0 h-px ${t.divider}`}
            style={{ top: `${(i / (hours.length - 1)) * 100}%` }}
          />
        ))}

        {positioned.map((e) => (
          <div
            key={e.id}
            className={`absolute rounded-md p-1.5 sm:p-2 text-[10px] sm:text-xs text-black ${e.color}`}
            style={{
              top: `${e.top}%`,
              height: `${e.height}%`,
              left: `${e.left}%`,
              width: `${e.width}%`,
              boxShadow: "0 4px 16px rgba(0,0,0,.25)",
            }}
            title={e.title}
          >
            <div className="font-semibold truncate">{e.title}</div>
            <div className="text-[8px] sm:text-[10px] opacity-80">
              {new Date(e.start).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              –{" "}
              {new Date(e.end).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
