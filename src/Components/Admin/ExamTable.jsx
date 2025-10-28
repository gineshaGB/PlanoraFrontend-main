import { Pencil, Trash2 } from "lucide-react";

const t = {
  subtle: "text-blue-gray",
  divide: "divide-border-blue",
};

const months = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const fmtTime = (d) => {
  const h = d.getHours();
  const m = pad(d.getMinutes());
  const am = h < 12;
  const hh = ((h + 11) % 12) + 1;
  return `${hh}.${m}${am ? "am" : "pm"}`;
};
const fmtRange = (start, end) => `${fmtTime(start)} – ${fmtTime(end)}`;
const fmtDay = (d) =>
  `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}`;

export default function ExamTable({ rows = [], onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-blue bg-white">
      {/* header */}
      <div
        className="
          grid border-b border-border-blue px-4 py-3 text-xs font-medium text-blue-gray
          grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)_minmax(0,1fr)_auto]
          gap-2
        "
      >
        <div>Title</div>
        {/* <div>Type</div> */}
        <div>Batch / Group</div>
        <div>Date &amp; Time</div>
        <div>Venue</div>
        <div className="text-right">Action</div>
      </div>

      {/* rows */}
      <ul className={`divide-y ${t.divide}`}>
        {rows.map((r) => {
          const s = new Date(r.start_utc);
          const e = new Date(r.end_utc);
          return (
            <li
              key={r.id}
              className="
                grid items-center gap-2 px-4 py-3
                grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)_minmax(0,1fr)_auto]
              "
            >
              <div className="min-w-0 truncate text-sm text-dark-blue">
                {r.title}
              </div>
              {/* <div className="min-w-0 truncate text-sm text-blue-gray">
                {r.type}
              </div> */}
              <div className="min-w-0 truncate text-sm text-blue-gray">
                {r.batchName}
              </div>
              <div className="min-w-0 truncate text-sm text-blue-gray">
                {fmtDay(s)}, {fmtRange(s, e)}
              </div>
              <div className="min-w-0 truncate text-sm text-blue-gray underline decoration-transparent hover:decoration-inherit">
                {r.venueName}
              </div>

              {/* actions pinned to the right */}
              <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                <button
                  onClick={() => onEdit?.(r)}
                  className="rounded p-1 text-blue-gray hover:bg-light-blue"
                  aria-label={`Edit ${r.title}`}
                  title="Edit"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => onDelete?.(r)}
                  className="rounded p-1 text-blue-gray hover:bg-light-blue"
                  aria-label={`Delete ${r.title}`}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          );
        })}

        {rows.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-blue-gray">
            No exams match your filters.
          </li>
        )}
      </ul>
    </div>
  );
}
