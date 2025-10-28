/* eslint-disable no-unused-vars */
// src/pages/public/Home.jsx
import { useMemo, useState } from "react";
import ChatbotCard from "../../Components/Admin/ChatbotCard";
import CalendarSnapshot from "../../Components/Admin/CalenderSnapshot";
import AdminCalender from "../Admin/AdminCalender";

// --- demo data (replace with API) ---
const EVENTS = [
  // 24 Oct
  {
    id: 1,
    title: "Midterm Physics II",
    start: "2025-10-24T10:00:00",
    end: "2025-10-24T12:00:00",
    venue: "Hall C",
    batch: "4th year 2sem – Computing",
    color: "bg-cyan-400",
  },
  {
    id: 2,
    title: "Musical Event",
    start: "2025-10-24T20:00:00",
    end: "2025-10-24T21:00:00",
    venue: "Hall C",
    batch: "All Student",
    color: "bg-blue-400",
  },
  {
    id: 3,
    title: "Midterm Physics II",
    start: "2025-10-24T10:00:00",
    end: "2025-10-24T12:00:00",
    venue: "Hall C",
    batch: "4th year 2sem – Computing",
    color: "bg-indigo-400",
  },
  // 23 Oct
  {
    id: 4,
    title: "Robotics Workshop",
    start: "2025-10-23T09:30:00",
    end: "2025-10-23T11:00:00",
    venue: "F1301",
    batch: "4th year 2sem – Computing",
    color: "bg-blue-400",
  },
  {
    id: 5,
    title: "Advisory",
    start: "2025-10-23T13:00:00",
    end: "2025-10-23T14:00:00",
    venue: "F1301",
    batch: "Staff",
    color: "bg-indigo-400",
  },
  // 22 Oct
  {
    id: 6,
    title: "Dept Meeting",
    start: "2025-10-22T10:00:00",
    end: "2025-10-22T11:30:00",
    venue: "BK-201",
    batch: "Faculty",
    color: "bg-teal-400",
  },
];

// --- helpers ---
const ymd = (d) => {
  const x = new Date(d);
  const m = `${x.getMonth() + 1}`.padStart(2, "0");
  const day = `${x.getDate()}`.padStart(2, "0");
  return `${x.getFullYear()}-${m}-${day}`;
};
const fmtTitleDate = (d) => {
  const x = new Date(d);
  const y = x.getFullYear();
  const m = `${x.getMonth() + 1}`.padStart(2, "0");
  const day = `${x.getDate()}`.padStart(2, "0");
  return `${y}/${m}/${day}`;
};
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const selectedKey = ymd(selectedDate);
  const dayItems = useMemo(
    () =>
      EVENTS.filter((e) => ymd(e.start) === selectedKey).sort(
        (a, b) => +new Date(a.start) - +new Date(b.start)
      ),
    [selectedKey]
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
      {/* LEFT: calendar + schedules */}
      <div className="space-y-5">
        <AdminCalender />
      </div>

      {/* RIGHT: chatbot */}
      <div className="rounded-2xl border border-border-blue bg-primary p-4 md:p-5">
        <ChatbotCard />
      </div>
    </div>
  );
}

/* ---------- Schedules panel ---------- */
function SchedulesPanel({ date, items }) {
  return (
    <section className="rounded-2xl border border-border-blue bg-primary p-4 md:p-5">
      <h3 className="text-lg font-semibold text-dark-blue">Schedules on –</h3>
      <div className="mb-3 text-sm text-blue-gray">{fmtTitleDate(date)}</div>

      <div className="overflow-hidden rounded-xl border border-border-blue">
        <table className="min-w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-blue-gray">
              <th className="border-b border-border-blue px-4 py-3 font-medium">
                Event/Exam
              </th>
              <th className="border-b border-border-blue px-4 py-3 font-medium">
                Location
              </th>
              <th className="border-b border-border-blue px-4 py-3 font-medium">
                Time
              </th>
              <th className="border-b border-border-blue px-4 py-3 font-medium">
                Batch /Group
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-blue-gray"
                >
                  No schedules for this date.
                </td>
              </tr>
            )}

            {items.map((e, i) => (
              <tr key={e.id} className="align-top">
                <td className="px-4 py-3">
                  <div className="font-medium text-dark-blue">{e.title}</div>
                </td>
                <td className="px-4 py-3 text-blue-gray">
                  <div>Venue: {e.venue}</div>
                </td>
                <td className="px-4 py-3 text-blue-gray">
                  {fmtTime(e.start)} – {fmtTime(e.end)}
                </td>
                <td className="px-4 py-3 text-blue-gray">{e.batch}</td>
              </tr>
            ))}

            {/* thin separators like the mock */}
            {items.map((e) => (
              <tr key={`sep-${e.id}`}>
                <td colSpan={4} className="px-4">
                  <div className="h-px w-full bg-border-blue/70" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
