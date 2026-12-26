export default function ShelfIcon({ size = 20, strokeWidth = 1.75 }) {
  return (
    <svg className="shelficon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 21h20" />
      <path d="M4 7h4v14H4zM8 3h5v18H8z" />
      <path d="M4 10h4M8 7h5" />
      <path className="tilt" d="M15.5 8.5l3.5-1 3 12-3.5 1z" />
    </svg>
  )
}
