// Single-series line chart: 2px line, 8px markers, recessive grid, hover tooltip, table view.
import { useState } from 'react'

export interface Point {
  label: string
  value: number
  detail?: string
}

export function LineChart({ data, unit = '', max, height = 180, title }: { data: Point[]; unit?: string; max?: number; height?: number; title: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  if (!data.length) return <p className="py-8 text-center text-sm text-slate-500">No data yet.</p>
  const W = 560
  const H = height
  const pad = { l: 36, r: 14, t: 24, b: 26 }
  const top = max ?? Math.max(10, Math.ceil((Math.max(...data.map((d) => d.value)) * 1.2) / 10) * 10)
  const x = (i: number) => pad.l + (data.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (data.length - 1))
  const y = (v: number) => pad.t + (1 - v / top) * (H - pad.t - pad.b)
  const ticks = [0, top / 2, top]
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ')
  const last = data.length - 1
  return (
    <figure className="relative">
      <div className="mb-1 flex justify-end">
        <button className="text-xs font-semibold text-brand-700 hover:underline" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? 'Show chart' : 'Show table'}
        </button>
      </div>
      {table ? (
        <table className="w-full text-sm">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="py-1">Date</th>
              <th>Value</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="py-1">{d.label}</td>
                <td className="tabular-nums">{d.value}{unit}</td>
                <td className="text-slate-500">{d.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title} onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
              <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">
                {Math.round(t)}
              </text>
            </g>
          ))}
          <path d={path} fill="none" stroke="#1e5bd6" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => (
            <circle key={i} cx={x(i)} cy={y(d.value)} r={hover === i ? 5.5 : 4} fill="#1e5bd6" stroke="#fff" strokeWidth={2} />
          ))}
          <text x={x(last)} y={y(data[last].value) - 10} textAnchor={data.length > 1 ? 'end' : 'middle'} fontSize={12} fontWeight={600} fill="#14234d">
            {data[last].value}
            {unit}
          </text>
          <text x={pad.l} y={H - 6} fontSize={11} fill="#64748b">{data[0].label}</text>
          {data.length > 1 && <text x={W - pad.r} y={H - 6} textAnchor="end" fontSize={11} fill="#64748b">{data[last].label}</text>}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#94a3b8" strokeDasharray="3 3" />}
          {data.map((_, i) => (
            <rect key={i} x={x(i) - (W - pad.l - pad.r) / Math.max(1, data.length - 1) / 2} y={0} width={(W - pad.l - pad.r) / Math.max(1, data.length - 1)} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
          ))}
        </svg>
      )}
      {!table && hover !== null && (
        <div className="pointer-events-none absolute top-6 rounded-lg bg-brand-900 px-2.5 py-1.5 text-xs text-white shadow" style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 60px), calc(100% - 140px))` }}>
          <div className="font-semibold tabular-nums">{data[hover].value}{unit}</div>
          <div className="opacity-80">{data[hover].label}</div>
          {data[hover].detail && <div className="opacity-80">{data[hover].detail}</div>}
        </div>
      )}
    </figure>
  )
}

/** Simple progress meter with a visible text value. */
export function Meter({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="tabular-nums font-semibold text-slate-800">{v}%</span>
      </div>
      <div className="h-2 rounded-full bg-brand-100" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-2 rounded-full bg-brand-600" style={{ width: `${v}%` }} />
      </div>
    </div>
  )
}
