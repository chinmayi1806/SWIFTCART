import { useDispatch } from "react-redux";
import { setPage } from "../features/catalog/catalogSlice";

export default function Pagination({ currentPage, totalPages }) {
  const dispatch = useDispatch();

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="pagination" aria-label="Product pagination">
      <button
        type="button"
        className="page-action"
        disabled={currentPage === 1}
        onClick={() => dispatch(setPage(currentPage - 1))}
      >
        Previous
      </button>

      <div className="page-numbers">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className={pageNumber === currentPage ? "page-number active" : "page-number"}
            onClick={() => dispatch(setPage(pageNumber))}
          >
            {pageNumber}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="page-action"
        disabled={currentPage === totalPages}
        onClick={() => dispatch(setPage(currentPage + 1))}
      >
        Next
      </button>
    </nav>
  );
}
