export default function ShelfIcon({ size = 20, strokeWidth = 1.75 }) {
  return (
    <svg className="shelficon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 11h20M2 22h20" />
      <path d="M4 3h3v8H4zM9 5h3v6H9z" />
      <path className="tilt" d="M16 3h3v8h-3z" />
      <path className="drop" d="M5 14h3v8H5z" />
      <path d="M10 16h3v6h-3zM15 14h4v8h-4z" />
    </svg>
  )
}
