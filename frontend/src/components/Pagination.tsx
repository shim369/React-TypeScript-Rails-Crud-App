import type { To } from "react-router";
import { Link } from "react-router";

interface PaginationProps {
  page: number;
  pages: number;
  linkTo: (page: number) => To;
}

/** The first, last and nearby pages, with null where pages are skipped. */
function pageItems(page: number, pages: number) {
  const items: (number | null)[] = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) items.push(n);
    else if (items.at(-1) !== null) items.push(null);
  }
  return items;
}

function Pagination({ page, pages, linkTo }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      {page > 1 && (
        <Link to={linkTo(page - 1)} rel="prev">
          Previous
        </Link>
      )}
      {pageItems(page, pages).map((n, i) =>
        n === null ? (
          <span key={i < 3 ? "before" : "after"}>…</span>
        ) : (
          <Link key={n} to={linkTo(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>
            {n}
          </Link>
        ),
      )}
      {page < pages && (
        <Link to={linkTo(page + 1)} rel="next">
          Next
        </Link>
      )}
    </nav>
  );
}

export default Pagination;
