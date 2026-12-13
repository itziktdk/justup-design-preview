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
}: {
  palette: PaletteId
  status?: Status
  size?: number
  label: string
}) {
  const colors = paletteOf(palette)
  const sleeping = status === 'sleeping'
  return (
    <span
      className={cx('avatar', sleeping && 'is-asleep')}
      style={{ width: size, height: size, background: `linear-gradient(145deg, ${colors.a}, ${colors.b})` }}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {sleeping ? (
          <path d="M13 18h6M21 18h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M12 17c1.2 2 2.6 3 4 3s2.8-1 4-3M22 17c1.2 2 2.6 3 4 3s2.8-1 4-3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        )}
        <path d="M16 25c1.6 1.4 6.4 1.4 8 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <i className={cx('presence', sleeping ? 'asleep' : 'awake')} />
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
