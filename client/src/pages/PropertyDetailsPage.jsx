import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  CheckCircle2,
  Heart,
  Home,
  MapPin,
  Maximize2,
  Phone,
  Share2,
  Sofa,
  Sparkles,
} from 'lucide-react'
import ContactModal from '../components/ContactModal.jsx'
import PropertyCard from '../components/PropertyCard.jsx'
import { fetchProperties, fetchPropertyById } from '../services/api.js'
import {
  formatAvailableFrom,
  formatFurnishing,
  formatListingType,
  formatPrice,
  formatPricePerSqft,
  formatPropertyType,
} from '../utils/formatters.js'

export default function PropertyDetailsPage({ isFavorite, onToggleFavorite }) {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [similarProperties, setSimilarProperties] = useState([])
  const [selectedImage, setSelectedImage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [contactProperty, setContactProperty] = useState(null)
  const [shareCopied, setShareCopied] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setProperty(null)
    setSimilarProperties([])

    fetchPropertyById(id, controller.signal)
      .then((res) => {
        const item = res.data
        setProperty(item)
        const gallery = item?.images?.length ? item.images : [item?.image_url].filter(Boolean)
        setSelectedImage(gallery[0] || '')

        if (item?.listing_type) {
          return fetchProperties(
            { listing_type: item.listing_type, city: item.city, limit: 4 },
            controller.signal,
          )
            .then((simRes) => {
              const others = (simRes.data || []).filter((p) => String(p.id) !== String(item.id)).slice(0, 3)
              setSimilarProperties(others)
            })
            .catch(() => {})
        }
        return null
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [id])

  const galleryImages = useMemo(() => {
    if (!property) return []
    const list = Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : [property.image_url]
    return [...new Set(list.filter(Boolean))]
  }, [property])

  function handleShare() {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 2000)
    }).catch(() => {})
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-6 w-48 animate-pulse rounded bg-border" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="h-[26rem] animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-10 shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-xl font-bold text-navy">
            {error?.code === 'PROPERTY_NOT_FOUND' ? 'Property not found' : 'Unable to load property details'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {error?.message || 'This property could not be retrieved.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Properties
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const saved = isFavorite(property.id)
  const pricePerSqft = formatPricePerSqft(property.price, property.area_sqft, property.listing_type)
  const contactName = property.contact_name || 'Aster Homes Sample Desk'
  const contactPhone = property.contact_phone || '+91 98000 00000'
  const telHref = `tel:${contactPhone.replace(/[^+\d]/g, '')}`

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link to="/" className="transition hover:text-teal-dark">Home</Link>
        <span>/</span>
        <Link to={`/properties?listing_type=${property.listing_type}`} className="transition hover:text-teal-dark">
          {formatListingType(property.listing_type)}
        </Link>
        <span>/</span>
        <Link
          to={`/properties?city=${encodeURIComponent(property.city)}&locality=${encodeURIComponent(property.locality)}`}
          className="transition hover:text-teal-dark"
        >
          {property.locality}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-ink">{property.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
        {/* Left Column: Gallery + Details */}
        <div className="space-y-6">
          {/* Image Gallery */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            <div className="relative aspect-[16/10] bg-ivory">
              <img
                src={selectedImage || property.image_url}
                alt={property.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-navy/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  {formatListingType(property.listing_type)}
                </span>
                <span className="rounded-lg bg-card/95 px-3 py-1 text-xs font-semibold text-navy shadow-xs">
                  {formatPropertyType(property.property_type)}
                </span>
                {property.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold-soft/95 px-3 py-1 text-xs font-semibold text-gold-text shadow-xs">
                    <Sparkles className="h-3 w-3 text-gold" />
                    Featured
                  </span>
                )}
                {property.is_sample && (
                  <span className="rounded-lg bg-ink/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                    Sample Demonstration Listing
                  </span>
                )}
              </div>
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto border-t border-border bg-ivory p-3">
                {galleryImages.map((imgUrl, index) => (
                  <button
                    key={`${imgUrl}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      selectedImage === imgUrl ? 'border-teal' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`${property.title} view ${index + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overview & Key Specs */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-navy sm:text-3xl">{property.title}</h1>
                <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                  <span>
                    {property.address ? `${property.address} · ` : ''}
                    <strong className="font-medium text-ink">
                      {property.locality}, {property.city}
                    </strong>
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(property.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    saved
                      ? 'border-teal bg-teal/10 text-teal-dark'
                      : 'border-border bg-card text-ink hover:border-teal hover:text-teal-dark'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${saved ? 'fill-teal text-teal' : 'text-teal'}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-teal hover:text-teal-dark"
                >
                  <Share2 className="h-4 w-4 text-teal" />
                  {shareCopied ? 'Link Copied' : 'Share'}
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-border bg-ivory p-4 sm:grid-cols-3 md:grid-cols-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <BedDouble className="h-3.5 w-3.5 text-teal" />
                  Configuration
                </p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {property.bhk ? `${property.bhk} BHK` : formatPropertyType(property.property_type)}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Bath className="h-3.5 w-3.5 text-teal" />
                  Bathrooms
                </p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {property.bathrooms != null && property.bathrooms > 0 ? property.bathrooms : 'N/A'}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Maximize2 className="h-3.5 w-3.5 text-teal" />
                  Built-up Area
                </p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {property.area_sqft.toLocaleString('en-IN')} sq.ft
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Sofa className="h-3.5 w-3.5 text-teal" />
                  Furnishing
                </p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {formatFurnishing(property.furnishing)}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Calendar className="h-3.5 w-3.5 text-teal" />
                  Available From
                </p>
                <p className="mt-1 text-sm font-bold text-navy">
                  {formatAvailableFrom(property.available_from)}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold text-navy">About this property</h2>
              <p className="mt-2.5 text-sm leading-7 text-ink">{property.description}</p>
            </div>

            {Array.isArray(property.amenities) && property.amenities.length > 0 && (
              <div className="mt-6 border-t border-border pt-6">
                <h2 className="text-lg font-bold text-navy">Amenities &amp; Highlights</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2.5 text-sm font-medium text-ink"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Pricing & Contact Card */}
        <aside className="space-y-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="border-b border-border pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {property.listing_type === 'buy' ? 'Asking Price' : 'Monthly Rent'}
              </p>
              <p className="mt-1 text-3xl font-bold text-navy">
                {formatPrice(property.price, property.listing_type)}
              </p>
              {pricePerSqft && <p className="mt-1 text-xs text-muted">{pricePerSqft}</p>}
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Contact Owner / Agent
              </p>
              <div className="mt-2.5 rounded-xl border border-border bg-ivory p-4">
                <p className="text-sm font-bold text-navy">{contactName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Phone className="h-4 w-4 text-teal" />
                  {contactPhone}
                </p>
                {property.is_sample && (
                  <p className="mt-2 text-[11px] font-medium text-gold-text">
                    Sample demonstration contact — not a live real-world owner.
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setContactProperty(property)}
                  className="w-full rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover"
                >
                  Contact Owner / Schedule Visit
                </button>
                <a
                  href={telHref}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy/25 bg-card px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-teal hover:text-teal-dark"
                >
                  <Phone className="h-4 w-4 text-teal" />
                  Call {contactPhone}
                </a>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
              <Home className="h-4 w-4 shrink-0 text-teal" />
              <span>Property ID #{property.id} · {property.city}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
                Explore More Options
              </p>
              <h2 className="mt-1 text-2xl font-bold text-navy">Similar Properties</h2>
            </div>
            <Link
              to={`/properties?listing_type=${property.listing_type}`}
              className="text-sm font-semibold text-teal-dark transition hover:text-navy"
            >
              See all →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {similarProperties.map((item) => (
              <PropertyCard
                key={item.id}
                property={item}
                isFavorite={isFavorite(item.id)}
                onToggleFavorite={onToggleFavorite}
                onContact={setContactProperty}
              />
            ))}
          </div>
        </section>
      )}

      <ContactModal
        property={contactProperty}
        isOpen={Boolean(contactProperty)}
        onClose={() => setContactProperty(null)}
      />
    </div>
  )
}
