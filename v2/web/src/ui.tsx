import type { CSSProperties } from 'react'
import { Icon } from './icons'
import { useStore } from './store'
import type { PaletteId, Status } from './types'

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

const FLAT: Record<PaletteId, string> = {
  ink: '#00C96F',
  blue: '#2F80FF',
  amber: '#FF8A1F',
  rose: '#FF5C8A',
  violet: '#7A5CFF',
  teal: '#14C4B4',
}

const YELLOW = '#FFC21A'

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

const PERSONAL = ['star4', 'flower5', 'blob', 'pebble', 'trefoil', 'wobble'] as const
const BUSINESS = ['tile', 'gem', 'hex'] as const

function mute(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16)
  const mix = (channel: number) => Math.round(channel * 0.34 + (0.3 * ((value >> 16) & 255) + 0.59 * ((value >> 8) & 255) + 0.11 * (value & 255)) * 0.66)
  const red = mix((value >> 16) & 255)
  const green = mix((value >> 8) & 255)
  const blue = mix(value & 255)
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

function smoothLoop(points: number[][]) {
  const count = points.length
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
    path += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return `${path}Z`
}

function polar(samples: number, radiusAt: (angle: number, index: number) => number, rotation: number) {
  const points = Array.from({ length: samples }, (_, index) => {
    const angle = (index / samples) * Math.PI * 2
    const radius = Math.max(17.5, Math.min(30, radiusAt(angle, index)))
    const theta = angle + rotation
    return [32 + Math.cos(theta) * radius, 32 + Math.sin(theta) * radius]
  })
  return smoothLoop(points)
}

function lobes(rand: () => number, count: number, valley: number, peak: number, pinch: number) {
  const depths = Array.from({ length: count }, () => 0.84 + rand() * 0.16)
  const samples = count * 12
  const noise = Array.from({ length: samples }, () => (rand() - 0.5) * 0.45)
  const rotation = (rand() - 0.35) * 0.7
  return polar(
    samples,
    (angle, index) => {
      const turn = ((angle / (Math.PI * 2)) * count) % count
      const slot = Math.floor(turn) % count
      const along = turn - Math.floor(turn)
      const bell = Math.sin(Math.PI * along) ** pinch
      return valley + (peak - valley) * depths[slot] * bell + noise[index]
    },
    rotation,
  )
}

function squircle(rand: () => number, power: number, rotation: number, radius: number) {
  const samples = 56
  const noise = Array.from({ length: samples }, () => (rand() - 0.5) * 0.35)
  return polar(
    samples,
    (angle, index) => {
      const cosine = Math.abs(Math.cos(angle))
      const sine = Math.abs(Math.sin(angle))
      return (cosine ** power + sine ** power) ** (-1 / power) * radius + noise[index]
    },
    rotation,
  )
}

function silhouette(rand: () => number, kind: 'personal' | 'business', token: string) {
  if (token === 'justup-welcome' || token === 'noam-new') return lobes(rand, 4, 19.5, 28, 0.62)
  if (kind === 'business') {
    const shape = BUSINESS[hashSeed(`${token}:cut`) % BUSINESS.length]
    if (shape === 'gem') return squircle(rand, 2.35, 0.72 + (rand() - 0.5) * 0.12, 23)
    if (shape === 'hex') return squircle(rand, 6, Math.PI / 6 + (rand() - 0.5) * 0.08, 23)
    return squircle(rand, 4.6, 0.18 + rand() * 0.2, 22.5)
  }
  const shape = PERSONAL[hashSeed(`${token}:cut`) % PERSONAL.length]
  if (shape === 'star4') return lobes(rand, 4, 19.5, 28, 0.62)
  if (shape === 'flower5') return lobes(rand, 5, 19, 28, 0.7)
  if (shape === 'trefoil') return lobes(rand, 3, 18.5, 28.5, 0.58)
  if (shape === 'pebble') return squircle(rand, 3.4, (rand() - 0.5) * 0.35, 23)
  if (shape === 'wobble') {
    const bumps = Array.from({ length: 5 }, () => (rand() - 0.5) * 2.6)
    return polar(42, (angle) => 24.5 + bumps.reduce((sum, bump, index) => sum + bump * Math.sin((index + 1) * angle + index), 0), rand() * 0.5)
  }
  const bumps = Array.from({ length: 4 }, () => (rand() - 0.5) * 3.4)
  return polar(40, (angle) => 24 + bumps.reduce((sum, bump, index) => sum + bump * Math.cos((index + 2) * angle), 0), rand())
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
  const token = seed || `${palette}-${label}`
  const rand = mulberry(hashSeed(`${token}:${kind}`))
  const base = token === 'justup-welcome' || token === 'noam-new' ? FLAT.ink : hashSeed(`${token}:sun`) % 7 === 0 ? YELLOW : (FLAT[palette] ?? FLAT.ink)
  const sleeping = status === 'sleeping'
  const awake = !sleeping && (live || status === 'active')
  const fill = sleeping ? mute(base) : base
  return (
    <span
      className={cx('avatar', sleeping && 'is-asleep', awake && 'is-awake')}
      style={{ width: size, height: size }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d={silhouette(rand, kind, token)} fill={fill} />
        {sleeping ? (
          <g>
            <rect x="19" y="27.4" width="9" height="2.1" rx="1.05" fill="#fff" />
            <rect x="36" y="27.4" width="9" height="2.1" rx="1.05" fill="#fff" />
          </g>
        ) : (
          <g className="eyes">
            <rect x="18" y="23.6" width="11" height="5.2" rx="2.6" fill="#fff" />
            <rect x="35" y="23.6" width="11" height="5.2" rx="2.6" fill="#fff" />
          </g>
        )}
      </svg>
      {dot ? <i className={sleeping ? 'presence asleep' : 'presence'} /> : null}
    </span>
  )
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
