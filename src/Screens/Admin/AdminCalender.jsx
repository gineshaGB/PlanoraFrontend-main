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

export default function AdminCalender() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8080/api/calender")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setSchedules(
          data.map((s) => ({
            id: `${s.type}-${s.id}`,
            title: `[${s.type}] ${s.title}`,
            start: s.start_utc,
            end: s.end_utc,
            location: s.venueName,
            department: s.departmentName,
            batch: s.batchName,
            color: s.type === "exam" ? "bg-red-300" : "bg-green-300",
          }))
        );
      })
      .catch((err) => console.error("Failed to load schedules:", err))
      .finally(() => setLoading(false));
  }, []);

  // pick start date: ?date=YYYY-MM-DD -> first schedule -> today
  const urlDate = searchParams.get("date");
  const initial =
    (urlDate && new Date(urlDate)) ||
    (schedules[0] && new Date(schedules[0].start)) ||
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
    () => schedules.filter((s) => sameDay(new Date(s.start), selectedDate)),
    [schedules, selectedDate]
  );

  if (loading) return <div>Loading schedules…</div>;

  return (
    <div className="space-y-5">
      <CalendarSnapshot
        events={schedules}
        initialView="week"
        initialDate={iso(initial)}
        onSelectDate={setSelectedDate}
        title="Calendar Snapshot"
      />

      <DaySchedulesCard date={selectedDate} items={itemsForDay} />
    </div>
  );
}
