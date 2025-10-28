/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useState } from "react";
import { Plus, CalendarClock } from "lucide-react";
import { useNavigate } from "react-router-dom";

/* ---------- theme ---------- */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
};

const PAGE_SIZE = 6;

/* ---------- Small Components ---------- */
function SelectInput({ label, value, onChange, options }) {
  return (
    <label className="block text-sm">
      <span className="text-blue-gray">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-border-blue bg-white px-3 py-2 text-sm text-dark-blue outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
      >
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

function DateOnlyInput({ label, icon: Icon, value, onChange }) {
  return (
    <label className="block text-sm">
      <span className="text-blue-gray">{label}</span>
      <div className="relative mt-1">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-gray"
          />
        )}
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-border-blue bg-white px-9 py-2 text-sm text-dark-blue outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
        />
      </div>
    </label>
  );
}

function Pagination({ page, pageCount, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded-lg border border-border-blue px-3 py-1 text-sm disabled:opacity-50"
      >
        Prev
      </button>
      <span className="text-sm text-blue-gray">
        Page {page} of {pageCount}
      </span>
      <button
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
        className="rounded-lg border border-border-blue px-3 py-1 text-sm disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}

/* ---------- Event Table ---------- */
function EventTable({ rows, onEdit, onDelete, loading }) {
  if (loading) {
    return (
      <div className="py-6 text-center text-blue-gray italic">
        Loading events...
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border-blue">
      <table className="min-w-full text-sm text-left text-dark-blue">
        <thead className="bg-light-blue text-blue-gray uppercase text-xs">
          <tr>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Department</th>
            <th className="px-4 py-3">Batch</th>
            <th className="px-4 py-3">Start</th>
            <th className="px-4 py-3">End</th>
            <th className="px-4 py-3">Venue</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="px-4 py-6 text-center text-blue-gray italic"
              >
                No events found.
              </td>
            </tr>
          ) : (
            rows.map((e) => (
              <tr
                key={e.id}
                className="border-t border-border-blue hover:bg-slate-50"
              >
                <td className="px-4 py-2">{e.title}</td>
                <td className="px-4 py-2">{e.departmentName}</td>
                <td className="px-4 py-2">{e.batchName}</td>
                <td className="px-4 py-2">
                  {new Date(e.start_utc).toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  {new Date(e.end_utc).toLocaleString()}
                </td>
                <td className="px-4 py-2">{e.venueName}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => onEdit(e)}
                    className="text-violet-600 hover:underline mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(e)}
                    className="text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Helper ---------- */
const ymdLocal = (d) => {
  const x = new Date(d);
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const da = String(x.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
};

/* ---------- Main Page ---------- */
export default function EventsScreen() {
  const navigate = useNavigate();

  // filters
  const [dept, setDept] = useState("");
  const [batch, setBatch] = useState("");
  const [date, setDate] = useState("");

  // pagination
  const [page, setPage] = useState(1);

  // data
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ---------- Fetch from backend ---------- */
  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/events");
      if (!res.ok) throw new Error("Failed to fetch events");
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load events. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  /* ---------- Filters & Pagination ---------- */
  const departments = useMemo(
    () => Array.from(new Set(events.map((e) => e.departmentName))).sort(),
    [events]
  );
  const batches = useMemo(
    () => Array.from(new Set(events.map((e) => e.batchName))).sort(),
    [events]
  );

  const filtered = useMemo(() => {
    return events.filter((e) => {
      const matchesDept = !dept || e.departmentName === dept;
      const matchesBatch = !batch || e.batchName === batch;
      const matchesDate = !date || ymdLocal(e.start_utc) === date;
      return matchesDept && matchesBatch && matchesDate;
    });
  }, [dept, batch, date, events]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const pageItems = filtered
    .slice()
    .sort((a, b) => +new Date(a.start_utc) - +new Date(b.start_utc))
    .slice(startIdx, startIdx + PAGE_SIZE);

  /* ---------- Actions ---------- */
  const onAdd = () => navigate("/admin/events/create");
  const onEdit = (row) => navigate(`/admin/events/edit/${row.id}`);

  const onDelete = async (row) => {
    if (!confirm(`Delete "${row.title}"?`)) return;
    try {
      const res = await fetch(`http://localhost:8080/api/events/${row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      alert("Event deleted successfully.");
      await loadEvents();
    } catch (err) {
      console.error(err);
      alert("Failed to delete event.");
    }
  };

  /* ---------- Render ---------- */
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Events</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Plus size={16} /> Add Event
        </button>
      </div>

      {/* Card */}
      <div className={`rounded-2xl border p-4 ${t.card}`}>
        {/* Filters */}
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SelectInput
            label="All Department"
            value={dept}
            onChange={setDept}
            options={departments}
          />
          <SelectInput
            label="All Batch / Group"
            value={batch}
            onChange={setBatch}
            options={batches}
          />
          <DateOnlyInput
            label="Date & Time"
            icon={CalendarClock}
            value={date}
            onChange={setDate}
          />
        </div>

        {/* Table */}
        <EventTable
          rows={pageItems}
          onEdit={onEdit}
          onDelete={onDelete}
          loading={loading}
        />

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between">
          <p className={`text-xs ${t.subtle}`}>
            Showing {filtered.length === 0 ? 0 : startIdx + 1} to{" "}
            {Math.min(startIdx + PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} results
          </p>
          <Pagination
            page={safePage}
            pageCount={pageCount}
            onChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
