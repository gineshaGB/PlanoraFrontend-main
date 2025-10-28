import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import StudentTable from "../../Components/Admin/StudentTable.jsx";
import SelectInput from "../../Components/Admin/filters/SelectInput.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { useNavigate } from "react-router-dom";

/* ---------- theme ---------- */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
};

const PAGE_SIZE = 6;

export default function StudentsScreen() {
  const navigate = useNavigate();

  // states
  const [students, setStudents] = useState([]);
  const [dept, setDept] = useState("");
  const [batch, setBatch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  /* ---------- Fetch students from backend ---------- */
  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:8080/api/students")
      .then((r) => r.json())
      .then((data) => {
        console.log("Fetched students:", data);
        setStudents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load students:", err);
        setLoading(false);
      });
  }, []);

  /* ---------- Derive departments and batches ---------- */
  const departments = useMemo(
    () => Array.from(new Set(students.map((s) => s.departmentName))).sort(),
    [students]
  );
  const batches = useMemo(
    () => Array.from(new Set(students.map((s) => s.batchName))).sort(),
    [students]
  );

  /* ---------- Filter + pagination ---------- */
  const filtered = useMemo(
    () =>
      students.filter(
        (s) =>
          (!dept || s.departmentName === dept) &&
          (!batch || s.batchName === batch)
      ),
    [students, dept, batch]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  /* ---------- Actions ---------- */
  const onAdd = () => navigate("/admin/students/invite");
  const onEdit = (row) => alert("Edit: " + row.stundetID);
  const onDelete = async (row) => {
    if (!confirm(`Delete "${row.stundetID} - ${row.fullName}"?`)) return;
    try {
      await fetch(`http://localhost:8080/api/students/${row.id}`, {
        method: "DELETE",
      });
      setStudents((prev) => prev.filter((s) => s.id !== row.id));
      alert("✅ Deleted successfully");
    } catch {
      alert("❌ Failed to delete student");
    }
  };

  /* ---------- Render ---------- */
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Students</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className={`rounded-2xl border p-4 ${t.card}`}>
        {/* Filters */}
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput
            label="All Departments"
            value={dept}
            onChange={setDept}
            options={departments}
          />
          <SelectInput
            label="All Batches / Groups"
            value={batch}
            onChange={setBatch}
            options={batches}
          />
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-center text-sm text-blue-gray py-10">
            Loading students...
          </p>
        ) : students.length === 0 ? (
          <p className="text-center text-sm text-blue-gray py-10">
            No students found.
          </p>
        ) : (
          <StudentTable rows={pageItems} onEdit={onEdit} onDelete={onDelete} />
        )}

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
