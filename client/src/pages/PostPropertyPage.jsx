import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Lock, PlusCircle } from 'lucide-react'
import { createProperty } from '../services/api.js'
import {
  BENGALURU_LOCALITIES,
  FURNISHING_OPTIONS,
  HERO_PROPERTY_TYPES,
  LISTING_TYPES,
  isValidPhoneNumber,
} from '../utils/formatters.js'

const INPUT_CLASS =
  'w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted'

const MAX_DESCRIPTION_LENGTH = 2000

export default function PostPropertyPage({ user, onOpenAuth }) {
  const navigate = useNavigate()
  const submittingRef = useRef(false)
  const [form, setForm] = useState({
    title: '',
    listing_type: 'rent',
    property_type: 'full_house',
    city: 'Bengaluru',
    locality: 'Whitefield',
    address: '',
    bhk: '2',
    bathrooms: '2',
    area_sqft: '',
    price: '',
    furnishing: 'semi_furnished',
    available_from: new Date().toISOString().slice(0, 10),
    amenitiesText: 'Lift, Balcony, Covered Parking',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    contact_name: '',
    contact_phone: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const subtypeOptions = HERO_PROPERTY_TYPES[form.listing_type] || HERO_PROPERTY_TYPES.rent
  const isPlot = form.property_type === 'plot'
  const showBhk = form.listing_type !== 'commercial' && !isPlot

  function updateField(key, value) {
    setForm((prev) => {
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

  async function handleSubmit(event) {
    event.preventDefault()
    if (submittingRef.current) return

    if (!user) {
      setError({
        code: 'AUTH_REQUIRED',
        message: 'Please log in or sign up before publishing a property listing.',
      })
      onOpenAuth?.()
      return
    }

    if (form.description.trim().length > MAX_DESCRIPTION_LENGTH) {
      setError({
        message: `Description must be ${MAX_DESCRIPTION_LENGTH.toLocaleString('en-IN')} characters or fewer.`,
      })
      return
    }

    if (!isValidPhoneNumber(form.contact_phone)) {
      setError({
        message: 'Contact phone must be a valid phone number (7 to 15 digits, optional + prefix).',
      })
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setError(null)

    const amenities = form.amenitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    try {
      const res = await createProperty({
        title: form.title,
        description: form.description,
        city: form.city,
        locality: form.locality,
        address: form.address,
        listing_type: form.listing_type,
        property_type: form.property_type,
        bhk: showBhk && form.bhk ? Number(form.bhk) : null,
        bathrooms: form.bathrooms !== '' ? Number(form.bathrooms) : 1,
        area_sqft: Number(form.area_sqft),
        price: Number(form.price),
        furnishing: isPlot ? 'not_applicable' : form.furnishing,
        image_url: form.image_url,
        amenities,
        available_from: form.available_from,
        contact_name: form.contact_name,
        contact_phone: form.contact_phone,
      })

      if (res?.data?.id) {
        navigate(`/properties/${res.data.id}`)
      } else {
        navigate('/properties')
      }
    } catch (err) {
      setError(err)
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="border-b border-border pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal-dark">
            <PlusCircle className="h-3.5 w-3.5 text-teal" />
            Add Listing
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
            Post a Property on Aster Homes
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Publish a residential or commercial listing directly to the PostgreSQL database.
          </p>
        </div>

        {!user && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold-soft p-4 text-sm text-ink">
            <div className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-text" />
              <div>
                <p className="font-semibold text-navy">Sign in required to publish</p>
                <p className="text-xs text-muted">
                  Only authenticated users can submit new listings to the catalog.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
            >
              Login / Sign Up
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">{error.message}</p>
                {Array.isArray(error.details) && error.details.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 text-xs">
                    {error.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {(error.code === 'AUTH_REQUIRED' || error.code === 'INVALID_TOKEN') && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="shrink-0 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-hover"
              >
                Log In
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Listing Type</span>
              <select
                value={form.listing_type}
                onChange={(e) => updateField('listing_type', e.target.value)}
                className={INPUT_CLASS}
              >
                {LISTING_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Property Type</span>
              <select
                value={form.property_type}
                onChange={(e) => updateField('property_type', e.target.value)}
                className={INPUT_CLASS}
              >
                {subtypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Property Title</span>
            <input
              type="text"
              required
              minLength={5}
              maxLength={180}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Sunlit 2 BHK near HSR Layout Sector 2"
              className={INPUT_CLASS}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">City</span>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Locality</span>
              <input
                type="text"
                required
                list="bengaluru-localities"
                value={form.locality}
                onChange={(e) => updateField('locality', e.target.value)}
                className={INPUT_CLASS}
              />
              <datalist id="bengaluru-localities">
                {BENGALURU_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Street Address</span>
            <input
              type="text"
              required
              minLength={5}
              maxLength={250}
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="e.g. 14th Cross, Sector 2, HSR Layout, Bengaluru"
              className={INPUT_CLASS}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-4">
            {showBhk && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">BHK</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.bhk}
                  onChange={(e) => updateField('bhk', e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Bathrooms</span>
              <input
                type="number"
                min={0}
                max={20}
                value={form.bathrooms}
                onChange={(e) => updateField('bathrooms', e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Area (sq.ft)</span>
              <input
                type="number"
                required
                min={50}
                max={1000000}
                value={form.area_sqft}
                onChange={(e) => updateField('area_sqft', e.target.value)}
                placeholder="1200"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">
                {form.listing_type === 'buy' ? 'Price (₹)' : 'Monthly Rent (₹)'}
              </span>
              <input
                type="number"
                required
                min={1000}
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder={form.listing_type === 'buy' ? '12500000' : '35000'}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Furnishing</span>
              <select
                value={isPlot ? 'not_applicable' : form.furnishing}
                disabled={isPlot}
                onChange={(e) => updateField('furnishing', e.target.value)}
                className={INPUT_CLASS}
              >
                {isPlot ? (
                  <option value="not_applicable">Not Applicable (Plots)</option>
                ) : (
                  FURNISHING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Available From</span>
              <input
                type="date"
                value={form.available_from}
                onChange={(e) => updateField('available_from', e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink">
              <span>Description</span>
              <span className="font-normal text-muted">
                {form.description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </span>
            <textarea
              required
              minLength={10}
              maxLength={MAX_DESCRIPTION_LENGTH}
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe layout, natural lighting, nearby metro or tech parks..."
              className={INPUT_CLASS}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Amenities (comma-separated)</span>
              <input
                type="text"
                value={form.amenitiesText}
                onChange={(e) => updateField('amenitiesText', e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Cover Photo URL</span>
              <input
                type="url"
                required
                value={form.image_url}
                onChange={(e) => updateField('image_url', e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Contact Name</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={form.contact_name}
                onChange={(e) => updateField('contact_name', e.target.value)}
                placeholder="e.g. Ananya R."
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Contact Phone</span>
              <input
                type="tel"
                required
                minLength={7}
                maxLength={25}
                value={form.contact_phone}
                onChange={(e) => updateField('contact_phone', e.target.value)}
                placeholder="e.g. +91 98000 00199"
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4 text-teal" />
            {submitting ? 'Publishing Property...' : 'Publish Property Listing'}
          </button>
        </form>
      </div>
    </div>
  )
}
