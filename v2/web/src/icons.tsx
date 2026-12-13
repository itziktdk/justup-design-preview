import type { ReactNode } from 'react'

export type IconName =
  | 'chat'
  | 'plus'
  | 'arrowUp'
  | 'stop'
  | 'paperclip'
  | 'copy'
  | 'refresh'
  | 'moon'
  | 'sun'
  | 'monitor'
  | 'sliders'
  | 'link'
  | 'chart'
  | 'people'
  | 'shield'
  | 'book'
  | 'spark'
  | 'check'
  | 'close'
  | 'chevron'
  | 'search'
  | 'image'
  | 'upload'
  | 'trash'
  | 'logout'
  | 'more'
  | 'inbox'
  | 'clock'
  | 'building'
  | 'back'
  | 'mic'

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths(name)}
    </svg>
  )
}

function paths(name: IconName): ReactNode {
  switch (name) {
    case 'chat':
      return <path d="M6 16.5 4 20l3.8-1.2A8 8 0 1 0 6 16.5Z" />
    case 'plus':
      return <path d="M12 5v14M5 12h14" />
    case 'arrowUp':
      return <path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" />
    case 'stop':
      return <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" />
    case 'paperclip':
      return <path d="M8.5 12.5 14 7a3 3 0 0 1 4.2 4.2l-7.2 7.2a4.2 4.2 0 0 1-6-6L12.2 5.2" />
    case 'copy':
      return (
        <>
          <rect x="8" y="8" width="11" height="12" rx="2" />
          <path d="M6 15.5V6.5A1.5 1.5 0 0 1 7.5 5H15" />
        </>
      )
    case 'refresh':
      return <path d="M19 12a7 7 0 1 1-2-4.9M19 5v4h-4" />
    case 'moon':
      return <path d="M16 3.2A8 8 0 1 0 20.8 14 6.2 6.2 0 0 1 16 3.2Z" />
    case 'sun':
      return (
        <>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.4 5.4l1.3 1.3M17.3 17.3l1.3 1.3M18.6 5.4l-1.3 1.3M6.7 17.3l-1.3 1.3" />
        </>
      )
    case 'monitor':
      return (
        <>
          <rect x="3.5" y="5" width="17" height="11" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </>
      )
    case 'sliders':
      return <path d="M4 8h10M18 8h2M4 16h2M10 16h10M14 8a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 16a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
    case 'link':
      return <path d="M10 13a4 4 0 0 0 5.7.3l2-2a4 4 0 0 0-5.7-5.6L11 6.7M14 11a4 4 0 0 0-5.7-.3l-2 2a4 4 0 0 0 5.7 5.6L13 17.3" />
    case 'chart':
      return <path d="M4 19V5M4 19h16M8 16v-4M12 16V8M16 16v-6" />
    case 'people':
      return (
        <>
          <circle cx="9" cy="9" r="2.4" />
          <path d="M4.8 18.2a4.4 4.4 0 0 1 8.4 0" />
          <circle cx="16.2" cy="9.2" r="2" />
          <path d="M15.2 13.2a3.8 3.8 0 0 1 4 4.8" />
        </>
      )
    case 'shield':
      return <path d="M12 3.5 19 6.2v5.3c0 4.2-2.8 7.2-7 8.9-4.2-1.7-7-4.7-7-8.9V6.2L12 3.5Z" />
    case 'book':
      return <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5V5.5ZM5 19.2A2.5 2.5 0 0 1 7.5 17H19" />
    case 'spark':
      return <path d="M12 3.5 13.4 9 19 10.5 13.4 12 12 17.5 10.6 12 5 10.5 10.6 9 12 3.5Z" />
    case 'check':
      return <path d="m5 12.5 4.2 4.2L19 7.5" />
    case 'close':
      return <path d="m7 7 10 10M17 7 7 17" />
    case 'chevron':
      return <path d="m14 6-6 6 6 6" />
    case 'search':
      return (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="m16 16 4 4" />
        </>
      )
    case 'image':
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.3" />
          <path d="m7 16 3.2-3.2a1 1 0 0 1 1.4 0L16 17" />
        </>
      )
    case 'upload':
      return <path d="M12 16V6M8 9.5 12 6l4 3.5M5 19h14" />
    case 'trash':
      return <path d="M5 7h14M9 7V5h6v2M8 7l.7 12h6.6L16 7" />
    case 'logout':
      return <path d="M10 6H6.5A1.5 1.5 0 0 0 5 7.5v9A1.5 1.5 0 0 0 6.5 18H10M10 12h9M16 9l3 3-3 3" />
    case 'more':
      return (
        <>
          <circle cx="6" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="18" cy="12" r="1" fill="currentColor" stroke="none" />
        </>
      )
    case 'inbox':
      return <path d="M4 13.5 6.2 5.5h11.6L20 13.5M4 13.5h4.2a2 2 0 0 0 1.8 1.2h4a2 2 0 0 0 1.8-1.2H20M4 13.5V18a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18v-4.5" />
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.5l3 2" />
        </>
      )
    case 'building':
      return <path d="M5 20V6.5A1.5 1.5 0 0 1 6.5 5h7A1.5 1.5 0 0 1 15 6.5V20M15 10h2.5A1.5 1.5 0 0 1 19 11.5V20M3.5 20h17M8 8.5h2M8 12h2M8 15.5h2" />
    case 'back':
      return <path d="m9 6 6 6-6 6" />
    case 'mic':
      return (
        <>
          <rect x="9" y="3.5" width="6" height="10" rx="3" />
          <path d="M6.5 11a5.5 5.5 0 0 0 11 0M12 16.5V20" />
        </>
      )
    default:
      return null
  }
}
