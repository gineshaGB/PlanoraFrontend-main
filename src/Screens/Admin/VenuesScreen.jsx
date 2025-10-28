import { useEffect, useMemo, useState } from "react";
import { Plus, Armchair } from "lucide-react";
import VenueTable from "../../Components/Admin/VenueTable.jsx";
import SelectInput from "../../Components/Admin/filters/SelectInput.jsx";
import CapacityInput from "../../Components/Admin/filters/CapacityInput.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { useNavigate } from "react-router-dom";

/* light tokens to match your design */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
};

const PAGE_SIZE = 6;

export default function VenuesScreen() {
  // state
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  // filters
  const [type, setType] = useState("");
  const [building, setBuilding] = useState("");
  const [minCap, setMinCap] = useState("");

  // pagination
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  // fetch venues
  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8080/api/venues");
      const data = await res.json();
      setVenues(data);
      console.log(data);
    } catch (err) {
      console.error("Failed to load venues", err);
    } finally {
      setLoading(false);
    }
  };

  // filter options
  const types = useMemo(
    () => Array.from(new Set(venues.map((v) => v.type).filter(Boolean))).sort(),
    [venues]
  );

  const buildings = useMemo(
    () =>
      Array.from(
        new Set(venues.map((v) => v.buildingName || "Unassigned"))
      ).sort(),
    [venues]
  );

  // apply filters
  const filtered = useMemo(() => {
    const cap = Number(minCap) || 0;
    return venues.filter(
      (v) =>
        (!type || v.type === type) &&
        (!building || (v.buildingName || "Unassigned") === building) &&
        (cap === 0 || (v.capacity ?? 0) >= cap)
    );
  }, [venues, type, building, minCap]);

  // pagination logic
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(Math.max(1, page), pageCount);
  const startIdx = (pageSafe - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  // actions
  const onAddVenue = () => navigate("/admin/venues/new");

  const onEdit = (row) => {
    navigate(`/admin/venues/${row.id}/edit`);
  };

  const onDelete = async (row) => {
    if (!confirm(`Delete "${row.name}"?`)) return;
    try {
      const res = await fetch(`http://localhost:8080/api/venues/${row.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setVenues((prev) => prev.filter((v) => v.id !== row.id));
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete venue");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while deleting venue.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-dark-blue">Venues</h2>
        <button
          onClick={onAddVenue}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
        >
          <Plus size={16} /> Add Venue
        </button>
      </div>

      <div className={`rounded-2xl border p-4 ${t.card}`}>
        {/* filters */}
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SelectInput
            label="All Type"
            value={type}
            onChange={setType}
            options={types}
          />
          <SelectInput
            label="All Building"
            value={building}
            onChange={setBuilding}
            options={buildings}
          />
          <CapacityInput
            label="Capacity"
            icon={Armchair}
            value={minCap}
            onChange={setMinCap}
            placeholder="Capacity"
          />
        </div>

        {/* table */}
        {loading ? (
          <p className="text-center text-blue-gray">Loading venues...</p>
        ) : (
          <VenueTable rows={pageItems} onEdit={onEdit} onDelete={onDelete} />
        )}

        {/* footer / pagination */}
        <div className="mt-4 flex items-center justify-between">
          <p className={`text-xs ${t.subtle}`}>
            Showing {filtered.length === 0 ? 0 : startIdx + 1} to{" "}
            {Math.min(startIdx + PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} results
          </p>
          <Pagination
            page={pageSafe}
            pageCount={pageCount}
            onChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
