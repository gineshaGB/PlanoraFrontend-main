import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  Plus,
  ChevronDown,
  Calendar as CalendarIcon,
  Clock3,
  X,
} from "lucide-react";

/* ---------- theme tokens ---------- */
const t = {
  card: "bg-primary border-border-blue",
  subtle: "text-blue-gray",
  input:
    "w-full rounded-xl border border-border-blue bg-white px-3 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20",
  chip: "rounded-xl border border-border-blue bg-light-blue px-3 py-2 text-sm",
};

/* ---------- reusable UI ---------- */
function Field({ label, right, required, error, children }) {
  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between">
        <div className="text-xs font-medium text-blue-gray">
          {label} {required && <span className="text-rose-500">*</span>}
        </div>
        {right}
      </div>
      {children}
      {error && <div className="mt-1 text-xs text-rose-600">{error}</div>}
    </label>
  );
}

function Select({ value, onChange, placeholder, options }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className={`${t.input} appearance-none pr-9`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label || opt.name}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-blue-gray"
      />
    </div>
  );
}

function IconField({ icon, children }) {
  return (
    <div className="relative">
      {children}
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-70">
        {icon}
      </div>
    </div>
  );
}

function SmallIconButton({ title, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="grid h-6 w-6 place-items-center rounded-lg border border-border-blue bg-light-blue text-blue-gray hover:bg-slate-100"
    >
      {children}
    </button>
  );
}

