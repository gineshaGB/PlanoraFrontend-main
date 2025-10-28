import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pageCount, onChange }) {
  const range = usePageRange(page, pageCount);

  return (
    <nav className="inline-flex items-center gap-2" aria-label="Pagination">
      <IconButton
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        label="Previous"
      >
        <ChevronLeft size={16} />
      </IconButton>

      {range.map((it, idx) =>
        it === "…" ? (
          <span key={`dots-${idx}`} className="px-2 text-blue-gray">
            …
          </span>
        ) : (
          <PageButton
            key={it}
            active={it === page}
            onClick={() => onChange(it)}
          >
            {it}
          </PageButton>
        )
      )}

      <IconButton
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
        label="Next"
      >
        <ChevronRight size={16} />
      </IconButton>
    </nav>
  );
}

function PageButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={[
        "h-8 w-8 rounded-lg text-sm",
        active
          ? "bg-violet-600 font-semibold text-white"
          : "text-dark-blue hover:bg-light-blue",
      ].join(" ")}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </button>
  );
}

function IconButton({ disabled, onClick, label, children }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      title={label}
      className={[
        "grid h-8 w-8 place-items-center rounded-lg",
        disabled ? "text-blue-gray/50" : "text-dark-blue hover:bg-light-blue",
      ].join(" ")}
      aria-label={label}
    >
      {children}
    </button>
  );
}

/* Build “1 … 3 4 [5] 6 7 … 10” style ranges */
function usePageRange(page, pageCount, delta = 1) {
  const pages = [];
  const left = Math.max(2, page - delta);
  const right = Math.min(pageCount - 1, page + delta);

  pages.push(1);
  if (left > 2) pages.push("…");
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < pageCount - 1) pages.push("…");
  if (pageCount > 1) pages.push(pageCount);

  return pages;
}
