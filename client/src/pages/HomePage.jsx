import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Building,
  Building2,
  CheckCircle2,
  Compass,
  Home,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from 'lucide-react'
import ContactModal from '../components/ContactModal.jsx'
import PropertyCard from '../components/PropertyCard.jsx'
import { fetchLocations, fetchProperties } from '../services/api.js'
import {
  BENGALURU_LOCALITIES,
  HERO_PROPERTY_TYPES,
  LISTING_TYPES,
} from '../utils/formatters.js'

const BHK_OPTIONS = [
  { value: '', label: 'Any BHK' },
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: '4', label: '4 BHK' },
  { value: '5+', label: '5+ BHK' },
]

const POPULAR_CATEGORIES = [
  {
    title: 'Full House Rentals',
    subtitle: '1, 2 & 3 BHK family homes across Bengaluru',
    to: '/properties?listing_type=rent&property_type=full_house',
    icon: Home,
  },
  {
    title: 'PG & Hostels',
    subtitle: 'Managed single & twin-sharing furnished rooms',
    to: '/properties?listing_type=rent&property_type=pg_hostel',
    icon: KeyRound,
  },
  {
    title: 'Shared Flatmates',
    subtitle: 'Private rooms in furnished shared apartments',
    to: '/properties?listing_type=rent&property_type=flatmates',
    icon: Users,
  },
  {
    title: 'Apartments for Sale',
    subtitle: 'Ready-to-move and gated community residences',
    to: '/properties?listing_type=buy&property_type=apartment',
    icon: Building2,
  },
  {
    title: 'Villas & Houses',
    subtitle: 'Independent homes and private villa communities',
    to: '/properties?listing_type=buy&property_type=villa',
    icon: Compass,
  },
  {
    title: 'Commercial Spaces',
    subtitle: 'Office suites, retail shops, and commercial floors',
    to: '/properties?listing_type=commercial',
    icon: Store,
  },
]

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Filtering by HSR Layout and 2 BHK gave us clear monthly rent comparisons and accurate square footage details right away.',
    name: 'Sample User — Ritika Verma',
    context: 'Moved to HSR Layout (Demo Story)',
  },
  {
    quote:
      'Switching between Rent, Buy, and Commercial tabs made shortlisting an office space near Whitefield straightforward and fast.',
    name: 'Sample User — Pranav Kulkarni',
    context: 'Whitefield Office Search (Demo Story)',
  },
  {
    quote:
      'Having furnishing status, amenities, and direct representative details on one clean page saved hours of back-and-forth.',
    name: 'Sample User — Meenakshi Rao',
    context: 'Indiranagar Rental Search (Demo Story)',
  },
]

