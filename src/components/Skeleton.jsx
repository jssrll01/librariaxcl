const many = (count, className) => Array.from({ length: count }, (_, i) => <span key={i} className={className} />)

export const Lines = ({ count = 4 }) => <div aria-hidden="true">{many(count, 'bone line')}</div>

const grid = <div className="grid">{many(4, 'bone cover')}</div>

const shapes = {
  book: <div className="details"><div className="details-cover"><span className="bone cover" /></div><div><span className="bone title" /><Lines count={6} /></div></div>,
  read: <div className="sk-narrow"><span className="bone title" /><Lines count={12} /></div>,
  library: <><span className="bone title" />{many(2, 'bone field')}{grid}</>,
  history: <><span className="bone title" />{many(6, 'bone field')}</>,
  settings: <div className="settings"><span className="bone title" />{many(3, 'bone box')}</div>
}

export default function Skeleton({ page }) {
  return (
    <div role="status" aria-label="Loading">
      {shapes[page] || <><span className="bone title" />{grid}</>}
    </div>
  )
}