/* ---------- modal ---------- */
function Modal({ open, title, children, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  useEffect(() => {
    if (open && modalRef.current) {
      const firstInput = modalRef.current.querySelector(
        "input, textarea, select"
      );
      if (firstInput) setTimeout(() => firstInput.focus(), 100);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-md rounded-2xl border border-border-blue bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border-blue px-4 py-3">
          <h4 className="text-sm font-semibold text-dark-blue">{title}</h4>
          <button
            onClick={onClose}
            className="rounded p-1 text-blue-gray hover:bg-light-blue"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------- main ---------- */
export default function AddEventScreen() {
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [venues, setVenues] = useState([]);
  const [conflicts, setConflicts] = useState([]);

  const [form, setForm] = useState({
    title: "",
    date: "",
    start: "",
    end: "",
    batchId: "",
    departmentId: "",
    venueId: "",
  });

  const [errors, setErrors] = useState({});
  const [openDept, setOpenDept] = useState(false);
  const [openBatch, setOpenBatch] = useState(false);
  const [newValue, setNewValue] = useState("");
  const [modalErr, setModalErr] = useState("");

  /* Load initial data */
  useEffect(() => {
    Promise.all([
      fetch("http://localhost:8080/api/batches").then((r) => r.json()),
      fetch("http://localhost:8080/api/departments").then((r) => r.json()),
      fetch("http://localhost:8080/api/venues").then((r) => r.json()),
    ]).then(([b, d, v]) => {
      setBatches(Array.isArray(b) ? b : []);
      setDepartments(Array.isArray(d) ? d : []);
      setVenues(Array.isArray(v) ? v : []);
    });
  }, []);

  /* Auto conflict check */
  useEffect(() => {
    if (!form.date || !form.start || !form.end) return;

    const params = new URLSearchParams({
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
    });
    if (form.batchId) params.append("batchId", form.batchId);
    if (form.departmentId) params.append("departmentId", form.departmentId);
    if (form.venueId) params.append("venueId", form.venueId);

    fetch(`http://localhost:8080/api/schedules/conflicts?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setConflicts(Array.isArray(data) ? data : []);
      })
      .catch(() => setConflicts([]));
  }, [
    form.date,
    form.start,
    form.end,
    form.batchId,
    form.departmentId,
    form.venueId,
  ]);

  /* Validation */
  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Event title required.";
    if (!form.batchId) e.batchId = "Select batch/group.";
    if (!form.departmentId) e.departmentId = "Select department.";
    if (!form.venueId) e.venueId = "Select venue.";
    if (!form.date) e.date = "Pick a date.";
    if (!form.start) e.start = "Start time required.";
    if (!form.end) e.end = "End time required.";
    if (form.start && form.end && form.start >= form.end)
      e.time = "End time must be after start time.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* Submit handler */
  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title,
      venueId: Number(form.venueId),
      departmentId: Number(form.departmentId),
      batchId: Number(form.batchId),
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
    };

    try {
      const res = await fetch("http://localhost:8080/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create event");

      alert("Event created successfully!");
      navigate("/admin/events");
    } catch (err) {
      alert(err.message);
    }
  };

  /* Handle modal add */
  const handleAdd = async (type) => {
    const v = newValue.trim();
    if (!v) return setModalErr("Value is required.");

    try {
      const url =
        type === "batch"
          ? "http://localhost:8080/api/batches"
          : "http://localhost:8080/api/departments";

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(type === "batch" ? { label: v } : { name: v }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to add item");

      if (type === "batch") {
        setBatches((prev) => [...prev, data]);
        setForm((f) => ({ ...f, batchId: data.id }));
        setOpenBatch(false);
      } else {
        setDepartments((prev) => [...prev, data]);
        setForm((f) => ({ ...f, departmentId: data.id }));
        setOpenDept(false);
      }

      setNewValue("");
      setModalErr("");
    } catch (err) {
      setModalErr(err.message);
    }
  };

  /* ---------- UI ---------- */
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Add Event</h2>
        <button
          onClick={() => navigate("/admin/events")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} /> View
        </button>
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-[1fr_360px]">
          {/* Left form */}
          <div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 mb-4">
              <IconField icon={<CalendarIcon size={16} />}>
                <input
                  type="date"
                  className={t.input}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </IconField>
              <IconField icon={<Clock3 size={16} />}>
                <input
                  type="time"
                  className={t.input}
                  value={form.start}
                  onChange={(e) => setForm({ ...form, start: e.target.value })}
                />
              </IconField>
              <IconField icon={<Clock3 size={16} />}>
                <input
                  type="time"
                  className={t.input}
                  value={form.end}
                  onChange={(e) => setForm({ ...form, end: e.target.value })}
                />
              </IconField>
            </div>

            <Field label="Event Title" required error={errors.title}>
              <input
                className={t.input}
                placeholder="Enter event name"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Field>

            <div className="mt-4 space-y-4">
              <Field
                label="Batch / Group"
                required
                error={errors.batchId}
                right={
                  <SmallIconButton
                    title="Add batch/group"
                    onClick={() => {
                      setNewValue("");
                      setModalErr("");
                      setOpenBatch(true);
                    }}
                  >
                    <Plus size={14} />
                  </SmallIconButton>
                }
              >
                <Select
                  value={form.batchId}
                  onChange={(e) =>
                    setForm({ ...form, batchId: e.target.value })
                  }
                  placeholder="Select Batch"
                  options={batches.map((b) => ({ id: b.id, label: b.label }))}
                />
              </Field>

              <Field
                label="Department"
                required
                error={errors.departmentId}
                right={
                  <SmallIconButton
                    title="Add department"
                    onClick={() => {
                      setNewValue("");
                      setModalErr("");
                      setOpenDept(true);
                    }}
                  >
                    <Plus size={14} />
                  </SmallIconButton>
                }
              >
                <Select
                  value={form.departmentId}
                  onChange={(e) =>
                    setForm({ ...form, departmentId: e.target.value })
                  }
                  placeholder="Select Department"
                  options={departments.map((d) => ({
                    id: d.id,
                    name: d.name,
                  }))}
                />
              </Field>

              <Field label="Venue" required error={errors.venueId}>
                <Select
                  value={form.venueId}
                  onChange={(e) =>
                    setForm({ ...form, venueId: e.target.value })
                  }
                  placeholder="Select Venue"
                  options={venues.map((v) => ({ id: v.id, name: v.name }))}
                />
              </Field>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Submit
              </button>
            </div>
          </div>

          {/* Right: Conflicts */}
          {/* Right: conflicts */}
          <aside className="rounded-2xl border border-border-blue bg-white p-4">
            <h4 className="text-sm font-semibold text-dark-blue">Conflicts</h4>
            <ul className="mt-3 space-y-3">
              {conflicts.length === 0 && (
                <li className={`${t.chip} text-blue-gray`}>
                  No conflicts detected.
                </li>
              )}
              {conflicts.map((c) => (
                <li
                  key={`${c.type}-${c.id}`}
                  className="text-sm text-dark-blue"
                >
                  {c.type === "event" ? (
                    <span className="text-blue">
                      <b>{c.title}</b> <span>({c.type})</span>{" "}
                    </span>
                  ) : (
                    <span className="text-purple-500">
                      <b>{c.title}</b>{" "}
                      <span className="text-purple-500">({c.type}) </span>{" "}
                    </span>
                  )}
                  overlaps in {c.venueName || c.batchName || "schedule"} between{" "}
                  {new Date(c.start_utc).toLocaleString()} –{" "}
                  {new Date(c.end_utc).toLocaleString()}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </form>

      {/* Add Batch Modal */}
      <Modal
        open={openBatch}
        onClose={() => setOpenBatch(false)}
        title="Add Batch / Group"
      >
        <div className="space-y-3">
          <input
            className={t.input}
            placeholder="e.g., 4y 1sem or Campus"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setOpenBatch(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={() => handleAdd("batch")}
            >
              Save
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Department Modal */}
      <Modal
        open={openDept}
        onClose={() => setOpenDept(false)}
        title="Add Department"
      >
        <div className="space-y-3">
          <input
            className={t.input}
            placeholder="e.g., Computing"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setOpenDept(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={() => handleAdd("department")}
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
