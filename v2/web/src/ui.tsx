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
  const eyes = sleeping ? (
    <path d="M13.5 18.2h4.2M22.3 18.2h4.2" />
  ) : (
    <path d="M13 17.2c.9 1.5 2 2.2 3.1 2.2s2.2-.7 3.1-2.2M21 17.2c.9 1.5 2 2.2 3.1 2.2s2.2-.7 3.1-2.2" />
  )
  const mouth = <path d="M16 25.2c1.3 1.2 6.7 1.2 8 0" opacity={sleeping ? 0.7 : 1} />
  const mark =
    palette === 'violet' ? (
      <path d="m20 7.2 1.1 2.2 2.2 1.1-2.2 1.1L20 14l-1.1-2.4-2.2-1.1 2.2-1.1z" fill="#fff" stroke="none" />
    ) : palette === 'teal' ? (
      <path d="M15.2 25.6h9.6" />
    ) : palette === 'amber' ? (
      <g fill="#fff" stroke="none" opacity="0.45">
        <circle cx="11.2" cy="21" r="1.7" />
        <circle cx="28.8" cy="21" r="1.7" />
      </g>
    ) : palette === 'rose' ? (
      <g>
        <circle cx="15.2" cy="17.4" r="2.5" />
        <circle cx="24.8" cy="17.4" r="2.5" />
        <path d="M17.6 17.4h4.8" />
      </g>
    ) : palette === 'ink' ? (
      <path d="M12 15.2h16" />
    ) : (
      <path d="M20 8.2v2.6" />
    )
  return (
    <g fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="21" r="11" fill="rgba(255,255,255,.14)" stroke="none" />
      {eyes}
      {mouth}
      {mark}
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
