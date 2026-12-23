import { useState } from 'react';

const pageSizes = [5, 10, 25, 50, 100];

export function useTablePagination(rows, scope = '') {
  const signature = JSON.stringify([scope, rows.map((row) => row.id)]);
  const [state, setState] = useState({ page: 1, size: 25, signature: '' });
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / state.size));
  const page = state.signature === signature ? Math.min(state.page, pageCount) : 1;
  const offset = (page - 1) * state.size;
  return {
    rows: rows.slice(offset, offset + state.size),
    total,
    first: total ? offset + 1 : 0,
    last: Math.min(offset + state.size, total),
    page,
    pageCount,
    size: state.size,
    changeSize: (size) => setState({ size, page: 1, signature }),
    changePage: (nextPage) => setState({ ...state, signature, page: Math.min(pageCount, Math.max(1, nextPage)) }),
  };
}

export default function TablePagination({ pagination }) {
  const { total, first, last, page, pageCount, size, changeSize, changePage } = pagination;
  return (
    <nav className="table-pagination" aria-label="Table pagination">
      <label className="table-pagination-size">
        Rows per page:
        <select aria-label="Rows per page" value={size} onChange={(event) => changeSize(Number(event.target.value))}>
          {pageSizes.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
      <span aria-live="polite">{first}&ndash;{last} of {total}</span>
      <div className="table-pagination-actions">
        <button type="button" aria-label="Go to previous page" disabled={page <= 1} onClick={() => changePage(page - 1)}>&lsaquo;</button>
        <button type="button" aria-label="Go to next page" disabled={page >= pageCount} onClick={() => changePage(page + 1)}>&rsaquo;</button>
      </div>
    </nav>
  );
}
