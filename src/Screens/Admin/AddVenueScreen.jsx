import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Plus, ChevronDown, X } from "lucide-react";

/* theme tokens */
const t = {
  card: "bg-primary border-border-blue",
  subtle: "text-blue-gray",
  input:
    "w-full rounded-xl border border-border-blue bg-white px-3 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20",
};

/* ---------- small ui helpers ---------- */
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
          <option key={opt.value} value={opt.value}>
            {opt.label}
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

/* ---------- reusable modal ---------- */
function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="absolute inset-0 grid place-items-center p-4"
      >
        <div className="w-full max-w-md rounded-2xl border border-border-blue bg-white shadow-xl">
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
export default function AddVenueScreen() {
  const navigate = useNavigate();

  const [types] = useState([
    "Auditorium",
    "Lecture Hall",
    "Computing Lab",
    "Common Study",
    "Common Entertainment",
  ]);
  const [buildings, setBuildings] = useState([]);

  const [form, setForm] = useState({
    name: "",
    type: "",
    buildingId: "",
    capacity: "",
    allowConflicts: false,
  });
  const [errors, setErrors] = useState({});

  // modal state
  const [showBuildingModal, setShowBuildingModal] = useState(false);
  const [newBuilding, setNewBuilding] = useState("");
  const [modalError, setModalError] = useState("");

  // ref for modal input
  const modalInputRef = useRef(null);

  // keep focus stable in modal
  useEffect(() => {
    if (showBuildingModal && modalInputRef.current) {
      modalInputRef.current.focus();
    }
  }, [showBuildingModal, newBuilding]);

  // fetch buildings dynamically
  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/buildings");
      const data = await res.json();
      setBuildings(data.map((b) => ({ value: b.id, label: b.name })));
    } catch (err) {
      console.error("Failed to load buildings", err);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Venue name is required.";
    if (!form.type) e.type = "Select a venue type.";
    if (!form.buildingId) e.buildingId = "Select a building.";
    if (!form.capacity) e.capacity = "Capacity is required.";
    const cap = Number(form.capacity);
    if (form.capacity && (isNaN(cap) || cap <= 0))
      e.capacity = "Enter a positive number.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    try {
      const res = await fetch("http://localhost:8080/api/venues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        alert("Error: " + (err.error || "Failed to create venue"));
        return;
      }

      await res.json();
      navigate("/admin/venues");
    } catch (err) {
      console.error(err);
      alert("Network error while creating venue.");
    }
  };

  const saveBuilding = async () => {
    const value = newBuilding.trim();
    if (!value) return setModalError("Building name is required.");

    try {
      const res = await fetch("http://localhost:8080/api/buildings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      });

      if (!res.ok) {
        const err = await res.json();
        setModalError(err.error || "Failed to create building");
        return;
      }

      await res.json();
      setModalError("");
      setNewBuilding("");
      setShowBuildingModal(false);
      await loadBuildings(); // refresh dropdown
    } catch (err) {
      console.error(err);
      setModalError("Network error");
    }
  };

  return (
    <div className="space-y-4">
      {/* header row */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Add Venue</h2>
        <button
          onClick={() => navigate("/admin/venues")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} />
          View
        </button>
      </div>

      {/* card/form */}
      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Venue Name" required error={errors.name}>
            <input
              className={t.input}
              placeholder="Enter Location Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>

          <Field label="Type" required error={errors.type}>
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              placeholder="Select Venue Type"
              options={types.map((t) => ({ value: t, label: t }))}
            />
          </Field>

          <Field
            label="Building"
            required
            error={errors.buildingId}
            right={
              <button
                type="button"
                onClick={() => {
                  setModalError("");
                  setNewBuilding("");
                  setShowBuildingModal(true);
                }}
                className="grid h-6 w-6 place-items-center rounded-lg border border-border-blue bg-light-blue text-blue-gray hover:bg-slate-100"
              >
                <Plus size={14} />
              </button>
            }
          >
            <Select
              value={form.buildingId}
              onChange={(e) =>
                setForm({ ...form, buildingId: Number(e.target.value) })
              }
              placeholder="Select Building"
              options={buildings}
            />
          </Field>

          <Field label="Capacity" required error={errors.capacity}>
            <input
              type="number"
              min="1"
              className={t.input}
              placeholder="Enter Capacity"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </Field>

          <Field label="Allow Conflicts?">
            <input
              type="checkbox"
              checked={form.allowConflicts}
              onChange={(e) =>
                setForm({ ...form, allowConflicts: e.target.checked })
              }
            />{" "}
            <span className="text-sm text-blue-gray">Allow overlaps</span>
          </Field>
        </div>

        {/* submit bar */}
        <div className="mt-10">
          <button
            type="submit"
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
          >
            Submit
          </button>
          <p className={`mt-2 text-center text-xs ${t.subtle}`}>
            All fields marked with * are required.
          </p>
        </div>
      </form>

      {/* Add Building Modal */}
      <Modal
        open={showBuildingModal}
        onClose={() => setShowBuildingModal(false)}
        title="Add Building"
      >
        <div className="space-y-3">
          <input
            ref={modalInputRef} // ✅ keeps focus stable
            className={t.input}
            placeholder="e.g., Innovation Center"
            value={newBuilding}
            onChange={(e) => setNewBuilding(e.target.value)}
          />
          {modalError && (
            <div className="text-xs text-rose-600">{modalError}</div>
          )}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue bg-blue-gray px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setShowBuildingModal(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={saveBuilding}
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
