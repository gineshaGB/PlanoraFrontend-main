/* eslint-disable no-unused-vars */
import { useRef, useState, useEffect } from "react";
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

/* ---------- small UI bits ---------- */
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
          <option key={opt.id || opt} value={opt.id || opt}>
            {opt.label || opt.name || opt}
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
function Modal({ open, title, children, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          className="w-full max-w-md overflow-hidden rounded-2xl border border-border-blue bg-white shadow-xl"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between border-b border-border-blue px-4 py-3">
            <h4 className="text-sm font-semibold text-dark-blue">{title}</h4>
            <button
              onClick={onClose}
              className="rounded p-1 text-blue-gray hover:bg-light-blue"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
          <div className="p-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */
export default function AddExamScreen() {
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [types, setTypes] = useState([
    "Computer Base",
    "Physical",
    "Online",
    "Practical",
  ]);
  const [venues, setVenues] = useState([]);

  const [form, setForm] = useState({
    date: "",
    start: "",
    end: "",
    title: "",
    batchId: "",
    type: "",
    venueId: "",
    departmentId: "", // optional if needed
  });

  const [errors, setErrors] = useState({});
  const [conflicts, setConflicts] = useState([]);

  // modal state for batch
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [newBatchName, setNewBatchName] = useState("");
  const [modalErr, setModalErr] = useState("");

  // 🔑 fix: keep focus stable in modal input
  const batchInputRef = useRef(null);
  useEffect(() => {
    if (showBatchModal && batchInputRef.current) {
      batchInputRef.current.focus();
    }
  }, [showBatchModal, newBatchName]);

  // load initial lists
  useEffect(() => {
    Promise.all([
      fetch("http://localhost:8080/api/batches").then((r) => r.json()),
      fetch("http://localhost:8080/api/venues").then((r) => r.json()),
    ]).then(([b, v]) => {
      setBatches(b);
      setVenues(v);
    });
  }, []);

  // auto-check conflicts
  useEffect(() => {
    if (!form.date || !form.start || !form.end) return;

    const startISO = new Date(`${form.date}T${form.start}:00`).toISOString();
    const endISO = new Date(`${form.date}T${form.end}:00`).toISOString();

    const params = new URLSearchParams({
      start: startISO,
      end: endISO,
    });
    if (form.venueId) params.append("venueId", form.venueId);
    if (form.batchId) params.append("batchId", form.batchId);
    if (form.departmentId) params.append("departmentId", form.departmentId);

    fetch("http://localhost:8080/api/schedules/conflicts?" + params.toString())
      .then((res) => res.json())
      .then(setConflicts)
      .catch(() => setConflicts([]));
  }, [
    form.date,
    form.start,
    form.end,
    form.venueId,
    form.batchId,
    form.departmentId,
  ]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Exam title is required.";
    if (!form.batchId) e.batchId = "Select a batch.";
    if (!form.type) e.type = "Select a type.";
    if (!form.venueId) e.venueId = "Select a venue.";
    if (!form.date) e.date = "Pick a date.";
    if (!form.start) e.start = "Start time required.";
    if (!form.end) e.end = "End time required.";
    if (form.start && form.end && form.start >= form.end)
      e.time = "End time must be after start time.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title,
      type: form.type,
      venueId: Number(form.venueId),
      batchId: Number(form.batchId),
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
    };

    const res = await fetch("http://localhost:8080/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Failed to create exam");
      return;
    }

    alert("Exam created successfully");
    navigate("/admin/exams");
  };

  const addBatch = async () => {
    if (!newBatchName.trim()) {
      setModalErr("Batch name is required.");
      return;
    }
    try {
      const res = await fetch("http://localhost:8080/api/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newBatchName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalErr(data.error || "Failed to add batch");
        return;
      }
      // add new batch locally and select it
      setBatches((prev) => [...prev, data]);
      setForm((f) => ({ ...f, batchId: data.id }));
      setShowBatchModal(false);
      setNewBatchName("");
      setModalErr("");
    } catch (err) {
      setModalErr("Error adding batch");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Add Exam</h2>
        <button
          onClick={() => navigate("/admin/exams")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} />
          View
        </button>
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-[1fr_360px]">
          {/* Left: form */}
          <div>
            {/* Date + time */}
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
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
            {errors.time && (
              <div className="text-xs text-rose-600">{errors.time}</div>
            )}

            <Field label="Exam Title" required error={errors.title}>
              <input
                className={t.input}
                placeholder="eg: MID IT3001"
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
                    onClick={() => setShowBatchModal(true)}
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

              <Field label="Type" required error={errors.type}>
                <Select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  placeholder="Select Type"
                  options={types}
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
                className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
              >
                Submit
              </button>
            </div>
          </div>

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
                  className="text-xs text-dark-blue"
                >
                  <b>{c.title}</b> ({c.type}) overlaps in{" "}
                  {c.venueName || c.batchName || "schedule"} between{" "}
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
        open={showBatchModal}
        title="Add Batch / Group"
        onClose={() => setShowBatchModal(false)}
      >
        <div className="space-y-3">
          <input
            ref={batchInputRef} // ✅ keeps focus stable
            className={t.input}
            placeholder="e.g., 4y 1sem"
            value={newBatchName}
            onChange={(e) => setNewBatchName(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue bg-white px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setShowBatchModal(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={addBatch}
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
