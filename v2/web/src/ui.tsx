import type { CSSProperties } from 'react'
import { paletteOf } from './data'
import { Icon } from './icons'
import { useStore } from './store'
import type { PaletteId, Status } from './types'

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function Avatar({
  palette,
  status = 'active',
  size = 40,
  label,
  live = false,
}: {
  palette: PaletteId
  status?: Status
  size?: number
  label: string
  live?: boolean
}) {
  const colors = paletteOf(palette)
  const sleeping = status === 'sleeping'
  return (
    <span
      className={cx('avatar', `face-${palette}`, sleeping && 'is-asleep', live && 'live')}
      style={{ width: size, height: size, background: `linear-gradient(145deg, ${colors.a}, ${colors.b})`, ['--glow' as string]: colors.a }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <FaceMark palette={palette} sleeping={sleeping} />
      </svg>
      {sleeping ? <span className="zzz">z</span> : <i className="presence awake" />}
    </span>
  )
}

function FaceMark({ palette, sleeping }: { palette: PaletteId; sleeping: boolean }) {
  if (sleeping) {
    return (
      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 18h6M22 18h6" />
        <path d="M16 25c1.4 1 6.6 1 8 0" opacity="0.85" />
      </g>
    )
  }
  if (palette === 'violet') {
    return (
      <g fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round">
        <path d="M13 16.2 15.4 18.2 13 20.2M27 16.2 24.6 18.2 27 20.2" />
        <path d="M16 26c1.6 1.5 6.4 1.5 8 0" />
        <path d="m20 8 1.1 2.4" />
      </g>
    )
  }
  if (palette === 'teal') {
    return (
      <g stroke="#fff" strokeWidth="1.7" strokeLinecap="round" fill="none">
        <circle cx="15" cy="17" r="1.35" fill="#fff" stroke="none" />
        <circle cx="25" cy="17" r="1.35" fill="#fff" stroke="none" />
        <path d="M15.5 25.5h9" />
      </g>
    )
  }
  if (palette === 'amber') {
    return (
      <g>
        <circle cx="11.5" cy="21" r="2.1" fill="#fff" opacity="0.4" />
        <circle cx="28.5" cy="21" r="2.1" fill="#fff" opacity="0.4" />
        <path d="M13 16c1.1 2.1 2.4 3 3.6 3s2.5-1 3.6-3M23 16c1.1 2.1 2.4 3 3.6 3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15 26.2c2 1.7 8 1.7 10 0" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    )
  }
  if (palette === 'rose') {
    return (
      <g fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="15" cy="17.2" r="2.5" />
        <circle cx="25" cy="17.2" r="2.5" />
        <path d="M17.5 17.2h5" />
        <path d="M16 26c1.5 1.2 6.5 1.2 8 0" />
      </g>
    )
  }
  if (palette === 'ink') {
    return (
      <g fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round">
        <path d="M11 16.5h8M21 16.5h8" />
        <path d="M14 25.5h12" />
        <path d="M20 8.5v3.2" />
      </g>
    )
  }
  return (
    <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 17c1.2 2 2.6 3 4 3s2.8-1 4-3M22 17c1.2 2 2.6 3 4 3s2.8-1 4-3" />
      <path d="M16 25c1.6 1.4 6.4 1.4 8 0" />
    </g>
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
