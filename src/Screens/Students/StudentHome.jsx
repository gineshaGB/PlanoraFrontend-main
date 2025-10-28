/* eslint-disable no-unused-vars */
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import AdminCalender from "../Admin/AdminCalender";
import ChatbotCard from "../../Components/Admin/ChatbotCard";
import StundetCalender from "./StundetCalender";
import { useNavigate } from "react-router-dom";

/* ---------------- demo data (replace with API) ---------------- */
const EVENTS = [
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

/* ---------------- helpers ---------------- */
const ymd = (d) => {
  const x = new Date(d);
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const day = String(x.getDate()).padStart(2, "0");
  return `${x.getFullYear()}-${m}-${day}`;
};
const fmtDateTitle = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}/${String(x.getMonth() + 1).padStart(
    2,
    "0"
  )}/${String(x.getDate()).padStart(2, "0")}`;
};
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/* ---------------- small ui ---------------- */
function TypeSelect({ value, onChange }) {
  return (
    <div className="relative w-[160px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-border-blue bg-white px-3 py-2.5 text-sm text-dark-blue outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 pr-9"
      >
        <option value="">All Type</option>
        <option value="Event">Event</option>
        <option value="Exam">Exam</option>
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-blue-gray"
      />
    </div>
  );
}

/* ---------------- page ---------------- */
export default function StudentHome() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [scope, setScope] = useState("all"); // 'all' | 'me'
  const [type, setType] = useState("");

  const selectedKey = ymd(selectedDate);

  const itemsForDay = useMemo(() => {
    // Filter by date + demo filters (scope/type hooks are placeholders for real logic)
    return EVENTS.filter((e) => ymd(e.start) === selectedKey)
      .filter((e) =>
        type
          ? type === "Exam"
            ? e.title.includes("Midterm")
            : !e.title.includes("Midterm")
          : true
      )
      .sort((a, b) => +new Date(a.start) - +new Date(b.start));
  }, [selectedKey, type]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
      {/* LEFT column */}
      <div className="space-y-5">
        {/* calendar */}
        <div className="rounded-2xl border border-border-blue bg-primary p-4 md:p-5">
          <StundetCalender />
        </div>
      </div>

      {/* RIGHT column: chatbot */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-border-blue bg-primary p-4 md:p-5">
          <ChatbotCard />
        </div>
      </div>
    </div>
  );
}

/* ---------- Schedules panel (same style as your mock) ---------- */
function SchedulesPanel({ date, items }) {
  return (
    <section className="rounded-2xl border border-border-blue bg-primary p-4 md:p-5">
      <h3 className="text-lg font-semibold text-dark-blue">Schedules on –</h3>
      <div className="mb-3 text-sm text-blue-gray">{fmtDateTitle(date)}</div>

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
            {items.map((e) => (
              <tr key={e.id} className="align-top">
                <td className="px-4 py-3">
                  <div className="font-medium text-dark-blue">{e.title}</div>
                </td>
                <td className="px-4 py-3 text-blue-gray">Venue: {e.venue}</td>
                <td className="px-4 py-3 text-blue-gray">
                  {fmtTime(e.start)} – {fmtTime(e.end)}
                </td>
                <td className="px-4 py-3 text-blue-gray">{e.batch}</td>
              </tr>
            ))}
            {items.length > 0 && (
              <tr>
                <td colSpan={4} className="px-4">
                  <div className="h-px w-full bg-border-blue/70" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
