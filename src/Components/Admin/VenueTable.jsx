import { Pencil, Trash2 } from "lucide-react";

const t = {
  subtle: "text-blue-gray",
  divide: "divide-border-blue",
};

export default function VenueTable({ rows = [], onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-blue bg-white">
      {/* header */}
      <div className="grid grid-cols-12 gap-2 border-b border-border-blue px-4 py-3 text-xs font-medium text-blue-gray">
        <div className="col-span-5">Venue Name</div>
        <div className="col-span-3">Type</div>
        <div className="col-span-2">Building</div>
        <div className="col-span-1">Capacity</div>
        <div className="col-span-1 text-right">Action</div>
      </div>

      {/* rows */}
      <ul className={`divide-y ${t.divide}`}>
        {rows.map((r) => (
          <li
            key={r.id}
            className="grid grid-cols-12 items-center gap-2 px-4 py-3"
          >
            <div className="col-span-5 truncate text-sm text-dark-blue">
              {r.name}
            </div>
            <div className="col-span-3 truncate text-sm text-dark-blue">
              {r.type}
            </div>
            <div className="col-span-2 truncate text-sm text-dark-blue">
              {r.buildingName}
            </div>
            <div className="col-span-1 text-sm text-dark-blue">
              {r.capacity}
            </div>

            <div className="col-span-1 flex items-center justify-end gap-3">
              <button
                onClick={() => onEdit?.(r)}
                className="rounded p-1 text-blue-gray hover:bg-light-blue"
                aria-label={`Edit ${r.name}`}
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => onDelete?.(r)}
                className="rounded p-1 text-blue-gray hover:bg-light-blue"
                aria-label={`Delete ${r.name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}

        {rows.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-blue-gray">
            No venues match your filters.
          </li>
        )}
      </ul>
    </div>
  );
}
