import { Pencil, Trash2 } from "lucide-react";

const t = {
  divide: "divide-border-blue",
};

/* grid columns: ID | Name | Dept | Batch | Actions */
export default function StudentTable({ rows = [], onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-blue bg-white">
      {/* header */}
      <div
        className="
          grid gap-2 border-b border-border-blue px-4 py-3 text-xs font-medium text-blue-gray
          grid-cols-[minmax(0,2fr)_minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_auto]
        "
      >
        <div>Student ID</div>
        <div>Name</div>
        <div>Department</div>
        <div>Batch / Group</div>
        <div className="text-right">Action</div>
      </div>

      {/* rows */}
      <ul className={`divide-y ${t.divide}`}>
        {rows.map((r) => (
          <li
            key={r.id}
            className="
              grid items-center gap-2 px-4 py-3
              grid-cols-[minmax(0,2fr)_minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_auto]
            "
          >
            <div className="min-w-0 truncate text-sm text-dark-blue">
              {r.stundetID}
            </div>
            <div className="min-w-0 truncate text-sm text-dark-blue">
              {r.firstName} {r.lastName}
            </div>
            <div className="min-w-0 truncate text-sm text-blue-gray">
              {r.departmentName}
            </div>
            <div className="min-w-0 truncate text-sm text-blue-gray">
              {r.batchName}
            </div>

            {/* actions pinned to right */}
            <div className="flex items-center justify-end gap-3 whitespace-nowrap">
              <button
                onClick={() => onEdit?.(r)}
                className="rounded p-1 text-blue-gray hover:bg-light-blue"
                aria-label={`Edit ${r.sid}`}
                title="Edit"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => onDelete?.(r)}
                className="rounded p-1 text-blue-gray hover:bg-light-blue"
                aria-label={`Delete ${r.sid}`}
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}

        {rows.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-blue-gray">
            No students match your filters.
          </li>
        )}
      </ul>
    </div>
  );
}