export default function HomePage({ isFavorite, onToggleFavorite }) {
  const navigate = useNavigate()
  const [listingType, setListingType] = useState('rent')
  const [propertyType, setPropertyType] = useState(HERO_PROPERTY_TYPES.rent[0].value)
  const [city, setCity] = useState('Bengaluru')
  const [localityInput, setLocalityInput] = useState('')
  const [bhk, setBhk] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const localityBoxRef = useRef(null)

  const [featuredProperties, setFeaturedProperties] = useState([])
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const [featuredError, setFeaturedError] = useState(null)
  const [localityCounts, setLocalityCounts] = useState([])
  const [contactProperty, setContactProperty] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchProperties({ featured: 'true', limit: 6 }, controller.signal)
      .then((res) => {
        setFeaturedProperties(res.data || [])
        setFeaturedError(null)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setFeaturedError(err)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setFeaturedLoading(false)
      })

    fetchLocations(controller.signal)
      .then((res) => {
        if (res?.data?.localities) setLocalityCounts(res.data.localities)
      })
      .catch(() => {
        // Keep static locality list fallback if DB isn't configured yet
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (localityBoxRef.current && !localityBoxRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const availablePropertyTypes = HERO_PROPERTY_TYPES[listingType] || HERO_PROPERTY_TYPES.rent
  const showBhkControl = listingType !== 'commercial' && propertyType !== 'plot'

  function handleListingTabChange(nextType) {
    setListingType(nextType)
    const firstSubtype = HERO_PROPERTY_TYPES[nextType]?.[0]?.value || ''
    setPropertyType(firstSubtype)
    if (nextType === 'commercial') setBhk('')
  }

  const allKnownLocalities = useMemo(() => {
    const fromDb = localityCounts.map((item) => item.locality)
    return [...new Set([...fromDb, ...BENGALURU_LOCALITIES])]
  }, [localityCounts])

  const filteredSuggestions = useMemo(() => {
    const query = localityInput.trim().toLowerCase()
    if (!query) return allKnownLocalities.slice(0, 8)
    return allKnownLocalities.filter((loc) => loc.toLowerCase().includes(query)).slice(0, 8)
  }, [allKnownLocalities, localityInput])

  const localityGridItems = useMemo(() => {
    const countMap = new Map(
      localityCounts.map((item) => [item.locality.toLowerCase(), item.count]),
    )
    return BENGALURU_LOCALITIES.map((name) => ({
      name,
      count: countMap.get(name.toLowerCase()) ?? null,
    }))
  }, [localityCounts])

  function handleSearchSubmit(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    params.set('listing_type', listingType)
    if (propertyType) params.set('property_type', propertyType)
    if (city.trim()) params.set('city', city.trim())

    const trimmedLocality = localityInput.trim()
    if (trimmedLocality) {
      const exactMatch = allKnownLocalities.find(
        (loc) => loc.toLowerCase() === trimmedLocality.toLowerCase(),
      )
      if (exactMatch) {
        params.set('locality', exactMatch)
      } else {
        params.set('q', trimmedLocality)
      }
    }

    if (showBhkControl && bhk) {
      if (bhk === '5+') {
        params.set('min_bhk', '5')
      } else {
        params.set('bhk', bhk)
      }
    }

    navigate(`/properties?${params.toString()}`)
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy py-14 text-white sm:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 82% 18%, #12A89D 0%, transparent 42%), radial-gradient(circle at 14% 85%, #D9A441 0%, transparent 32%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-100">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Bengaluru Property Discovery
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Find the right space across Bengaluru — without the noise.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              Search residential rentals, homes for purchase, and commercial spaces with transparent pricing, area details, and direct contact info.
            </p>
          </div>

          {/* Search Interface */}
          <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-border bg-card p-5 text-ink shadow-xl sm:p-7">
            <form onSubmit={handleSearchSubmit}>
              {/* 3 Main Selection Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div role="tablist" aria-label="Property listing mode" className="inline-flex rounded-xl border border-border bg-ivory p-1">
                  {LISTING_TYPES.map((tab) => {
                    const active = listingType === tab.value
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleListingTabChange(tab.value)}
                        className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                          active
                            ? 'bg-navy text-white shadow-xs'
                            : 'text-muted hover:text-navy'
                        }`}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                <span className="text-xs font-medium text-muted">
                  10+ Bengaluru localities available
                </span>
              </div>

              {/* Contextual Property Type Pills */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  Property Type
                </p>
                <div className="flex flex-wrap gap-2">
                  {availablePropertyTypes.map((typeOption) => {
                    const active = propertyType === typeOption.value
                    return (
                      <button
                        key={typeOption.value}
                        type="button"
                        onClick={() => setPropertyType(typeOption.value)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          active
                            ? 'border-teal bg-teal/10 text-teal-dark'
                            : 'border-border bg-card text-ink hover:border-teal/50'
                        }`}
                      >
                        {typeOption.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Search Controls Grid */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
                <label className="block lg:col-span-3">
                  <span className="mb-1.5 block text-xs font-semibold text-muted">City</span>
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2.5 transition focus-within:border-teal focus-within:bg-card">
                    <Building className="h-4 w-4 shrink-0 text-teal" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      aria-label="City"
                      className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-muted"
                    />
                  </div>
                </label>

                <div ref={localityBoxRef} className="relative lg:col-span-4">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-muted">
                      Locality / Landmark
                    </span>
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2.5 transition focus-within:border-teal focus-within:bg-card">
                      <MapPin className="h-4 w-4 shrink-0 text-teal" />
                      <input
                        type="text"
                        value={localityInput}
                        onFocus={() => setShowSuggestions(true)}
                        onChange={(e) => {
                          setLocalityInput(e.target.value)
                          setShowSuggestions(true)
                        }}
                        placeholder="e.g. HSR Layout, Whitefield"
                        aria-label="Locality or landmark"
                        autoComplete="off"
                        className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-muted"
                      />
                    </div>
                  </label>

                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Suggested Bengaluru localities"
                      className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-56 overflow-auto rounded-xl border border-border bg-card py-1.5 shadow-lg"
                    >
                      {filteredSuggestions.map((loc) => (
                        <li key={loc}>
                          <button
                            type="button"
                            onClick={() => {
                              setLocalityInput(loc)
                              setShowSuggestions(false)
                            }}
                            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-ink transition hover:bg-ivory hover:text-teal-dark"
                          >
                            <MapPin className="h-3.5 w-3.5 text-teal" />
                            <span>{loc}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <label className="block lg:col-span-3">
                  <span className="mb-1.5 block text-xs font-semibold text-muted">
                    {showBhkControl ? 'BHK Configuration' : 'Category'}
                  </span>
                  {showBhkControl ? (
                    <select
                      value={bhk}
                      onChange={(e) => setBhk(e.target.value)}
                      aria-label="BHK configuration"
                      className="h-[42px] w-full rounded-xl border border-border bg-ivory px-3.5 text-sm font-medium text-ink outline-none transition focus:border-teal focus:bg-card"
                    >
                      {BHK_OPTIONS.map((opt) => (
                        <option key={opt.label} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      aria-label="Property subtype"
                      className="h-[42px] w-full rounded-xl border border-border bg-ivory px-3.5 text-sm font-medium text-ink outline-none transition focus:border-teal focus:bg-card"
                    >
                      {availablePropertyTypes.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}
                </label>

                <div className="flex items-end lg:col-span-2">
                  <button
                    type="submit"
                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-teal px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-dark"
                  >
                    <Search className="h-4 w-4" />
                    Search
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Property Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
              Browse by Category
            </p>
            <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
              Popular Property Categories
            </h2>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-dark transition hover:text-navy"
          >
            View all listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_CATEGORIES.map((category) => {
            const Icon = category.icon
            return (
              <Link
                key={category.title}
                to={category.to}
                className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-teal hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ivory text-navy transition group-hover:bg-teal group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-ink transition group-hover:text-navy">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{category.subtitle}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="border-y border-border bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                Handpicked Sample Showcase
              </p>
              <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
                Featured Properties in Bengaluru
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-dark transition hover:text-navy"
            >
              Explore all properties
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-96 animate-pulse rounded-2xl border border-border bg-ivory" />
              ))}
            </div>
          ) : featuredError ? (
            <div className="mt-8 rounded-2xl border border-gold/40 bg-gold-soft p-6 text-sm text-ink">
              <p className="font-semibold text-navy">
                Database connection required to load featured listings
              </p>
              <p className="mt-1 text-muted">{featuredError.message}</p>
              <Link
                to="/properties"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
              >
                Open Listings Page
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-border bg-ivory p-8 text-center">
              <p className="text-sm text-muted">No featured properties found in the database yet.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavorite={isFavorite(property.id)}
                  onToggleFavorite={onToggleFavorite}
                  onContact={setContactProperty}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Localities in Bengaluru */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
            Neighbourhoods
          </p>
          <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
            Popular Localities in Bengaluru
          </h2>
          <p className="mt-2 text-sm text-muted">
            Jump directly into active residential and commercial listings across key corridors.
          </p>
        </div>

        <div className="mt-7 grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {localityGridItems.map((loc) => (
            <Link
              key={loc.name}
              to={`/properties?city=Bengaluru&locality=${encodeURIComponent(loc.name)}`}
              className="group flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xs transition hover:border-teal hover:shadow-sm"
            >
              <div>
                <p className="text-sm font-semibold text-ink transition group-hover:text-teal-dark">
                  {loc.name}
                </p>
                <p className="text-xs text-muted">
                  {loc.count !== null ? `${loc.count} sample listings` : 'Bengaluru'}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-teal" />
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose Aster Homes */}
      <section className="border-y border-border bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
              Built for Clarity
            </p>
            <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
              Why Choose Aster Homes
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Transparent Details',
                desc: 'Every listing shows clear pricing, furnishing state, square footage, and availability upfront.',
              },
              {
                icon: MapPin,
                title: 'Locality-First Search',
                desc: 'Filter seamlessly across Bengaluru tech corridors, residential blocks, and commercial hubs.',
              },
              {
                icon: CheckCircle2,
                title: 'Direct Contact Interface',
                desc: 'Reach property owners or representatives directly from every property detail page.',
              },
              {
                icon: Building2,
                title: 'Residential & Commercial',
                desc: 'Compare full homes, PGs, shared flatmates, offices, and shops within one platform.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-2xl border border-border bg-ivory p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-teal shadow-xs">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.desc}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
            Simple Process
          </p>
          <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
            How Aster Homes Works
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Select mode & locality',
              desc: 'Pick Rent, Buy, or Commercial along with your preferred Bengaluru locality and budget.',
            },
            {
              step: '02',
              title: 'Refine & compare',
              desc: 'Use BHK, price range, and furnishing filters alongside sort controls to narrow your shortlist.',
            },
            {
              step: '03',
              title: 'Inspect & connect',
              desc: 'Review full specifications, amenities, and gallery photos, then connect directly with the contact.',
            },
          ].map((item) => (
            <article key={item.step} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-2.5 py-1 text-xs font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                Step {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="border-t border-border bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
                Sample Feedback (Demo Content)
              </p>
              <h2 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">
                Designed Around Real Search Needs
              </h2>
            </div>
            <span className="text-xs text-muted">
              Illustrative sample testimonials for preview purposes
            </span>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-border bg-ivory p-6"
              >
                <p className="text-sm leading-6 text-ink">“{item.quote}”</p>
                <footer className="mt-5 border-t border-border pt-3">
                  <p className="text-sm font-semibold text-navy">{item.name}</p>
                  <p className="text-xs text-muted">{item.context}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy px-6 py-10 text-white shadow-md sm:px-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to browse or list a property in Bengaluru?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              Start exploring curated sample listings across 10 Bengaluru neighbourhoods or post a property directly to the catalog.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-dark"
            >
              Browse Listings
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/post-property"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Post Property
            </Link>
          </div>
        </div>
      </section>

      <ContactModal
        property={contactProperty}
        isOpen={Boolean(contactProperty)}
        onClose={() => setContactProperty(null)}
      />
    </div>
  )
}
