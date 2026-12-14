interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className: string; // the page's own CSS class (admin-search, mv-search...)
}

// Search box used on every list page
export default function SearchInput({ value, onChange, placeholder, className }: SearchInputProps) {
  return (
    <input
      className={className}
      type="search"
      placeholder={placeholder}
      aria-label={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}