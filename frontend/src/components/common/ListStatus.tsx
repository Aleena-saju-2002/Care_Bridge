interface ListStatusProps {
  error?: string;
  loading: boolean; // true only on the FIRST load (later the old list stays visible)
  isEmpty: boolean;
  loadingText: string;
  emptyText: string;
  className: string; // the page's own CSS class for the message (admin-message, mv-empty...)
}

// The error / "Loading..." / "Nothing found" message above every list
export default function ListStatus({ error, loading, isEmpty, loadingText, emptyText, className }: ListStatusProps) {
  if (error) return <div className="cb-alert">{error}</div>;
  if (loading) return <p className={className}>{loadingText}</p>;
  if (isEmpty) return <p className={className}>{emptyText}</p>;
  return null;
}