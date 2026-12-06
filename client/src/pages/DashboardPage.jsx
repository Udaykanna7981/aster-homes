import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquare,
  Pencil,
  Phone,
  PlusCircle,
  RefreshCw,
  Trash2,
  User,
  X,
} from 'lucide-react'
import {
  deleteProperty,
  fetchMyInquiries,
  fetchMyProperties,
  updateProperty,
} from '../services/api.js'
import {
  BENGALURU_LOCALITIES,
  FURNISHING_OPTIONS,
  HERO_PROPERTY_TYPES,
  LISTING_TYPES,
  formatListingType,
  formatPrice,
  formatPropertyType,
  isValidPhoneNumber,
} from '../utils/formatters.js'

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'closed', label: 'Closed' },
]

const STATUS_BADGE_STYLES = {
  active: 'border-teal/30 bg-teal/10 text-teal-dark',
  paused: 'border-gold/40 bg-gold-soft text-gold-text',
  closed: 'border-border bg-ivory text-muted',
}

const INPUT_CLASS =
  'w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted'

const MAX_DESCRIPTION_LENGTH = 2000

function formatStatusLabel(status) {
  if (!status) return 'Active'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function formatDateTime(value) {
  if (!value) return 'Just now'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return 'Recently'
  return parsed.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function DashboardPage({ user, authLoading, onOpenAuth }) {
  const [listings, setListings] = useState([])
  const [listingsLoading, setListingsLoading] = useState(true)
  const [listingsError, setListingsError] = useState('')

  const [inquiries, setInquiries] = useState([])
  const [inquiriesLoading, setInquiriesLoading] = useState(true)
  const [inquiriesError, setInquiriesError] = useState('')

  const [feedback, setFeedback] = useState(null)

  const [editingProperty, setEditingProperty] = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [editError, setEditError] = useState('')

  const [deletingProperty, setDeletingProperty] = useState(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const loadDashboardData = useCallback(
    async (signal) => {
      if (!user) {
        setListings([])
        setInquiries([])
        setListingsLoading(false)
        setInquiriesLoading(false)
        return
      }

      setListingsLoading(true)
      setInquiriesLoading(true)
      setListingsError('')
      setInquiriesError('')

      const [listingsResult, inquiriesResult] = await Promise.allSettled([
        fetchMyProperties(signal),
        fetchMyInquiries(signal),
      ])

      if (signal?.aborted) return

      if (listingsResult.status === 'fulfilled') {
        setListings(listingsResult.value?.data || [])
      } else if (listingsResult.reason?.name !== 'AbortError') {
        setListingsError(listingsResult.reason?.message || 'Unable to load your listings.')
      }
      setListingsLoading(false)

      if (inquiriesResult.status === 'fulfilled') {
        setInquiries(inquiriesResult.value?.data || [])
      } else if (inquiriesResult.reason?.name !== 'AbortError') {
        setInquiriesError(inquiriesResult.reason?.message || 'Unable to load received inquiries.')
      }
      setInquiriesLoading(false)
    },
    [user],
  )

  useEffect(() => {
    if (authLoading) return undefined
    const controller = new AbortController()
    loadDashboardData(controller.signal)
    return () => controller.abort()
  }, [authLoading, loadDashboardData])

  useEffect(() => {
    if (!editingProperty && !deletingProperty) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (!editSubmitting) setEditingProperty(null)
        if (!deleteSubmitting) setDeletingProperty(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editingProperty, deletingProperty, editSubmitting, deleteSubmitting])

  function openEditModal(property) {
    setEditingProperty(property)
    setEditError('')
    setEditForm({
      title: property.title || '',
      listing_type: property.listing_type || 'rent',
      property_type: property.property_type || 'full_house',
      city: property.city || 'Bengaluru',
      locality: property.locality || '',
      address: property.address || '',
      bhk: property.bhk != null ? String(property.bhk) : '',
      bathrooms: property.bathrooms != null ? String(property.bathrooms) : '1',
      area_sqft: property.area_sqft != null ? String(property.area_sqft) : '',
      price: property.price != null ? String(Number(property.price)) : '',
      furnishing: property.furnishing || 'semi_furnished',
      status: property.status || 'active',
      description: property.description || '',
      image_url: property.image_url || '',
      contact_name: property.contact_name || '',
      contact_phone: property.contact_phone || '',
    })
  }

  function updateEditField(key, value) {
    setEditForm((prev) => {
      if (!prev) return prev
      const next = { ...prev, [key]: value }
      if (key === 'listing_type') {
        const nextSubtype = HERO_PROPERTY_TYPES[value]?.[0]?.value || 'full_house'
        next.property_type = nextSubtype
        if (nextSubtype === 'plot') {
          next.furnishing = 'not_applicable'
        } else if (prev.furnishing === 'not_applicable') {
          next.furnishing = 'semi_furnished'
        }
      } else if (key === 'property_type') {
        if (value === 'plot') {
          next.furnishing = 'not_applicable'
        } else if (prev.furnishing === 'not_applicable') {
          next.furnishing = 'semi_furnished'
        }
      }
      return next
    })
  }

  async function handleEditSubmit(event) {
    event.preventDefault()
    if (!editingProperty || !editForm || editSubmitting) return

    if (editForm.description.trim().length > MAX_DESCRIPTION_LENGTH) {
      setEditError(`Description must be ${MAX_DESCRIPTION_LENGTH.toLocaleString('en-IN')} characters or fewer.`)
      return
    }
    if (!isValidPhoneNumber(editForm.contact_phone)) {
      setEditError('Contact phone must be a valid phone number (7 to 15 digits, optional + prefix).')
      return
    }

    const isPlot = editForm.property_type === 'plot'
    const showBhk = editForm.listing_type !== 'commercial' && !isPlot

    setEditSubmitting(true)
    setEditError('')
    try {
      const res = await updateProperty(editingProperty.id, {
        title: editForm.title,
        listing_type: editForm.listing_type,
        property_type: editForm.property_type,
        city: editForm.city,
        locality: editForm.locality,
        address: editForm.address,
        bhk: showBhk && editForm.bhk ? Number(editForm.bhk) : null,
        bathrooms: editForm.bathrooms !== '' ? Number(editForm.bathrooms) : 1,
        area_sqft: Number(editForm.area_sqft),
        price: Number(editForm.price),
        furnishing: isPlot ? 'not_applicable' : editForm.furnishing,
        status: editForm.status,
        description: editForm.description,
        image_url: editForm.image_url,
        contact_name: editForm.contact_name,
        contact_phone: editForm.contact_phone,
      })

      const updated = res?.data
      if (updated) {
        setListings((prev) =>
          prev.map((item) => (String(item.id) === String(updated.id) ? updated : item)),
        )
        setInquiries((prev) =>
          prev.map((inq) =>
            String(inq.property_id) === String(updated.id)
              ? {
                  ...inq,
                  property_title: updated.title,
                  property_locality: updated.locality,
                  property_city: updated.city,
                  property_listing_type: updated.listing_type,
                }
              : inq,
          ),
        )
      }

      setFeedback({
        type: 'success',
        message: `Updated "${updated?.title || editForm.title}" successfully.`,
      })
      setEditingProperty(null)
    } catch (err) {
      const detailText = Array.isArray(err.details) && err.details.length ? ` (${err.details.join(' ')})` : ''
      setEditError(`${err.message || 'Unable to update property.'}${detailText}`)
    } finally {
      setEditSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deletingProperty || deleteSubmitting) return

    setDeleteSubmitting(true)
    setDeleteError('')
    try {
      await deleteProperty(deletingProperty.id)
      const deletedId = String(deletingProperty.id)
      const deletedTitle = deletingProperty.title
      setListings((prev) => prev.filter((item) => String(item.id) !== deletedId))
      setInquiries((prev) => prev.filter((inq) => String(inq.property_id) !== deletedId))
      setDeletingProperty(null)
      setFeedback({
        type: 'success',
        message: `Deleted "${deletedTitle}" from your listings.`,
      })
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete property.')
    } finally {
      setDeleteSubmitting(false)
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/5 text-navy">
            <Lock className="h-6 w-6 text-teal" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-navy">Sign in to open My Dashboard</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Log in with your Aster Homes account to manage your published property listings and view visitor inquiries.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
            >
              Login / Sign Up
            </button>
            <Link
              to="/properties"
              className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-teal"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const editSubtypeOptions = editForm
    ? HERO_PROPERTY_TYPES[editForm.listing_type] || HERO_PROPERTY_TYPES.rent
    : []
  const editIsPlot = editForm?.property_type === 'plot'
  const editShowBhk = editForm?.listing_type !== 'commercial' && !editIsPlot

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Dashboard Header */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-dark">
              <LayoutDashboard className="h-3.5 w-3.5 text-teal" />
              Owner Workspace · {user.email}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">My Dashboard</h1>
            <p className="mt-1 text-sm text-muted">
              Manage your published properties and respond to visitor inquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2 text-xs font-semibold text-navy">
              <span>{listings.length} {listings.length === 1 ? 'Listing' : 'Listings'}</span>
              <span className="text-border">•</span>
              <span className="text-teal-dark">
                {inquiries.length} {inquiries.length === 1 ? 'Inquiry' : 'Inquiries'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => loadDashboardData()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-teal hover:text-teal-dark"
            >
              <RefreshCw className="h-3.5 w-3.5 text-teal" />
              Refresh
            </button>

            <Link
              to="/post-property"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover"
            >
              <PlusCircle className="h-4 w-4 text-teal" />
              Post Property
            </Link>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-teal/30 bg-teal/10 text-navy'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
            )}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded-lg p-1 text-muted transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Section 1: My Listings */}
      <section aria-labelledby="my-listings-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="my-listings-heading" className="text-xl font-bold text-navy sm:text-2xl">
              My Listings
            </h2>
            <p className="text-sm text-muted">
              Only properties created under your authenticated account appear here.
            </p>
          </div>
        </div>

        {listingsLoading ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
            ))}
          </div>
        ) : listingsError ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-card p-6 text-center shadow-xs">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-2 text-sm font-semibold text-navy">{listingsError}</p>
            <button
              type="button"
              onClick={() => loadDashboardData()}
              className="mt-4 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
            >
              Try Again
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-border bg-card p-10 text-center shadow-xs">
            <Building2 className="mx-auto h-10 w-10 text-teal" />
            <h3 className="mt-3 text-lg font-bold text-navy">No listings published yet</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
              Publish a residential or commercial property to manage it here and receive visitor inquiries.
            </p>
            <Link
              to="/post-property"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
            >
              <PlusCircle className="h-4 w-4 text-teal" />
              Post Your First Property
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((property) => {
              const statusKey = (property.status || 'active').toLowerCase()
              const badgeStyle = STATUS_BADGE_STYLES[statusKey] || STATUS_BADGE_STYLES.active
              return (
                <article
                  key={property.id}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                >
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-ivory">
                    <Link to={`/properties/${property.id}`} className="block h-full w-full">
                      {property.image_url ? (
                        <img
                          src={property.image_url}
                          alt={property.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted">
                          <Building2 className="h-8 w-8 text-navy/40" />
                        </div>
                      )}
                    </Link>
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-navy/90 px-2.5 py-1 text-xs font-semibold text-white">
                        {formatListingType(property.listing_type)}
                      </span>
                      <span className="rounded-md bg-card/95 px-2.5 py-1 text-xs font-semibold text-navy shadow-xs">
                        {formatPropertyType(property.property_type)}
                      </span>
                    </div>
                    <span
                      className={`absolute right-3 top-3 rounded-md border px-2.5 py-1 text-xs font-semibold shadow-xs ${badgeStyle}`}
                    >
                      {formatStatusLabel(statusKey)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xl font-bold text-navy">
                      {formatPrice(property.price, property.listing_type)}
                    </p>
                    <Link
                      to={`/properties/${property.id}`}
                      className="mt-1.5 inline-flex items-start gap-1 text-base font-semibold leading-snug text-ink transition hover:text-teal-dark"
                    >
                      <span className="line-clamp-2 min-h-[2.75rem]">{property.title}</span>
                      <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted" />
                    </Link>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-teal" />
                      <span className="truncate">{property.locality}, {property.city}</span>
                    </p>

                    <div className="mt-auto flex items-center gap-2 border-t border-border pt-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(property)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-navy/25 bg-card px-3 py-2 text-xs font-semibold text-navy transition hover:border-teal hover:bg-teal/5 hover:text-teal-dark"
                      >
                        <Pencil className="h-3.5 w-3.5 text-teal" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('')
                          setDeletingProperty(property)
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-card px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Section 2: Received Inquiries */}
      <section aria-labelledby="received-inquiries-heading" className="mt-12">
        <div>
          <h2 id="received-inquiries-heading" className="text-xl font-bold text-navy sm:text-2xl">
            Received Inquiries
          </h2>
          <p className="text-sm text-muted">
            Visitor inquiries submitted through Contact Owner on your properties.
          </p>
        </div>

        {inquiriesLoading ? (
          <div className="mt-5 space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
            ))}
          </div>
        ) : inquiriesError ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-card p-6 text-center shadow-xs">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-2 text-sm font-semibold text-navy">{inquiriesError}</p>
            <button
              type="button"
              onClick={() => loadDashboardData()}
              className="mt-4 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
            >
              Try Again
            </button>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-border bg-card p-10 text-center shadow-xs">
            <Inbox className="mx-auto h-10 w-10 text-teal" />
            <h3 className="mt-3 text-lg font-bold text-navy">No inquiries received yet</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
              When visitors submit their contact details on your listings, their requests will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {inquiries.map((inquiry) => {
              const cleanDigits = String(inquiry.visitor_phone || '').replace(/[^+\d]/g, '')
              const telHref = cleanDigits ? `tel:${cleanDigits}` : null
              return (
                <article
                  key={inquiry.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-border pb-3.5 sm:flex-row sm:items-center">
                    <div>
                      <span className="inline-block rounded-md bg-ivory px-2 py-0.5 text-[11px] font-semibold text-teal-dark">
                        {formatListingType(inquiry.property_listing_type)} · {inquiry.property_locality}, {inquiry.property_city}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-navy">
                        <Link
                          to={`/properties/${inquiry.property_id}`}
                          className="transition hover:text-teal-dark"
                        >
                          {inquiry.property_title}
                        </Link>
                      </h3>
                    </div>

                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                      <Calendar className="h-3.5 w-3.5 text-teal" />
                      {formatDateTime(inquiry.created_at)}
                    </p>
                  </div>

                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm text-ink">
                      <User className="h-4 w-4 shrink-0 text-teal" />
                      <span className="font-semibold">{inquiry.visitor_name}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                      <Phone className="h-4 w-4 shrink-0 text-teal" />
                      {telHref ? (
                        <a href={telHref} className="transition hover:text-teal-dark">
                          {inquiry.visitor_phone}
                        </a>
                      ) : (
                        <span>{inquiry.visitor_phone}</span>
                      )}
                    </div>

                    <div className="flex items-start gap-2 text-sm text-ink sm:col-span-2 lg:col-span-1">
                      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      <span className={inquiry.message ? '' : 'italic text-muted'}>
                        {inquiry.message || 'No message provided'}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Edit Property Modal */}
      {editingProperty && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-property-title"
          onClick={() => !editSubmitting && setEditingProperty(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              disabled={editSubmitting}
              onClick={() => setEditingProperty(null)}
              aria-label="Close edit property dialog"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-ivory hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 id="edit-property-title" className="pr-8 text-xl font-bold text-navy">
              Edit Property Listing
            </h2>
            <p className="mt-1 text-xs text-muted">
              Update details for listing #{editingProperty.id}. Ownership remains locked to your account.
            </p>

            {editError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Listing Type</span>
                  <select
                    value={editForm.listing_type}
                    onChange={(e) => updateEditField('listing_type', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {LISTING_TYPES.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Property Type</span>
                  <select
                    value={editForm.property_type}
                    onChange={(e) => updateEditField('property_type', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {editSubtypeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Status</span>
                  <select
                    value={editForm.status}
                    onChange={(e) => updateEditField('status', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Title</span>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={180}
                  value={editForm.title}
                  onChange={(e) => updateEditField('title', e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">City</span>
                  <input
                    type="text"
                    required
                    value={editForm.city}
                    onChange={(e) => updateEditField('city', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Locality</span>
                  <input
                    type="text"
                    required
                    list="edit-bengaluru-localities"
                    value={editForm.locality}
                    onChange={(e) => updateEditField('locality', e.target.value)}
                    className={INPUT_CLASS}
                  />
                  <datalist id="edit-bengaluru-localities">
                    {BENGALURU_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Street Address</span>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={250}
                  value={editForm.address}
                  onChange={(e) => updateEditField('address', e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-4">
                {editShowBhk && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-ink">BHK</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={editForm.bhk}
                      onChange={(e) => updateEditField('bhk', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                )}

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Bathrooms</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={editForm.bathrooms}
                    onChange={(e) => updateEditField('bathrooms', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Area (sq.ft)</span>
                  <input
                    type="number"
                    required
                    min={50}
                    max={1000000}
                    value={editForm.area_sqft}
                    onChange={(e) => updateEditField('area_sqft', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">
                    {editForm.listing_type === 'buy' ? 'Price (₹)' : 'Monthly Rent (₹)'}
                  </span>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={editForm.price}
                    onChange={(e) => updateEditField('price', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Furnishing</span>
                  <select
                    value={editIsPlot ? 'not_applicable' : editForm.furnishing}
                    disabled={editIsPlot}
                    onChange={(e) => updateEditField('furnishing', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {editIsPlot ? (
                      <option value="not_applicable">Not Applicable (Plots)</option>
                    ) : (
                      FURNISHING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))
                    )}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Cover Photo URL</span>
                  <input
                    type="url"
                    required
                    value={editForm.image_url}
                    onChange={(e) => updateEditField('image_url', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 flex items-center justify-between text-xs font-semibold text-ink">
                  <span>Description</span>
                  <span className="font-normal text-muted">
                    {editForm.description.length}/{MAX_DESCRIPTION_LENGTH}
                  </span>
                </span>
                <textarea
                  required
                  minLength={10}
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => updateEditField('description', e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Contact Name</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={editForm.contact_name}
                    onChange={(e) => updateEditField('contact_name', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-ink">Contact Phone</span>
                  <input
                    type="tel"
                    required
                    minLength={7}
                    maxLength={25}
                    value={editForm.contact_phone}
                    onChange={(e) => updateEditField('contact_phone', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={editSubmitting}
                  onClick={() => setEditingProperty(null)}
                  className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover disabled:opacity-60"
                >
                  {editSubmitting ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProperty && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-property-title"
          onClick={() => !deleteSubmitting && setDeletingProperty(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-property-title" className="text-lg font-bold text-navy">
              Confirm Property Deletion
            </h2>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to permanently delete{' '}
              <strong className="text-ink">{deletingProperty.title}</strong>? Any inquiries received for this listing will also be removed.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={() => setDeletingProperty(null)}
                className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-navy"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleteSubmitting ? 'Deleting...' : 'Yes, Delete Listing'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
