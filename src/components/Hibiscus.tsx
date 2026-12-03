import { PETAL_PATH } from '../brand'

export function Hibiscus({ size = 28, ring = true }: { size?: number; ring?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" aria-hidden="true" className="hibiscus">
      {ring && <circle r="56" fill="none" stroke="currentColor" strokeWidth="5" />}
      <g transform="translate(0 2) scale(0.82)">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={PETAL_PATH} transform={`rotate(${i * 72})`} fill="currentColor" stroke="var(--bg)" strokeWidth="2.5" />
        ))}
        <path d="M0 0 Q10 -14 14 -34" stroke="var(--bg)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}
