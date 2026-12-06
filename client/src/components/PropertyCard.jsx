import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  Heart,
  MapPin,
  Maximize2,
  Phone,
  Sofa,
  Sparkles,
} from 'lucide-react'
import {
  formatFurnishing,
  formatListingType,
  formatPrice,
  formatPricePerSqft,
  formatPropertyType,
} from '../utils/formatters.js'

export default function PropertyCard({ property, isFavorite = false, onToggleFavorite, onContact }) {
  const [imageFailed, setImageFailed] = useState(false)

  const bhkLabel = property.bhk ? `${property.bhk} BHK` : formatPropertyType(property.property_type)
  const bathroomLabel =
    property.bathrooms != null && property.bathrooms > 0
      ? `${property.bathrooms} ${property.bathrooms === 1 ? 'Bath' : 'Baths'}`
      : 'N/A'
  const areaLabel = Number.isFinite(Number(property.area_sqft))
    ? `${Number(property.area_sqft).toLocaleString('en-IN')} sq.ft`
    : 'N/A'
  const furnishingLabel = formatFurnishing(property.furnishing)
  const pricePerSqft = formatPricePerSqft(property.price, property.area_sqft, property.listing_type)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-teal/45 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-ivory">
        <Link to={`/properties/${property.id}`} className="block h-full w-full">
          {imageFailed || !property.image_url ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-ivory text-muted">
              <Building2 className="h-8 w-8 text-navy/40" />
              <span className="text-xs font-medium">Preview image unavailable</span>
            </div>
          ) : (
            <img
              src={property.image_url}
              alt={property.title}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          )}
        </Link>

        <div className="absolute left-3 top-3 flex max-w-[calc(100%-4rem)] flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-navy/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            {formatListingType(property.listing_type)}
          </span>
          <span className="rounded-md bg-card/95 px-2.5 py-1 text-xs font-semibold text-navy shadow-xs">
            {formatPropertyType(property.property_type)}
          </span>
          {property.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-md border border-gold/45 bg-gold-soft/95 px-2 py-1 text-[11px] font-semibold text-gold-text shadow-xs">
              <Sparkles className="h-3 w-3 text-gold" />
              Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite?.(property.id)}
          aria-label={isFavorite ? 'Remove from saved properties' : 'Save property'}
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/95 text-ink shadow-xs transition hover:scale-105 hover:border-teal"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-teal text-teal' : 'text-muted'}`} />
        </button>

        {property.is_sample && (
          <span className="absolute bottom-2.5 left-3 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
            Sample Listing
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <p className="text-xl font-bold tracking-tight text-navy">
            {formatPrice(property.price, property.listing_type)}
          </p>
          {pricePerSqft && (
            <span className="text-xs font-medium text-muted">
              {pricePerSqft}
            </span>
          )}
        </div>

        <Link to={`/properties/${property.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-ink transition group-hover:text-teal-dark">
            {property.title}
          </h3>
        </Link>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal" />
          <span className="truncate">{property.locality}, {property.city}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="grid grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] gap-2 border-y border-border py-3 text-[11.5px] text-ink">
            <div className="flex items-center gap-1.5 rounded-lg bg-ivory px-2 py-2">
              <BedDouble className="h-3.5 w-3.5 shrink-0 text-teal" />
              <span className="font-medium leading-tight">{bhkLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-ivory px-2 py-2">
              <Bath className="h-3.5 w-3.5 shrink-0 text-teal" />
              <span className="font-medium leading-tight">{bathroomLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-ivory px-2 py-2">
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-teal" />
              <span className="font-medium leading-tight">{areaLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-ivory px-2 py-2">
              <Sofa className="h-3.5 w-3.5 shrink-0 text-teal" />
              <span className="font-medium leading-tight">{furnishingLabel}</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <p className="truncate text-xs text-muted">
              {property.contact_name || 'Aster Homes Sample Desk'}
            </p>

            <div className="flex items-center gap-2">
              {onContact && (
                <button
                  type="button"
                  onClick={() => onContact(property)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-navy/25 bg-card px-3 py-2 text-xs font-semibold text-navy transition hover:border-teal hover:bg-teal/5 hover:text-teal-dark"
                >
                  <Phone className="h-3.5 w-3.5 text-teal" />
                  Contact
                </button>
              )}
              <Link
                to={`/properties/${property.id}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
              >
                View Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
