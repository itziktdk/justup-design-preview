import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { boot } from '../boot'
import { Mascot, Wordmark } from '../brand'
import { go, type Route } from '../route'
import { useStore } from '../store'
import { Icon } from '../icons'

const STAGES = ['מקום פרטי נפתח', 'OpenClaw עולה', 'העוזר מקבל קול', 'אפשר לדבר']

export function Onboarding({ route }: { route: Route }) {
  if (route.name === 'signup') return <Signup />
  if (route.name === 'provision') return <Provision />
  return <Welcome />
}

function Welcome() {
  const { state, dispatch } = useStore()
  const ready = state.stage === 'ready' && state.user
  const hero = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    if (document.documentElement.dataset.motion === 'reduce') return
    const box = hero.current?.getBoundingClientRect()
    if (!box) return
    setTilt({
      x: (event.clientX - box.left) / box.width - 0.5,
      y: (event.clientY - box.top) / box.height - 0.5,
    })
  }

  return (
    <section className="stage welcome" id="main">
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="welcome-grid">
        <div className="welcome-copy">
          <Wordmark height={34} />
          <p className="eyebrow">אישי ועסק, באותו מקום</p>
          {ready ? (
            <h1 className="display">
              שלום, {state.user?.firstName}.
              <span>העוזר מחכה בשיחה.</span>
            </h1>
          ) : (
            <h1 className="display">
              העוזר כבר כאן.
              <span>נשאר רק לדבר.</span>
            </h1>
          )}
          <p className="lead">
            <bdi>JustUp</bdi> מפעילה עוזר אישי על <bdi>OpenClaw</bdi> וגם סוכן שמדבר עם הלקוחות של העסק. בלי שרת, בלי התקנה, ובלי ללמוד מערכת חדשה.
          </p>
          <div className="stage-actions">
            {ready ? (
              <button type="button" className="btn primary" onClick={() => go('/chat')}>
                חזרה לשיחה
                <Icon name="arrowUp" size={18} />
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={() => go('/signup')}>
                מתחילים לדבר
                <Icon name="arrowUp" size={18} />
              </button>
            )}
            <button
              type="button"
              className="btn text"
              onClick={() => {
                dispatch({ type: 'enter-demo' })
                go('/chat')
              }}
            >
              כניסה לחשבון לדוגמה
            </button>
          </div>
          <p className="micro">הדגמה בלבד. לא נשלח דבר, ואין חיוב.</p>
        </div>
        <div className="welcome-hero" ref={hero} onPointerMove={onPointer} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
          <div className="orb" style={{ transform: `translate(${tilt.x * 18}px, ${tilt.y * 14}px)` }} aria-hidden="true" />
          <div className="hero-mascot" style={{ transform: `rotateX(${tilt.y * -8}deg) rotateY(${tilt.x * 10}deg)` }}>
            <Mascot className="mascot float" />
          </div>
          <LiveChat />
        </div>
      </div>
    </section>
  )
}

function LiveChat() {
  const script = [
    { role: 'user' as const, text: 'יש לי יום עמוס. מאיפה מתחילים?' },
    { role: 'assistant' as const, text: 'מדבר אחד. מה הכי חשוב שיקרה היום?' },
  ]
  const [step, setStep] = useState(0)
  const [shown, setShown] = useState('')
  const line = script[step % script.length]

  useEffect(() => {
    if (document.documentElement.dataset.motion === 'reduce') {
      setShown(line.text)
      const timer = window.setTimeout(() => {
        setStep((value) => value + 1)
        setShown('')
      }, 2200)
      return () => window.clearTimeout(timer)
    }
    let index = 0
    setShown('')
    const timer = window.setInterval(() => {
      index += 1
      setShown(line.text.slice(0, index))
      if (index >= line.text.length) {
        window.clearInterval(timer)
        window.setTimeout(() => setStep((value) => value + 1), 1400)
      }
    }, 42)
    return () => window.clearInterval(timer)
  }, [step, line.text])

  return (
    <div className="live-chat" aria-hidden="true">
      <p className={line.role}>{shown}</p>
    </div>
  )
}

function Signup() {
  const { dispatch } = useStore()
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const name = firstName.trim()
    const mail = email.trim()
    if (name.length < 2) {
      setError('צריך שם קצר, כדי שנדע איך לפנות.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setError('האימייל נראה חסר. למשל name@email.com')
      return
    }
    dispatch({ type: 'signup', firstName: name, email: mail })
    go('/provision')
  }

  return (
    <section className="stage" id="main">
      <form className="sheet" onSubmit={submit}>
        <button type="button" className="btn text back" onClick={() => go('/welcome')}>
          חזרה
        </button>
        <p className="eyebrow">פחות מדקה</p>
        <h1>רגע לפני<br />שהסביבה עולה</h1>
        <p className="lead left">שם ואימייל מספיקים. את השאר JustUp עושה.</p>
        <label className="field">
          <span>איך לפנות אליך</span>
          <input value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" maxLength={24} placeholder="השם הפרטי" />
        </label>
        <label className="field">
          <span>אימייל</span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" inputMode="email" dir="ltr" placeholder="name@email.com" />
        </label>
        {error ? <p className="field-error">{error}</p> : null}
        <button type="submit" className="btn primary wide">
          תקימו לי עוזר
        </button>
        <p className="micro">נשאר במכשיר הזה. אין חשבון אמיתי מאחורי ההדגמה.</p>
      </form>
    </section>
  )
}

function Provision() {
  const { state, dispatch } = useStore()
  const [step, setStep] = useState(boot.hold ? 2 : 0)
  const done = step >= STAGES.length - 1

  useEffect(() => {
    if (!state.user) go('/signup')
  }, [state.user])

  useEffect(() => {
    if (boot.hold || done) return
    const timer = window.setTimeout(() => setStep((value) => Math.min(STAGES.length - 1, value + 1)), step === 0 ? 900 : 1100)
    return () => window.clearTimeout(timer)
  }, [step, done])

  function finish() {
    dispatch({ type: 'provisioned' })
    go('/chat')
  }

  return (
    <section className="stage" id="main">
      <div className="stage-inner">
        <div className="orbit" aria-hidden="true">
          <span className="ring r1"><i /></span>
          <span className="ring r2"><i /></span>
          <span className="ring r3"><i /></span>
          <Mascot className="mascot float small" />
        </div>
        <p className="eyebrow">סביבה מנוהלת של <bdi>OpenClaw</bdi></p>
        <h1 className="display tight">מכינים מקום שקט.</h1>
        <p className="lead"><bdi>JustUp</bdi> מקימה את הסביבה. אין צורך בחשבון ענן, ואין כאן מסך של שרת.</p>
        <ol className="provision" aria-label="הקמת הסביבה">
          {STAGES.map((label, index) => (
            <li key={label} className={index < step ? 'done' : index === step ? 'on' : ''}>
              <span className="mark">{index < step ? <Icon name="check" size={14} /> : index + 1}</span>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <div className="stage-actions">
          <button type="button" className={done ? 'btn primary' : 'btn ghost'} onClick={finish}>
            {done ? 'לשיחה הראשונה' : 'דלגו לשיחה'}
          </button>
        </div>
      </div>
    </section>
  )
}
