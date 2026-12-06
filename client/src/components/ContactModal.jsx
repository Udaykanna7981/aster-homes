import { useEffect, useState } from 'react'
import { AlertCircle, Check, CheckCircle2, Copy, Phone, UserCheck, X } from 'lucide-react'
import { createInquiry } from '../services/api.js'
import { isValidPhoneNumber } from '../utils/formatters.js'

export default function ContactModal({ property, isOpen, onClose }) {
  const [copied, setCopied] = useState(false)
  const [visitorName, setVisitorName] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [savedInquiry, setSavedInquiry] = useState(null)

  useEffect(() => {
    setVisitorName('')
    setVisitorPhone('')
    setMessage('')
    setSubmitting(false)
    setError('')
    setSavedInquiry(null)
    setCopied(false)
  }, [property?.id, isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !property) return null

  const contactName = property.contact_name || 'Aster Homes Sample Desk'
  const contactPhone = property.contact_phone || '+91 98000 00000'
  const cleanDigits = contactPhone.replace(/[^+\d]/g, '')
  const telHref = cleanDigits ? `tel:${cleanDigits}` : null

  function handleCopyPhone() {
    navigator.clipboard?.writeText(contactPhone).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const trimmedName = visitorName.trim()
    const trimmedPhone = visitorPhone.trim()
    const trimmedMessage = message.trim()

    if (trimmedName.length < 2) {
      setError('Please enter your name (at least 2 characters).')
      return
    }
    if (!isValidPhoneNumber(trimmedPhone)) {
      setError('Please enter a valid phone number (7 to 15 digits, optional + prefix).')
      return
    }
    if (trimmedMessage.length > 1000) {
      setError('Message must be 1,000 characters or fewer.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await createInquiry({
        property_id: property.id,
        visitor_name: trimmedName,
        visitor_phone: trimmedPhone,
        message: trimmedMessage,
      })
      setSavedInquiry(res?.data || { visitor_name: trimmedName })
    } catch (err) {
      const detailText = Array.isArray(err.details) && err.details.length ? ` (${err.details.join(' ')})` : ''
      setError(`${err.message || 'Unable to send inquiry.'}${detailText}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contact dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-ivory hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal-dark">
            <UserCheck className="h-3.5 w-3.5 text-teal" />
            Direct Contact Details
          </span>
          <h2 id="contact-modal-title" className="mt-3 text-xl font-bold text-navy">
            Contact Property Representative
          </h2>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{property.title}</p>
        </div>

        <div className="mt-5 rounded-xl border border-border bg-ivory p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Representative</p>
          <p className="mt-1 text-base font-semibold text-ink">{contactName}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-base font-bold text-navy">
              <Phone className="h-4 w-4 text-teal" />
              {contactPhone}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-teal hover:text-teal-dark"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-teal" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-dark"
                >
                  Call
                </a>
              )}
            </div>
          </div>
          {property.is_sample && (
            <p className="mt-2.5 text-[11px] font-medium text-gold-text">
              Sample Listing Contact: Provided for demonstration purposes only.
            </p>
          )}
        </div>

        {savedInquiry ? (
          <div className="mt-5 rounded-xl border border-teal/30 bg-teal/10 p-4 text-sm text-navy">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-teal" />
              Inquiry saved successfully
            </p>
            <p className="mt-1 text-xs text-ink">
              Thank you, {savedInquiry.visitor_name}. Your inquiry (#{savedInquiry.id}) has been recorded for {contactName}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Or leave your details
            </p>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
            />
            <input
              type="tel"
              required
              minLength={7}
              maxLength={25}
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              placeholder="Your phone number (e.g. +91 98000 00199)"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
            />
            <textarea
              rows={2}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I am interested in scheduling a visit..."
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover disabled:opacity-60"
            >
              {submitting ? 'Sending Interest...' : 'Send Interest'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
