import { useEffect, useMemo, useState } from "react";
import { Plus, CalendarClock } from "lucide-react";
import ExamTable from "../../Components/Admin/ExamTable.jsx";
import SelectInput from "../../Components/Admin/filters/SelectInput.jsx";
import DateOnlyInput from "../../Components/Admin/filters/DateOnlyInput.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { useNavigate } from "react-router-dom";

/* tokens (match your theme) */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
};

const PAGE_SIZE = 6;

/* date utility (avoids timezone mismatch) */
const ymdLocal = (d) => {
  const x = new Date(d);
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const da = String(x.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
};

export default function ExamsScreen() {
  /* ---------- State ---------- */
  const [exams, setExams] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // const [type, setType] = useState("");
  const [batch, setBatch] = useState("");
  const [date, setDate] = useState(""); // YYYY-MM-DD
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  /* ---------- Fetch Exams ---------- */
  const fetchExams = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/exams");
      if (!response.ok) {
        setError("Failed to fetch exams");
        console.error("Error:", response.statusText);
        setLoading(false);
        return;
      }
      const data = await response.json();
      console.log("Fetched exams:", data);
      setExams(data);
      setError(null);
    } catch (error) {
      console.error("Error fetching exams:", error);
      setError("Network error while fetching exams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  /* ---------- Derived Filters ---------- */
  // const types = useMemo(
  //   () => Array.from(new Set(exams.map((e) => e.type))).sort(),
  //   [exams]
  // );

  const batches = useMemo(
    () => Array.from(new Set(exams.map((e) => e.batchName))).sort(),
    [exams]
  );

  const filtered = useMemo(() => {
    return exams.filter((e) => {
      // const matchesType = !type || e.type === type;
      const matchesBatch = !batch || e.batchName === batch;
      const matchesDate = !date || ymdLocal(e.start_utc) === date;
      return matchesBatch && matchesDate;
    });
  }, [batch, date, exams]);

  /* ---------- Pagination ---------- */
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const pageItems = filtered
    .slice()
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(startIdx, startIdx + PAGE_SIZE);

  /* ---------- Actions ---------- */
  const onAdd = () => navigate("/admin/exams/create");
  const onEdit = (row) => navigate(`/admin/exams/edit/${row.id}`);

  const onDelete = async (row) => {
    if (!confirm(`Delete "${row.title}"?`)) return;
    try {
      const res = await fetch(`http://localhost:8080/api/exams/${row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete exam");
      alert("Exam deleted successfully.");
      await fetchExams(); // refresh list
    } catch (err) {
      console.error(err);
      alert("Error deleting exam. Please try again.");
    }
  };

  /* ---------- Render ---------- */
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Exams</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Plus size={16} /> Add Exam
        </button>
      </div>

      {/* Card */}
      <div className={`rounded-2xl border p-4 ${t.card}`}>
        {/* Filters */}
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* <SelectInput
            label="All Type"
            value={type}
            onChange={setType}
            options={types}
          /> */}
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

        {/* Loading / Error / Table */}
        {loading ? (
          <div className="py-6 text-center text-blue-gray italic">
            Loading exams...
          </div>
        ) : error ? (
          <div className="py-6 text-center text-rose-600">{error}</div>
        ) : (
          <ExamTable rows={pageItems} onEdit={onEdit} onDelete={onDelete} />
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
