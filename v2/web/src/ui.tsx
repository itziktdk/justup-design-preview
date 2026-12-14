import { useId, type CSSProperties } from 'react'
import { Icon } from './icons'
import { useStore } from './store'
import type { PaletteId, Status } from './types'

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

const MATTE: Record<PaletteId, { hi: string; mid: string; lo: string; hiD: string; midD: string; loD: string; accent: string }> = {
  blue: { hi: '#e6eef6', mid: '#8ea6c4', lo: '#3c5472', hiD: '#d5e0ee', midD: '#6d85a6', loD: '#223246', accent: '#7d93b0' },
  violet: { hi: '#eeeaf4', mid: '#b0a3c4', lo: '#5a516e', hiD: '#ddd6e8', midD: '#877b9c', loD: '#312b3e', accent: '#9084aa' },
  teal: { hi: '#e4f0eb', mid: '#8cb3a3', lo: '#3a6454', hiD: '#d2e5dc', midD: '#689382', loD: '#1d372f', accent: '#739e8c' },
  amber: { hi: '#f3eee6', mid: '#c4b096', lo: '#735d42', hiD: '#ebe2d4', midD: '#a68f72', loD: '#3d3123', accent: '#b49a7c' },
  rose: { hi: '#f6ecef', mid: '#c8a7b1', lo: '#734c57', hiD: '#eadde1', midD: '#a5838e', loD: '#3d2930', accent: '#b38c97' },
  ink: { hi: '#e7eaef', mid: '#98a2b3', lo: '#445066', hiD: '#d7dce5', midD: '#7a8496', loD: '#252c3a', accent: '#8c96a8' },
}

function hashSeed(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry(seed: number) {
  let state = seed || 1
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function smoothClosed(rand: () => number, cx: number, cy: number, radius: number, count: number) {
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2
    const wobble = 0.86 + rand() * 0.22
    return [cx + Math.cos(angle) * radius * wobble, cy + Math.sin(angle) * radius * wobble]
  })
  let path = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let index = 0; index < count; index += 1) {
    const p0 = points[(index - 1 + count) % count]
    const p1 = points[index]
    const p2 = points[(index + 1) % count]
    const p3 = points[(index + 2) % count]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    path += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return `${path} Z`
}

