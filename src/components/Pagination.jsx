
export default function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;

  return (
    <nav className="pager" aria-label="Movie pages">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ← Previous
      </button>

      <span>
        Page <b>{page}</b> of <b>{total}</b>
      </span>

      <button
        disabled={page >= total}
        onClick={() => onChange(page + 1)}
      >
        Next →
      </button>
    </nav>
  );
}
