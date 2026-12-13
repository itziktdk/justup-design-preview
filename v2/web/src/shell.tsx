import { useEffect, useState } from 'react'
import { Business, BusinessNav } from './screens/business'
import { Billing } from './screens/billing'
import { Channels } from './screens/channels'
import { Chat } from './screens/chat'
import { CreateAssistant } from './screens/create'
import { More, Settings } from './screens/settings'
import { Wordmark } from './brand'
import { Icon, type IconName } from './icons'
import { go, type Route } from './route'
import { useStore } from './store'
import { Avatar, cx } from './ui'

function useDesktop() {
  const query = '(min-width: 960px)'
  const [desktop, setDesktop] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const onChange = () => setDesktop(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return desktop
}

export function Shell({ route }: { route: Route }) {
  const { state, dispatch } = useStore()
  const desktop = useDesktop()
  const business = route.name === 'business'
  const active = state.assistants.find((item) => item.id === state.activeId)
  const dark =
    state.theme === 'dark' ||
    (state.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)

  return (
    <div className="shell">
      <aside className="sidebar">
<div className="side-top">
        <div className="brand-row">
          <button type="button" className="brand-btn" onClick={() => go('/chat')} aria-label="JustUp, אל השיחה">
            <Wordmark height={26} />
          </button>
          <button type="button" className="icon-btn" aria-label="חיפוש" onClick={() => window.dispatchEvent(new Event('justup-palette'))}>
            <Icon name="search" size={18} />
          </button>
        </div>
          <div className="segment mode" role="tablist" aria-label="אזור">
            <button type="button" role="tab" aria-selected={!business} onClick={() => go('/chat')}>
              אישי
            </button>
            <button type="button" role="tab" aria-selected={business} onClick={() => go('/business/inbox')}>
              עסק
            </button>
          </div>
        </div>
        <div className="side-scroll">
          {business ? (
            <>
              <p className="side-kicker">סטודיו אור</p>
              <BusinessNav section={route.section} />
              <button type="button" className="side-create" onClick={() => go('/new?kind=business')}>
                <Icon name="plus" size={16} />
                סוכן נוסף
              </button>
            </>
          ) : (
            <>
              <p className="side-kicker">העוזרים</p>
              <ul className="assistant-list">
                {state.assistants.map((assistant) => (
                  <li key={assistant.id}>
                    <button
                      type="button"
                      className={cx('assistant-row', active?.id === assistant.id && route.name === 'chat' && 'current')}
                      onClick={() => {
                        dispatch({ type: 'active', id: assistant.id })
                        go('/chat')
                      }}
                    >
                      <Avatar palette={assistant.palette} status={assistant.status} label="" size={40} />
                      <span>
                        <strong>
                          {assistant.name}
                          {assistant.kind === 'business' ? <em>עסק</em> : null}
                        </strong>
                        <small>{assistant.status === 'sleeping' ? 'ישן' : assistant.subtitle}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="side-create" onClick={() => go('/new')}>
                <Icon name="plus" size={16} />
                עוזר חדש
              </button>
            </>
          )}
        </div>
        <nav className="side-links" aria-label="ניהול">
          <SideLink href="/channels" icon="link" label="ערוצים" current={route.name === 'channels'} />
          <SideLink href="/billing" icon="chart" label="שימוש וחיוב" current={route.name === 'billing'} />
          <SideLink href="/settings" icon="sliders" label="הגדרות" current={route.name === 'settings'} />
        </nav>
        <footer className="side-foot">
          <span className="user-initial" aria-hidden="true">
            {state.user?.firstName.slice(0, 1)}
          </span>
          <span>
            <strong>{state.user?.firstName}</strong>
            <small dir="ltr">{state.user?.email}</small>
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label={dark ? 'מצב בהיר' : 'מצב כהה'}
            onClick={() => dispatch({ type: 'theme', theme: dark ? 'light' : 'dark' })}
          >
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
        </footer>
      </aside>
      <div className="main view-in" key={`${route.name}-${route.section}`}>
        {route.name === 'new' ? <CreateAssistant route={route} /> : null}
        {route.name === 'channels' ? <Channels /> : null}
        {route.name === 'business' ? <Business section={route.section} /> : null}
        {route.name === 'billing' ? <Billing /> : null}
        {route.name === 'settings' ? <Settings /> : null}
        {route.name === 'more' ? <More /> : null}
        {route.name === 'assistants' && !desktop ? <Directory /> : null}
        {(route.name === 'chat' || (route.name === 'assistants' && desktop)) && <Chat key={state.activeId ?? 'none'} />}
      </div>
      <nav className="tabbar" aria-label="ניווט תחתון">
        <Tab href="/chat" icon="chat" label="שיחה" current={route.name === 'chat'} />
        <Tab href="/assistants" icon="people" label="עוזרים" current={route.name === 'assistants'} />
        <Tab href="/channels" icon="link" label="ערוצים" current={route.name === 'channels'} />
        <Tab href="/business/inbox" icon="building" label="עסק" current={route.name === 'business'} />
        <Tab href="/more" icon="sliders" label="עוד" current={route.name === 'more' || route.name === 'settings' || route.name === 'billing'} />
      </nav>
    </div>
  )
}

function SideLink({ href, icon, label, current }: { href: string; icon: IconName; label: string; current: boolean }) {
  return (
    <button type="button" aria-current={current ? 'page' : undefined} onClick={() => go(href)}>
      <Icon name={icon} size={18} />
      {label}
    </button>
  )
}

function Tab({ href, icon, label, current }: { href: string; icon: IconName; label: string; current: boolean }) {
  return (
    <button type="button" aria-current={current ? 'page' : undefined} onClick={() => go(href)}>
      <Icon name={icon} size={20} />
      {label}
    </button>
  )
}

function Directory() {
  const { state, dispatch } = useStore()
  const telegram = state.telegram.status === 'connected'
  return (
    <section className="page directory" id="main">
      <header className="page-head">
        <h1>העוזרים</h1>
      </header>
      <div className="carousel" aria-label="מבט מהיר">
        {state.assistants.map((assistant) => (
          <button
            key={assistant.id}
            type="button"
            className={assistant.status === 'sleeping' ? 'hero-card dim' : 'hero-card'}
            onClick={() => {
              dispatch({ type: 'active', id: assistant.id })
              go('/chat')
            }}
          >
            <Avatar palette={assistant.palette} status={assistant.status} label="" size={64} />
            <strong>{assistant.name}</strong>
            <small>{assistant.status === 'sleeping' ? 'ישן' : assistant.subtitle}</small>
          </button>
        ))}
        <button type="button" className="hero-card add" onClick={() => go('/new')}>
          <span className="add-mark">
            <Icon name="plus" size={22} />
          </span>
          <strong>עוזר חדש</strong>
          <small>שם, דמות, תצוגה חיה</small>
        </button>
      </div>
      <ul className="rich-list">
        {state.assistants.map((assistant) => {
          const last = [...state.messages].reverse().find((message) => message.assistantId === assistant.id)
          const raw = last ? last.text.replace(/\s+/g, ' ').trim() : ''
          const cut = raw.length > 64 ? raw.slice(0, raw.lastIndexOf(' ', 64) > 20 ? raw.lastIndexOf(' ', 64) : 64) : raw
          const preview = raw ? (raw.length > 64 ? `${cut}…` : raw) : 'עוד אין כאן שיחה'
          return (
            <li key={assistant.id}>
              <button
                type="button"
                className={assistant.status === 'sleeping' ? 'rich-card dim' : 'rich-card'}
                onClick={() => {
                  dispatch({ type: 'active', id: assistant.id })
                  go('/chat')
                }}
              >
                <span className={`aura face-${assistant.palette}`} aria-hidden="true" />
                <Avatar palette={assistant.palette} status={assistant.status} label="" size={52} />
                <span className="rich-copy">
                  <strong>
                    {assistant.name}
                    {assistant.kind === 'business' ? <em>עסק</em> : null}
                  </strong>
                  <small>{preview}</small>
                  <Spark seed={assistant.id} />
                  <span className="badges">
                    <bdi>JustUp</bdi>
                    {telegram && assistant.kind === 'personal' ? <bdi>Telegram</bdi> : null}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="rich-add" onClick={() => go('/new')}>
        <span className="add-mark">
          <Icon name="plus" size={20} />
        </span>
        <span>
          <strong>עוזר חדש</strong>
          <small>בוחרים שם, דמות וצבע, ורואים שיחה לדוגמה לפני שמתחילים.</small>
        </span>
      </button>
    </section>
  )
}

function Spark({ seed }: { seed: string }) {
  const points = [5, 8, 6, 11, 9, 13, 10]
    .map((value, index) => {
      const bump = seed.charCodeAt(index % seed.length) % 4
      return `${index * 12},${18 - ((value + bump) % 14)}`
    })
    .join(' ')
  return (
    <svg className="sparkline" viewBox="0 0 72 20" aria-hidden="true">
      <polyline points={points} />
    </svg>
  )
}
