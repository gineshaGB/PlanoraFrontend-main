// 📂 src/Screens/Admin/ExamSeatingOverviewScreen.jsx
import { useEffect, useState, useMemo } from "react";
import { ArrowLeft, AlertTriangle, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

const t = {
  card: "bg-primary border border-border-blue",
  subtle: "text-blue-gray",
};

export default function ExamSeatingOverviewScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  // ✅ Fetch seatings
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("http://localhost:8080/api/exams/seatings");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load");
        setData(json);
      } catch (err) {
        console.error("❌ Seating fetch failed:", err);
        alert("Failed to load seating overview");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // ✅ Filter by search text
  const filtered = useMemo(() => {
    if (!search) return data;
    const term = search.toLowerCase();
    return data.filter((block) => {
      const e = block.exam;
      return (
        e.title?.toLowerCase().includes(term) ||
        e.venueName?.toLowerCase().includes(term) ||
        e.batchName?.toLowerCase().includes(term)
      );
    });
  }, [data, search]);

  if (loading)
    return (
      <div className="p-10 text-center text-blue-gray">Loading seatings...</div>
    );

  if (!data.length)
    return (
      <div className="p-10 text-center text-blue-gray">
        No exams found with seating data.
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/exams")}
            className="inline-flex items-center gap-2 rounded-xl border border-border-blue bg-light-blue px-3 py-2 text-sm text-blue-gray hover:bg-slate-100"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <h2 className="text-xl font-semibold text-dark-blue">
            Exam Seating Overview
          </h2>
        </div>

        {/* 🔍 Search bar */}
        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-gray"
          />
          <input
            type="text"
            placeholder="Search by title, batch, or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border-blue bg-white pl-9 pr-3 py-2 text-sm text-dark-blue outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>
      </div>

      {/* Content */}
      {filtered.map((block, i) => {
        const startDate = new Date(block.exam.start_utc);
        const endDate = new Date(block.exam.end_utc);
        const sameDay = startDate.toDateString() === endDate.toDateString();

        return (
          <div key={i} className={`rounded-2xl p-5 space-y-4 ${t.card}`}>
            {/* Exam Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-dark-blue">
                  {block.exam.title}
                </h3>
                <p className={`text-xs ${t.subtle}`}>
                  {block.exam.batchName || "Unknown Batch"} ·{" "}
                  {block.exam.venueName || "No Venue"}
                </p>
                <p className="text-xs text-blue-gray mt-1">
                  📅 {startDate.toLocaleDateString()}{" "}
                  {!sameDay && `– ${endDate.toLocaleDateString()}`} · 🕒{" "}
                  {startDate.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {endDate.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              {/* Stats */}
              <div className="mt-2 sm:mt-0 flex gap-6 text-xs">
                <span>Total: {block.stats.total}</span>
                <span className="text-emerald-600">
                  Assigned: {block.stats.assigned}
                </span>
                {block.stats.unassigned > 0 && (
                  <span className="text-rose-600 flex items-center gap-1">
                    <AlertTriangle size={12} />
                    Unassigned: {block.stats.unassigned}
                  </span>
                )}
              </div>
            </div>

            {/* Seat Grid */}
            {block.seats.length === 0 ? (
              <p className={`text-sm ${t.subtle}`}>
                No seat arrangement available.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {block.seats.map((s, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2 text-center text-xs transition ${
                      s.studentName
                        ? "bg-emerald-50 border-emerald-300 hover:bg-emerald-100"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="font-medium text-dark-blue">
                      Seat {s.seatNo}
                    </div>
                    {s.studentName ? (
                      <div className="mt-1 text-[11px] text-blue-gray truncate">
                        {s.studentName}
                      </div>
                    ) : (
                      <div className="mt-1 text-[11px] text-blue-gray/60">
                        Empty
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
