import { useEffect, useRef, useState, type ReactNode } from 'react'

export function useDirLang(lang: 'en' | 'ar') {
  useEffect(() => {
    const el = document.documentElement
    el.lang = lang
    el.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            io.disconnect()
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? 'is-in' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

export function LangToggle({
  lang,
  label,
  onToggle,
}: {
  lang: 'en' | 'ar'
  label: string
  onToggle: () => void
}) {
  return (
    <button type="button" className="lang-toggle" onClick={onToggle} aria-label={label} title={label}>
      <span className={lang === 'en' ? 'is-on' : ''}>EN</span>
      <span className="lang-sep" aria-hidden="true">
        /
      </span>
      <span className={lang === 'ar' ? 'is-on' : ''}>ع</span>
    </button>
  )
}

export function CookieBanner({
  slug,
  text,
  accept,
  decline,
  privacyLabel,
  onPrivacy,
}: {
  slug: string
  text: string
  accept: string
  decline: string
  privacyLabel: string
  onPrivacy: () => void
}) {
  const key = `${slug}-cookies`
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      setOpen(!localStorage.getItem(key))
    } catch {
      setOpen(true)
    }
  }, [key])

  const close = (value: string) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      // storage blocked: still dismiss for this visit
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="cookie" role="region" aria-label={accept}>
      <p className="cookie-text">{text}</p>
      <div className="cookie-actions">
        <button type="button" className="link-btn" onClick={onPrivacy}>
          {privacyLabel}
        </button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => close('declined')}>
          {decline}
        </button>
        <button type="button" className="btn btn-sm" onClick={() => close('accepted')}>
          {accept}
        </button>
      </div>
    </div>
  )
}

export function LegalDialog({
  open,
  title,
  body,
  closeLabel,
  onClose,
}: {
  open: boolean
  title: string
  body: string
  closeLabel: string
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 className="dialog-title">{title}</h2>
          <button type="button" className="dialog-close" onClick={onClose} aria-label={closeLabel}>
            ×
          </button>
        </div>
        <div className="dialog-body">
          {body.split('\n\n').map((para, index) => (
            <p key={index}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SiteForm({
  labels,
  layout = 'inline',
}: {
  labels: {
    name: string
    email: string
    message: string
    namePlaceholder: string
    emailPlaceholder: string
    messagePlaceholder: string
    submit: string
    success: string
    error: string
  }
  layout?: 'inline' | 'stacked'
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError(labels.error)
      return
    }
    if (!emailOk) {
      setError(labels.error)
      return
    }
    setError('')
    setDone(true)
  }

  if (done) {
    return (
      <div className="form-done" role="status">
        <span className="form-tick" aria-hidden="true">
          ✓
        </span>
        <p>{labels.success}</p>
      </div>
    )
  }

  return (
    <form className={`site-form site-form-${layout}`} onSubmit={submit} noValidate>
      <label className="field">
        <span className="field-label">{labels.name}</span>
        <input
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={labels.namePlaceholder}
          autoComplete="name"
        />
      </label>
      <label className="field">
        <span className="field-label">{labels.email}</span>
        <input
          className="input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={labels.emailPlaceholder}
          autoComplete="email"
          type="email"
        />
      </label>
      <label className="field field-wide">
        <span className="field-label">{labels.message}</span>
        <textarea
          className="input input-area"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={labels.messagePlaceholder}
          rows={3}
        />
      </label>
      <div className="form-foot">
        <button type="submit" className="btn">
          {labels.submit}
        </button>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  )
}
