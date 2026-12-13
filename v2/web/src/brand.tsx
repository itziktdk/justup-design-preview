import wordmark from '../../../assets/logo-wordmark.png'
import mascot from './mascot-clean.png'

export function Wordmark({ height = 28 }: { height?: number }) {
  return (
    <span className="wordmark-lockup" style={{ ['--mark' as string]: `${height}px` }}>
      <img className="wordmark" src={wordmark} width={912} height={224} alt="JustUp.ai" style={{ height }} />
      <span className="wordmark-type" dir="ltr" aria-hidden="true">
        Just<span className="up">Up</span>
        <span className="ai">.ai</span>
      </span>
    </span>
  )
}

export function Mascot({ className = 'mascot' }: { className?: string }) {
  return <img className={className} src={mascot} width={410} height={421} alt="" />
}