export function Avatar({
  palette,
  status = 'active',
  size = 40,
  label,
  live = false,
  seed,
  kind = 'personal',
  dot = true,
}: {
  palette: PaletteId
  status?: Status
  size?: number
  label: string
  live?: boolean
  seed?: string
  kind?: 'personal' | 'business'
  dot?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const token = seed || `${palette}-${label}`
  const tone = MATTE[palette] ?? MATTE.ink
  const rand = mulberry(hashSeed(`${token}:${palette}:${kind}`))
  const gid = `av${uid}`
  const sleeping = status === 'sleeping'
  const breathing = !sleeping && (live || status === 'active')
  const business = kind === 'business'
  const form = business ? businessForm(rand) : personalForm(rand)
  const grain = size >= 48
  return (
    <span
      className={cx('avatar', sleeping && 'is-asleep', breathing && 'is-awake', business && 'is-business')}
      style={
        {
          width: size,
          height: size,
          '--hi': tone.hi,
          '--mid': tone.mid,
          '--lo': tone.lo,
          '--hi-d': tone.hiD,
          '--mid-d': tone.midD,
          '--lo-d': tone.loD,
          '--accent': tone.accent,
        } as CSSProperties
      }
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id={gid} cx="30%" cy="26%" r="76%">
            <stop offset="0%" style={{ stopColor: 'var(--a)' }} />
            <stop offset="46%" style={{ stopColor: 'var(--b)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--c)' }} />
          </radialGradient>
          <radialGradient id={`${gid}s`} cx="32%" cy="24%" r="58%">
            <stop offset="0%" style={{ stopColor: '#fff', stopOpacity: 0.55 }} />
            <stop offset="100%" style={{ stopColor: '#fff', stopOpacity: 0 }} />
          </radialGradient>
          <clipPath id={`${gid}c`}>
            <path d={form.clip} />
          </clipPath>
          {grain ? (
            <filter id={`${gid}n`} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={hashSeed(token) % 9} stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.28" />
              </feComponentTransfer>
            </filter>
          ) : null}
        </defs>
        <g className="form">
          <path d={form.back} fill="var(--b)" transform={form.backShift} />
          <path d={form.main} fill={`url(#${gid})`} />
          {form.accent ? <path d={form.accent} fill="var(--accent)" /> : null}
          <g clipPath={`url(#${gid}c)`}>
            {grain ? <rect width="64" height="64" filter={`url(#${gid}n)`} style={{ mixBlendMode: 'overlay' }} opacity={0.55} /> : null}
            <ellipse cx={form.shine.cx} cy={form.shine.cy} rx={form.shine.rx} ry={form.shine.ry} fill={`url(#${gid}s)`} />
          </g>
        </g>
        {sleeping ? (
          <text x="44" y="20" textAnchor="middle" fontSize="8" fontFamily="Heebo, sans-serif" fontWeight="600" fill="currentColor" opacity="0.5">
            zz
          </text>
        ) : dot ? (
          <g>
            <circle cx="20" cy="46" r="3.4" fill="var(--solid)" />
            <circle cx="20" cy="46" r="2.15" fill="#7f978a" />
          </g>
        ) : null}
      </svg>
    </span>
  )
}

function personalForm(rand: () => number) {
  const dx = rand() * 8 - 3
  const dy = rand() * 6 - 2
  const back = smoothClosed(rand, 30, 34, 16 + rand() * 2, 6)
  const main = smoothClosed(rand, 32, 32, 23.2 + rand() * 1.2, 6 + Math.floor(rand() * 3))
  return {
    back,
    main,
    clip: main,
    accent: '',
    backShift: `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`,
    shine: { cx: 24 + rand() * 4, cy: 22 + rand() * 3, rx: 12 + rand() * 2, ry: 9 + rand() * 1.5 },
  }
}

function businessForm(rand: () => number) {
  const tilt = (rand() * 8 - 4).toFixed(1)
  const nudge = (rand() * 5 - 1).toFixed(1)
  const back = rounded(8, 10, 40, 42, 16)
  const main = rounded(14, 14, 36, 38, 16)
  return {
    back,
    main,
    clip: main,
    accent: '',
    backShift: `translate(${nudge} -3) rotate(${tilt} 32 32)`,
    shine: { cx: 26 + rand() * 3, cy: 22 + rand() * 2, rx: 12, ry: 8 },
  }
}

function rounded(x: number, y: number, w: number, h: number, r: number) {
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

export function Face({ palette, size = 72 }: { palette: PaletteId; size?: number }) {
  return <Avatar palette={palette} size={size} label="" />
}

export function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      className={cx('switch', on && 'on')}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  )
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(max, 1)) * 100)))
  return (
    <div
      className={cx('meter', pct >= 100 && 'hot', pct >= 75 && pct < 100 && 'warm')}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Toasts() {
  const { toasts, closeToast } = useStore()
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div className="toast" key={toast.id} role="status">
          <Icon name="check" size={16} />
          <span>{toast.text}</span>
          {toast.action ? (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick()
                closeToast(toast.id)
              }}
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function ConfirmDialog() {
  const { modal, answer } = useStore()
  if (!modal) return null
  return (
    <div className="modal-back" role="presentation" onMouseDown={() => answer(false)}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id="modal-title">{modal.title}</h2>
        <p>{modal.body}</p>
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={() => answer(false)}>
            ביטול
          </button>
          <button type="button" className={cx('btn', modal.danger ? 'danger' : 'primary')} onClick={() => answer(true)} autoFocus>
            {modal.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}

export function formatTokens(value: number) {
  return new Intl.NumberFormat('he-IL').format(value)
}

export const ringStyle = (pct: number): CSSProperties => {
  const turn = Math.max(0, Math.min(1, pct))
  return { ['--turn' as string]: String(turn) }
}
