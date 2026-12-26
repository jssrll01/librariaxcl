const many = (count, className) => Array.from({ length: count }, (_, i) => <span key={i} className={className} />)

export const Lines = ({ count = 4 }) => <div aria-hidden="true">{many(count, 'bone line')}</div>

export default function Skeleton({ page }) {
  return (
    <div role="status" aria-label="Loading">
      <span className="bone title" />
      {page === 'read' || page === 'settings' ? <Lines count={10} /> : <div className="shelves">{many(3, 'bone cover')}</div>}
    </div>
  )
}
