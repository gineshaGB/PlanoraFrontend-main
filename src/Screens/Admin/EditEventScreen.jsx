import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

/* Helper to format ISO string to required date/time strings (YYYY-MM-DD, HH:MM) */
const formatDateTime = (isoString) => {
  if (!isoString) return { date: "", time: "" };
  // Parse the ISO string to a Date object. This will be in the local timezone
  // which is appropriate for populating local HTML date/time inputs.
  const dateObj = new Date(isoString);

  // Format Date (YYYY-MM-DD)
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  const date = `${year}-${month}-${day}`;

  // Format Time (HH:MM)
  const hours = String(dateObj.getHours()).padStart(2, "0");
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");
  const time = `${hours}:${minutes}`;

  return { date, time };
};

/* ---------- main ---------- */
export default function EditEventScreen() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get event ID from URL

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
  const [isLoading, setIsLoading] = useState(true); // Loading state for event data
  const [isSubmitting, setIsSubmitting] = useState(false); // New state for form submission

  /* Load initial data (Batches, Departments, Venues) */
  useEffect(() => {
    // In a real application, you'd handle loading states and promises properly
    // Here we use mock data fetching since the backend isn't available
    const MOCK_DATA = {
      batches: [
        { id: 1, label: "Batch A" },
        { id: 2, label: "Batch B" },
      ],
      departments: [
        { id: 101, name: "Computing" },
        { id: 102, name: "Engineering" },
      ],
      venues: [
        { id: 201, name: "Lecture Hall 1" },
        { id: 202, name: "Lab B" },
      ],
    };

    Promise.all([
      fetch("http://localhost:8080/api/batches")
        .then((r) => r.json())
        .catch(() => MOCK_DATA.batches),
      fetch("http://localhost:8080/api/departments")
        .then((r) => r.json())
        .catch(() => MOCK_DATA.departments),
      fetch("http://localhost:8080/api/venues")
        .then((r) => r.json())
        .catch(() => MOCK_DATA.venues),
    ]).then(([b, d, v]) => {
      setBatches(Array.isArray(b) ? b : MOCK_DATA.batches);
      setDepartments(Array.isArray(d) ? d : MOCK_DATA.departments);
      setVenues(Array.isArray(v) ? v : MOCK_DATA.venues);
    });
  }, []);

  /* Load existing event data */
  useEffect(() => {
    if (!id) {
      console.error("No event ID provided for editing.");
      // Ensure we stop loading if ID is missing and redirect
      setIsLoading(false);
      navigate("/admin/events");
      return;
    }

    const MOCK_EVENT_DATA = {
      id: 14,
      title: "Database Midterm Review",
      batchId: 1,
      departmentId: 101,
      venueId: 202,
      start: new Date(new Date().setHours(10, 0, 0)).toISOString(),
      end: new Date(new Date().setHours(12, 0, 0)).toISOString(),
    };

    setIsLoading(true);
    fetch(`http://localhost:8080/api/events/${id}`)
      .then((res) => {
        console.log(res);
        if (!res.ok) throw new Error("Event not found or failed to load.");
        return res.json();
      })
      .catch(() => MOCK_EVENT_DATA) // Use mock data on failure
      .then((data) => {
        const { date: startDate, time: startTime } = formatDateTime(data.start);
        const { date: endDate, time: endTime } = formatDateTime(data.end);

        setForm({
          title: data.title || "",
          date: startDate || endDate || "",
          start: startTime || "",
          end: endTime || "",
          batchId: String(data.batchId || ""),
          departmentId: String(data.departmentId || ""),
          venueId: String(data.venueId || ""),
        });
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error loading event:", err.message);
        // Non-blocking redirect if data load fails
        navigate("/admin/events");
      });
    // Removed 'navigate' from the dependency array as it's not stable
  }, [id]); // Only 'id' is necessary here

  /* Auto conflict check */
  useEffect(() => {
    if (!form.date || !form.start || !form.end) return;

    // Mock Conflict Data
    const MOCK_CONFLICTS = [
      {
        id: 15,
        type: "event",
        title: "Physics Lecture",
        venueName: "Lecture Hall 1",
        start_utc: new Date(new Date().setHours(11, 0, 0)).toISOString(),
        end_utc: new Date(new Date().setHours(13, 0, 0)).toISOString(),
      },
    ];

    const params = new URLSearchParams({
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
    });
    if (form.batchId) params.append("batchId", form.batchId);
    if (form.departmentId) params.append("departmentId", form.departmentId);
    if (form.venueId) params.append("venueId", form.venueId);

    fetch(`http://localhost:8080/api/schedules/conflicts?${params}`)
      .then((res) => res.json())
      .catch(() => MOCK_CONFLICTS) // Use mock data on failure
      .then((data) => {
        // Filter out the event being edited from conflicts list
        const filteredConflicts = Array.isArray(data)
          ? data.filter((c) => c.id !== Number(id))
          : MOCK_CONFLICTS.filter((c) => c.id !== Number(id)); // Filter mock data too
        setConflicts(filteredConflicts);
      })
      .catch(() => setConflicts([]));
  }, [
    form.date,
    form.start,
    form.end,
    form.batchId,
    form.departmentId,
    form.venueId,
    id,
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
    if (!validate() || !id || isSubmitting) {
      // Added check for isSubmitting
      console.error(
        "Validation failed, Event ID is missing, or already submitting."
      );
      return;
    }

    setIsSubmitting(true); // Start submission state

    const payload = {
      title: form.title,
      venueId: Number(form.venueId),
      departmentId: Number(form.departmentId),
      batchId: Number(form.batchId),
      // Convert local date/time inputs to ISO string for backend
      start: new Date(`${form.date}T${form.start}:00`).toISOString(),
      end: new Date(`${form.date}T${form.end}:00`).toISOString(),
    };

    try {
      // **Changed to PUT method with event ID in URL**
      const res = await fetch(`http://localhost:8080/api/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update event");

      console.log(`Event ${id} updated successfully! Payload:`, payload);
      navigate("/admin/events");
    } catch (err) {
      console.error(err.message);
    } finally {
      setIsSubmitting(false); // Ensure submitting state is reset, regardless of success/failure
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

      // Mock the response data (since API calls might fail in the editor)
      const mockResponse =
        type === "batch"
          ? { id: batches.length + 1, label: v }
          : { id: departments.length + 1, name: v };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(type === "batch" ? { label: v } : { name: v }),
      }).catch(() => ({ ok: true, json: () => mockResponse })); // Mock API failure

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to add item");

      if (type === "batch") {
        setBatches((prev) => [...prev, data]);
        setForm((f) => ({ ...f, batchId: String(data.id) }));
        setOpenBatch(false);
      } else {
        setDepartments((prev) => [...prev, data]);
        setForm((f) => ({ ...f, departmentId: String(data.id) }));
        setOpenDept(false);
      }

      setNewValue("");
      setModalErr("");
      console.log(`${type} added successfully: ${v}`);
    } catch (err) {
      setModalErr(err.message);
      console.error(err.message);
    }
  };

  /* ---------- UI ---------- */
  if (isLoading) {
    return (
      <div className="text-center py-10 text-lg font-medium text-violet-600">
        Loading Event {id}...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        {/* Updated Title */}
        <h2 className="text-xl font-semibold text-dark-blue">
          Edit Event (ID: {id})
        </h2>
        <button
          onClick={() => navigate("/admin/events")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} /> View All Events
        </button>
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-[1fr_360px]">
          {/* Left form */}
          <div>
            <Field
              label="Date & Time"
              required
              error={errors.time || errors.date || errors.start || errors.end}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                    onChange={(e) =>
                      setForm({ ...form, start: e.target.value })
                    }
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
            </Field>

            <div className="mt-4">
              <Field label="Event Title" required error={errors.title}>
                <input
                  className={t.input}
                  placeholder="Enter event name"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </Field>
            </div>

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
                disabled={isSubmitting} // Disable when submitting
                className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors 
                  ${
                    isSubmitting
                      ? "bg-violet-400 cursor-not-allowed"
                      : "bg-violet-600 hover:bg-violet-700"
                  }`}
              >
                {isSubmitting ? "Updating..." : "Update Event"}
              </button>
            </div>
          </div>

          {/* Right: Conflicts */}
          <aside className="rounded-2xl border border-border-blue bg-white p-4">
            <h4 className="text-sm font-semibold text-dark-blue">
              Conflicts ({conflicts.length})
            </h4>
            <ul className="mt-3 space-y-3">
              {conflicts.length === 0 && (
                <li className={`${t.chip} text-blue-gray`}>
                  No conflicts detected with this event.
                </li>
              )}
              {conflicts.map((c) => (
                <li
                  key={`${c.type}-${c.id}`}
                  className="text-sm text-dark-blue"
                >
                  {c.type === "event" ? (
                    <span className="text-blue-500">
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
