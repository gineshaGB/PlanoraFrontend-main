// src/pages/admin/AddStudentScreen.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Plus, ChevronDown, X, Info } from "lucide-react";

/* ---------- theme tokens ---------- */
const t = {
  card: "bg-primary border-border-blue",
  subtle: "text-blue-gray",
  input:
    "w-full rounded-xl border border-border-blue bg-white px-3 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20",
};

/* ---------- tiny helpers ---------- */
function Field({ label, right, required, hint, error, children }) {
  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between">
        <div className="text-xs font-medium text-blue-gray">
          {label} {required && <span className="text-rose-500">*</span>}
        </div>
        {right}
      </div>
      {children}
      {hint && !error && (
        <div className="mt-1 text-[11px] text-blue-gray">{hint}</div>
      )}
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

/* headless modal */
function Modal({ open, title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    setTimeout(
      () => ref.current?.querySelector("input,button,select")?.focus(),
      0
    );
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          ref={ref}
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
export default function AddStudentScreen() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [form, setForm] = useState({
    initialsName: "",
    firstName: "",
    lastName: "",
    nic: "",
    email: "",
    departmentId: "",
    batchId: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // modals for add-option
  const [openDept, setOpenDept] = useState(false);
  const [openBatch, setOpenBatch] = useState(false);
  const [newValue, setNewValue] = useState("");
  const [modalErr, setModalErr] = useState("");

  /* ---------- Load existing departments & batches ---------- */
  useEffect(() => {
    Promise.all([
      fetch("http://localhost:8080/api/departments").then((r) => r.json()),
      fetch("http://localhost:8080/api/batches").then((r) => r.json()),
    ])
      .then(([deps, bats]) => {
        setDepartments(deps);
        setBatches(bats);
      })
      .catch((err) => console.error("Failed to load data:", err));
  }, []);

  const nicOk = (v) => /^(\d{9}[vVxX]|\d{12})$/.test(v.trim());

  const validate = () => {
    const e = {};
    if (!form.initialsName.trim())
      e.initialsName = "Student name with initials is required.";
    if (!form.firstName.trim()) e.firstName = "First name is required.";
    if (!form.lastName.trim()) e.lastName = "Last name is required.";
    if (!form.departmentId) e.departmentId = "Select a department.";
    if (!form.batchId) e.batchId = "Select a batch/group.";
    if (!form.nic.trim()) e.nic = "NIC is required.";
    else if (!nicOk(form.nic)) e.nic = "Invalid NIC format.";
    if (!form.email.trim()) e.email = "Email is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ---------- Submit ---------- */
  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.initialsName,
          firstName: form.firstName,
          lastName: form.lastName,
          nic: form.nic,
          email: form.email,
          department_id: Number(form.departmentId),
          batch_id: Number(form.batchId),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create student");

      alert(`✅ Student created:\n${data.student.studentID}`);
      navigate("/admin/students");
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Modals for add department/batch ---------- */
  const addAndSelect = (endpoint, list, setList, key) => {
    const v = newValue.trim();
    if (!v) return setModalErr("Value is required.");

    fetch(`http://localhost:8080/api/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        endpoint === "departments" ? { name: v } : { label: v }
      ),
    })
      .then((r) => r.json())
      .then((added) => {
        setList([...list, added]);
        setForm((f) => ({ ...f, [key]: added.id }));
        setNewValue("");
        setModalErr("");
        endpoint === "departments" ? setOpenDept(false) : setOpenBatch(false);
      })
      .catch(() => setModalErr("Failed to save. Try again."));
  };

  /* ---------- UI ---------- */
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Add Student</h2>
        <button
          onClick={() => navigate("/admin/students")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Eye size={16} />
          View
        </button>
      </div>

      <form onSubmit={submit} className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field
            label="Name with initials"
            required
            error={errors.initialsName}
          >
            <input
              className={t.input}
              placeholder="E.X.A.P Example"
              value={form.initialsName}
              onChange={(e) =>
                setForm({ ...form, initialsName: e.target.value })
              }
            />
          </Field>

          <Field label="Department" required error={errors.departmentId}>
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
            <div className="mt-1">
              <SmallIconButton
                title="Add department"
                onClick={() => setOpenDept(true)}
              >
                <Plus size={14} />
              </SmallIconButton>
            </div>
          </Field>

          <Field label="First Name" required error={errors.firstName}>
            <input
              className={t.input}
              placeholder="eg: Amal"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </Field>

          <Field label="Last Name" required error={errors.lastName}>
            <input
              className={t.input}
              placeholder="eg: Perera"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </Field>

          <Field
            label="Email"
            required
            error={errors.email}
            hint="Used as login username"
          >
            <input
              className={t.input}
              placeholder="eg: example@gmail.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>

          <Field
            label="NIC"
            required
            error={errors.nic}
            hint="Format: 9 digits + V/X (e.g., 982582741V) or 12 digits"
          >
            <input
              className={t.input}
              value={form.nic}
              onChange={(e) => setForm({ ...form, nic: e.target.value })}
            />
          </Field>

          <Field label="Batch / Group" required error={errors.batchId}>
            <Select
              value={form.batchId}
              onChange={(e) => setForm({ ...form, batchId: e.target.value })}
              placeholder="Select Batch"
              options={batches.map((b) => ({ id: b.id, label: b.label }))}
            />
            <div className="mt-1">
              <SmallIconButton
                title="Add batch/group"
                onClick={() => setOpenBatch(true)}
              >
                <Plus size={14} />
              </SmallIconButton>
            </div>
          </Field>
        </div>

        <div className="mt-10">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>

      {/* Add Department Modal */}
      <Modal
        open={openDept}
        onClose={() => setOpenDept(false)}
        title="Add Department"
      >
        <div className="space-y-3">
          <input
            className={t.input}
            placeholder="e.g., AI & Data"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue bg-white px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setOpenDept(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={() =>
                addAndSelect(
                  "departments",
                  departments,
                  setDepartments,
                  "departmentId"
                )
              }
            >
              Save
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Batch Modal */}
      <Modal
        open={openBatch}
        onClose={() => setOpenBatch(false)}
        title="Add Batch / Group"
      >
        <div className="space-y-3">
          <input
            className={t.input}
            placeholder="e.g., 4y 2sem"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          {modalErr && <div className="text-xs text-rose-600">{modalErr}</div>}
          <div className="flex justify-end gap-2">
            <button
              className="rounded-xl border border-border-blue bg-white px-3 py-2 text-sm hover:bg-light-blue"
              onClick={() => setOpenBatch(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              onClick={() =>
                addAndSelect("batches", batches, setBatches, "batchId")
              }
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
