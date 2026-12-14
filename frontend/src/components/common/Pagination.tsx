import Button from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean; // true while a page is loading
  className: string; // the page's own CSS class (admin-pagination, mv-pagination...)
  alwaysShow?: boolean; // false = hidden when there is only one page
}

// "Previous  Page 2 of 5  Next" (used by every list page)
export default function Pagination({ page, totalPages, onPageChange, disabled = false, className, alwaysShow = false }: PaginationProps) {
  if (!alwaysShow && totalPages <= 1) return null;
  return (
    <div className={className}>
      <Button variant="secondary" size="sm" disabled={page <= 1 || disabled} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span>Page {page} of {totalPages}</span>
      <Button variant="secondary" size="sm" disabled={page >= totalPages || disabled} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}