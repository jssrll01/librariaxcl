export default function Progress({ value, label }) {
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={value}>
      <span style={{ transform: `scaleX(${value / 100})` }} />
    </div>
  )
}
