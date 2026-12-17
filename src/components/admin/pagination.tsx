import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
export function Pagination({
  current,
  pages,
  onChange,
  label,
}: {
  current: number;
  pages: number;
  onChange: (page: number) => void;
  label: string;
}) {
  const firstPage = Math.max(1, Math.min(current - 2, pages - 4));
  return (
    <nav aria-label={label}>
      <ul className="pagination">
        <li className="page-item">
          <button
            className="page-link"
            type="button"
            aria-label="Trang trước"
            disabled={current === 1}
            onClick={() => onChange(current - 1)}
          >
            <IconChevronLeft size={16} />
          </button>
        </li>
        {Array.from(
          { length: Math.min(5, pages) },
          (_, i) => firstPage + i,
        ).map((n) => (
          <li
            className={n === current ? "page-item active" : "page-item"}
            key={n}
          >
            <button
              className="page-link"
              type="button"
              aria-current={n === current ? "page" : undefined}
              onClick={() => onChange(n)}
            >
              {n}
            </button>
          </li>
        ))}
        <li className="page-item">
          <button
            className="page-link"
            type="button"
            aria-label="Trang sau"
            disabled={current === pages}
            onClick={() => onChange(current + 1)}
          >
            <IconChevronRight size={16} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
