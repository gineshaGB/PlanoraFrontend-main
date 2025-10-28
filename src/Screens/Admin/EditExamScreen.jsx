/* eslint-disable no-unused-vars */
import { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Eye,
  Plus,
  ChevronDown,
  Calendar as CalendarIcon,
  Clock3,
  X,
} from "lucide-react";

/* ---------- theme tokens (unchanged) ---------- */
const t = {
  card: "bg-primary border-border-blue",
  subtle: "text-blue-gray",
  input:
    "w-full rounded-xl border border-border-blue bg-white px-3 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20",
  chip: "rounded-xl border border-border-blue bg-light-blue px-3 py-2 text-sm",
};

/* ---------- small UI bits (unchanged) ---------- */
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
          // Use 'id' for the value, and 'label'/'name'/'opt' for display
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
  // Use a stable reference for the modal's internal state management
  const modalRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Auto-focus the first input on open
  useEffect(() => {
    if (open && modalRef.current) {
      const firstInput = modalRef.current.querySelector(
        "input, select, textarea"
      );
      if (firstInput) firstInput.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          ref={modalRef} // Attach ref here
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

// 🔑 Helper function to convert ISO string to local date/time strings for form inputs
const formatIsoToLocalDateTime = (isoString) => {
  if (!isoString) return { date: "", time: "" };

  // Use the Date object to parse the UTC string
  const dateObj = new Date(isoString);

  // Get local components
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  const hours = String(dateObj.getHours()).padStart(2, "0");
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`, // YYYY-MM-DD
    time: `${hours}:${minutes}`, // HH:MM
  };
};

/* ------------------------------------------------ */
/* 🔑 EditExamScreen */
/* ------------------------------------------------ */
export default function EditExamScreen() {
  const navigate = useNavigate();
  const { examId } = useParams();

  const [batches, setBatches] = useState([]);
  const [venues, setVenues] = useState([]);
  // Define types as a constant array of objects for better use with Select component
  const [types] = useState([
    { id: "Computer Base", name: "Computer Base" },
    { id: "Physical", name: "Physical" },
    { id: "Online", name: "Online" },
    { id: "Practical", name: "Practical" },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialLoadError, setInitialLoadError] = useState(null);

  const [form, setForm] = useState({
    date: "",
    start: "",
    end: "",
    title: "",
    batchId: "",
    type: "",
    venueId: "",
    departmentId: "",
    originalPayload: null,
  });

  const [errors, setErrors] = useState({});
  const [conflicts, setConflicts] = useState([]);
  const [currentExamId, setCurrentExamId] = useState(null);

  const [showBatchModal, setShowBatchModal] = useState(false);
  const [newBatchName, setNewBatchName] = useState("");
  const [modalErr, setModalErr] = useState("");

  const batchInputRef = useRef(null);

  // Stable function for form update
  const handleFormChange = useCallback((field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
  }, []);

  // 🔑 Load initial lists AND the existing exam data
  useEffect(() => {
    const fetchExamData = async () => {
      if (!examId) {
        setInitialLoadError("No exam ID provided.");
        setIsLoading(false);
        navigate("/admin/exams", { replace: true });
        return;
      }

      try {
        const [batchesRes, venuesRes, examRes] = await Promise.all([
          fetch("http://localhost:8080/api/batches").then((r) => r.json()),
          fetch("http://localhost:8080/api/venues").then((r) => r.json()),
          fetch(`http://localhost:8080/api/exams/${examId}`).then(async (r) => {
            if (!r.ok) {
              const errorText = r.statusText || "Failed to load exam data.";
              throw new Error(`Error ${r.status}: ${errorText}`);
            }
            return r.json();
          }),
        ]);

        setBatches(batchesRes);
        setVenues(venuesRes);
        setCurrentExamId(examId);

        // 🔑 Use the format helper to correctly set local date/time
        const { date, time: start } = formatIsoToLocalDateTime(examRes.start);
        const { time: end } = formatIsoToLocalDateTime(examRes.end);

        const initialForm = {
          date: date,
          start: start,
          end: end,
          title: examRes.title || "",
          batchId: String(examRes.batchID || ""), // Note the casing from your SQL
          type: examRes.type || "", // Assuming the 'type' field is returned
          venueId: String(examRes.venueID || ""), // Note the casing from your SQL
          departmentId: String(examRes.departementID || ""), // Note the casing from your SQL
          originalPayload: { ...examRes },
        };

        setForm(initialForm);
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading exam data:", error);
        setInitialLoadError(
          error.message || "Failed to load required data. Redirecting."
        );
        setIsLoading(false);
        // Navigate after showing a brief error or immediately, depending on UX choice
        setTimeout(() => navigate("/admin/exams", { replace: true }), 3000);
      }
    };
    fetchExamData();
  }, [examId, navigate]);

  // auto-check conflicts
  useEffect(() => {
    // Check if essential form fields and IDs are present before checking conflicts
    if (!form.date || !form.start || !form.end || !currentExamId || isLoading)
      return;

    // Helper to construct ISO string from local date/time inputs
    const getIsoString = (time) => {
      // NOTE: This intentionally creates a Date object in the local timezone
      // which is then converted to UTC via .toISOString() for the backend API.
      // This is necessary because HTML date/time inputs are local.
      return new Date(`${form.date}T${time}:00`).toISOString();
    };

    const startISO = getIsoString(form.start);
    const endISO = getIsoString(form.end);

    const params = new URLSearchParams({
      start: startISO,
      end: endISO,
    });
    // Append fields for conflict checking
    if (form.venueId) params.append("venueId", form.venueId);
    if (form.batchId) params.append("batchId", form.batchId);
    if (form.departmentId) params.append("departmentId", form.departmentId);
    // Exclude the current exam being edited
    params.append("excludeId", currentExamId);

    fetch("http://localhost:8080/api/schedules/conflicts?" + params.toString())
      .then((res) => {
        if (!res.ok) throw new Error("Conflict check failed.");
        return res.json();
      })
      .then((data) => setConflicts(Array.isArray(data) ? data : []))
      .catch((e) => {
        console.error("Error checking conflicts:", e);
        setConflicts([]);
      });
  }, [
    form.date,
    form.start,
    form.end,
    form.venueId,
    form.batchId,
    form.departmentId,
    currentExamId,
    isLoading,
  ]);

  // In the validate function:

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Exam title is required.";
    if (!form.batchId) e.batchId = "Select a batch.";
    // REMOVE THIS LINE:
    // if (!form.type) e.type = "Select a type.";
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
    if (!validate() || !examId || isSubmitting) return;

    setIsSubmitting(true);

    const payload = {
      title: form.title,
      type: form.type,
      venueId: Number(form.venueId),
      batchId: Number(form.batchId),
      // Convert local date/time inputs to UTC ISO string for backend
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
      // Add departmentId if your update API requires it, based on the GET response
      departmentId: form.departmentId ? Number(form.departmentId) : undefined,
    };

    try {
      const res = await fetch(`http://localhost:8080/api/exams/${examId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update exam");

      alert("Exam updated successfully!");
      navigate("/admin/exams");
    } catch (err) {
      console.error(err);
      alert(err.message || "An unknown error occurred during update.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addBatch = async () => {
    if (!newBatchName.trim()) {
      setModalErr("Batch name is required.");
      return;
    }
    // ... (rest of addBatch logic - unchanged) ...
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
      handleFormChange("batchId", String(data.id));
      setShowBatchModal(false);
      setNewBatchName("");
      setModalErr("");
    } catch (err) {
      setModalErr("Error adding batch");
    }
  };

  if (isLoading) {
    return (
      <div className="text-center p-8 text-lg font-medium text-violet-600">
        Loading Exam Data (ID: {examId})...
      </div>
    );
  }

  if (initialLoadError) {
    return (
      <div className="text-center p-8 text-rose-600 font-medium">
        {initialLoadError}
        <p className="text-sm mt-2">
          Check console for details or ensure the API is running.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">
          Edit Exam (ID: {examId})
        </h2>
        <button
          onClick={() => navigate("/admin/exams")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} />
          View All
        </button>
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-[1fr_360px]">
          {/* Left: form */}
          <div>
            {/* Date + time */}
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Date" required error={errors.date}>
                <IconField icon={<CalendarIcon size={16} />}>
                  <input
                    type="date"
                    className={t.input}
                    value={form.date}
                    onChange={(e) => handleFormChange("date", e.target.value)}
                  />
                </IconField>
              </Field>
              <Field label="Start Time" required error={errors.start}>
                <IconField icon={<Clock3 size={16} />}>
                  <input
                    type="time"
                    className={t.input}
                    value={form.start}
                    onChange={(e) => handleFormChange("start", e.target.value)}
                  />
                </IconField>
              </Field>
              <Field
                label="End Time"
                required
                error={errors.end || errors.time}
              >
                <IconField icon={<Clock3 size={16} />}>
                  <input
                    type="time"
                    className={t.input}
                    value={form.end}
                    onChange={(e) => handleFormChange("end", e.target.value)}
                  />
                </IconField>
              </Field>
            </div>

            <Field label="Exam Title" required error={errors.title}>
              <input
                className={t.input}
                placeholder="eg: MID IT3001"
                value={form.title}
                onChange={(e) => handleFormChange("title", e.target.value)}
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
                  onChange={(e) => handleFormChange("batchId", e.target.value)}
                  placeholder="Select Batch"
                  options={batches.map((b) => ({ id: b.id, label: b.label }))}
                />
              </Field>

              {/* <Field label="Type" required error={errors.type}>
                <Select
                  value={form.type}
                  onChange={(e) => handleFormChange("type", e.target.value)}
                  placeholder="Select Type"
                  options={types}
                />
              </Field> */}
              <Field label="Venue" required error={errors.venueId}>
                <Select
                  value={form.venueId}
                  onChange={(e) => handleFormChange("venueId", e.target.value)}
                  placeholder="Select Venue"
                  options={venues.map((v) => ({ id: v.id, name: v.name }))}
                />
              </Field>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors 
                  ${
                    isSubmitting
                      ? "bg-violet-400 cursor-not-allowed"
                      : "bg-violet-600 hover:bg-violet-700"
                  }`}
              >
                {isSubmitting ? "Updating..." : "Update Exam"}
              </button>
            </div>
          </div>

          {/* Right: conflicts */}
          <aside className="rounded-2xl border border-border-blue bg-white p-4">
            <h4 className="text-sm font-semibold text-dark-blue">
              Conflicts ({conflicts.length})
            </h4>
            <ul className="mt-3 space-y-3">
              {conflicts.length === 0 ? (
                <li className={`${t.chip} text-blue-gray`}>
                  No conflicts detected.
                </li>
              ) : (
                conflicts.map((c) => (
                  <li
                    key={`${c.type}-${c.id}`}
                    className="text-xs text-dark-blue"
                  >
                    <b>{c.title}</b> ({c.type}) overlaps in{" "}
                    {c.venueName || c.batchName || "schedule"} between{" "}
                    {new Date(c.start_utc).toLocaleString()} –{" "}
                    {new Date(c.end_utc).toLocaleString()}
                  </li>
                ))
              )}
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
            ref={batchInputRef}
            className={t.input}
            placeholder="e.g., 4y 1sem"
            value={newBatchName}
            onChange={(e) => setNewBatchName(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-xl border border-border-blue bg-white px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setShowBatchModal(false)}
            >
              Cancel
            </button>
            <button
              type="button"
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
