import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import CalendarSnapshot from "../../Components/Admin/CalenderSnapshot.jsx";
import DaySchedulesCard from "../../Components/Admin/DaySchedulesCard.jsx";

/* helpers */
const sameDay = (a, b) =>
  a &&
  b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const iso = (d) => d.toISOString().slice(0, 10);

export default function StudentCalendar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState("related"); // "related" | "all"

  // 👇 Example: you can replace this with actual login context
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:8080/api/calender");
        const data = await res.json();

        const formatted = data.map((s) => ({
          id: `${s.type}-${s.id}`,
          title: `[${s.type}] ${s.title}`,
          start: s.start_utc,
          end: s.end_utc,
          location: s.venueName,
          department: s.departmentName,
          batch: s.batchName,
          color: s.type === "exam" ? "bg-red-300" : "bg-green-300",
        }));

        setSchedules(formatted);
      } catch (err) {
        console.error("Failed to load schedules:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // filter by student’s batch or campus
  const visibleSchedules = useMemo(() => {
    if (filterMode === "all") return schedules;
    return schedules.filter(
      (s) =>
        s.batch?.toLowerCase() === user.batchName?.toLowerCase() ||
        s.batch?.toLowerCase() === "campus"
    );
  }, [schedules, filterMode, user]);

  // pick start date: ?date=YYYY-MM-DD -> first schedule -> today
  const urlDate = searchParams.get("date");
  const initial =
    (urlDate && new Date(urlDate)) ||
    (visibleSchedules[0] && new Date(visibleSchedules[0].start)) ||
    new Date();

  const [selectedDate, setSelectedDate] = useState(initial);

  // sync date with URL
  useEffect(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("date", iso(selectedDate));
      return next;
    });
  }, [selectedDate, setSearchParams]);

  const itemsForDay = useMemo(
    () =>
      visibleSchedules.filter((s) => sameDay(new Date(s.start), selectedDate)),
    [visibleSchedules, selectedDate]
  );

  if (loading)
    return (
      <div className="text-blue-gray p-6 text-center">Loading schedules…</div>
    );

  return (
    <div className="space-y-5">
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark-blue">My Calendar</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterMode("related")}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              filterMode === "related"
                ? "bg-violet-600 text-white"
                : "border border-border-blue text-dark-blue hover:bg-slate-100"
            }`}
          >
            Related
          </button>
          <button
            onClick={() => setFilterMode("all")}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              filterMode === "all"
                ? "bg-violet-600 text-white"
                : "border border-border-blue text-dark-blue hover:bg-slate-100"
            }`}
          >
            All
          </button>
        </div>
      </div>

      <CalendarSnapshot
        events={visibleSchedules}
        initialView="week"
        initialDate={iso(initial)}
        onSelectDate={setSelectedDate}
        title={
          filterMode === "related"
            ? "Related Events & Exams"
            : "All Events & Exams"
        }
      />

      <DaySchedulesCard date={selectedDate} items={itemsForDay} />
    </div>
  );
}
