export function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.8 8.3A8 8 0 1 1 4 12" />
      <path d="M4.8 4.7v3.6h3.6" />
    </svg>
  )
}

export function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6.1 8.2A7.5 7.5 0 0 1 19.7 12M4.3 12a7.5 7.5 0 0 0 13.6 3.8" />
    </svg>
  )
}

export function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M5 13.5v4.2A2.3 2.3 0 0 0 7.3 20h9.4a2.3 2.3 0 0 0 2.3-2.3v-4.2" />
    </svg>
  )
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.2 4.2L19 7" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

export function AppBrandMark({ className = '' }) {
  return (
    <svg className={`app-brand-mark ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <path className="app-brand-mark__back" d="M9 12a6 6 0 0 1 6-6h25a6 6 0 0 1 6 6v7H27a6 6 0 0 0-6 6v33h-6a6 6 0 0 1-6-6V12Z" />
      <path className="app-brand-mark__front" fillRule="evenodd" d="M25 15h12a22 22 0 0 1 0 44H25a6 6 0 0 1-6-6V21a6 6 0 0 1 6-6Zm7 12v20h5a10 10 0 0 0 0-20h-5Z" />
    </svg>
  )
}
