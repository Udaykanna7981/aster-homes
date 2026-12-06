import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import ContactModal from '../components/ContactModal.jsx'
import PropertyCard from '../components/PropertyCard.jsx'
import { fetchLocations, fetchProperties } from '../services/api.js'
import {
  ALL_PROPERTY_TYPES,
  BENGALURU_LOCALITIES,
  FURNISHING_OPTIONS,
  HERO_PROPERTY_TYPES,
  LISTING_TYPES,
  SORT_OPTIONS,
  formatFurnishing,
  formatListingType,
  formatPropertyType,
} from '../utils/formatters.js'

const PAGE_LIMIT = 9

const RENT_BUDGET_PRESETS = [
  { label: '≤ ₹25k', min: '', max: '25000' },
  { label: '₹25k–₹50k', min: '25000', max: '50000' },
  { label: '₹50k+', min: '50000', max: '' },
]

const BUY_BUDGET_PRESETS = [
  { label: '≤ ₹1 Cr', min: '', max: '10000000' },
  { label: '₹1–2 Cr', min: '10000000', max: '20000000' },
  { label: '₹2 Cr+', min: '20000000', max: '' },
]

export default function PropertiesPage({ favorites = [], isFavorite, onToggleFavorite }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [contactProperty, setContactProperty] = useState(null)

  const [properties, setProperties] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cities, setCities] = useState(['Bengaluru'])
  const [localities, setLocalities] = useState(BENGALURU_LOCALITIES)
  const [retryToken, setRetryToken] = useState(0)

  const filters = useMemo(
    () => ({
      listing_type: searchParams.get('listing_type') || '',
      property_type: searchParams.get('property_type') || '',
      city: searchParams.get('city') || '',
      locality: searchParams.get('locality') || '',
      bhk: searchParams.get('bhk') || '',
      min_bhk: searchParams.get('min_bhk') || '',
      min_price: searchParams.get('min_price') || '',
      max_price: searchParams.get('max_price') || '',
      furnishing: searchParams.get('furnishing') || '',
      q: searchParams.get('q') || '',
      sort: searchParams.get('sort') || 'newest',
      page: Number.parseInt(searchParams.get('page') || '1', 10) || 1,
      saved: searchParams.get('saved') === '1',
    }),
    [searchParams],
  )

  const [minPriceDraft, setMinPriceDraft] = useState(filters.min_price)
  const [maxPriceDraft, setMaxPriceDraft] = useState(filters.max_price)
  const [priceValidationError, setPriceValidationError] = useState('')
  const [keywordDraft, setKeywordDraft] = useState(filters.q)

  useEffect(() => {
    setMinPriceDraft(filters.min_price)
    setMaxPriceDraft(filters.max_price)
    setPriceValidationError('')
    setKeywordDraft(filters.q)
  }, [filters.min_price, filters.max_price, filters.q])

  useEffect(() => {
    if (!mobileFiltersOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') setMobileFiltersOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileFiltersOpen])

  useEffect(() => {
    const controller = new AbortController()
    fetchLocations(controller.signal)
      .then((res) => {
        if (res?.data?.cities?.length) {
          setCities([...new Set([...res.data.cities, 'Bengaluru'])])
        }
        if (res?.data?.localities?.length) {
          const dbNames = res.data.localities.map((item) => item.locality)
          setLocalities([...new Set([...dbNames, ...BENGALURU_LOCALITIES])])
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const apiParams = {
      city: filters.city,
      locality: filters.locality,
      listing_type: filters.listing_type,
      property_type: filters.property_type,
      bhk: filters.bhk,
      min_bhk: filters.min_bhk,
      min_price: filters.min_price,
      max_price: filters.max_price,
      furnishing: filters.furnishing,
      q: filters.q,
      sort: filters.sort,
      page: filters.saved ? 1 : filters.page,
      limit: filters.saved ? 100 : PAGE_LIMIT,
    }

    fetchProperties(apiParams, controller.signal)
      .then((res) => {
        setProperties(res.data || [])
        setPagination(res.pagination || { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 0 })
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err)
          setProperties([])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [filters, retryToken])

  const updateFilters = useCallback(
    (updates, resetPage = true) => {
      const next = new URLSearchParams(searchParams)
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === null || value === '' || value === false) {
          next.delete(key)
        } else {
          next.set(key, value === true ? '1' : String(value))
        }
      }
      if (resetPage) next.delete('page')
      setSearchParams(next)
    },
    [searchParams, setSearchParams],
  )

  function clearAllFilters() {
    setPriceValidationError('')
    setSearchParams({})
  }

  function handlePriceSubmit(event) {
    event.preventDefault()
    const minTrimmed = minPriceDraft.trim()
    const maxTrimmed = maxPriceDraft.trim()

    if (minTrimmed !== '' && maxTrimmed !== '' && Number(minTrimmed) > Number(maxTrimmed)) {
      setPriceValidationError('Minimum price cannot exceed maximum price.')
      return
    }

    setPriceValidationError('')
    updateFilters({
      min_price: minTrimmed,
      max_price: maxTrimmed,
    })
  }

  function applyPricePreset(preset) {
    setPriceValidationError('')
    setMinPriceDraft(preset.min)
    setMaxPriceDraft(preset.max)
    updateFilters({ min_price: preset.min, max_price: preset.max })
  }

  function handleKeywordSubmit(event) {
    event.preventDefault()
    updateFilters({ q: keywordDraft.trim() })
  }

  const displayedProperties = useMemo(() => {
    if (!filters.saved) return properties
    const favSet = new Set(favorites.map(String))
    return properties.filter((item) => favSet.has(String(item.id)))
  }, [filters.saved, favorites, properties])

  const totalMatching = filters.saved ? displayedProperties.length : pagination.total
  const totalPages = filters.saved ? 1 : pagination.totalPages || Math.ceil((pagination.total || 0) / PAGE_LIMIT)

  const contextualPropertyTypes = useMemo(() => {
    const base = filters.listing_type
      ? HERO_PROPERTY_TYPES[filters.listing_type] || ALL_PROPERTY_TYPES
      : ALL_PROPERTY_TYPES
    if (filters.property_type && !base.some((opt) => opt.value === filters.property_type)) {
      const match = ALL_PROPERTY_TYPES.find((opt) => opt.value === filters.property_type)
      return match ? [...base, match] : base
    }
    return base
  }, [filters.listing_type, filters.property_type])

  const cityOptions = useMemo(() => {
    if (filters.city && !cities.some((c) => c.toLowerCase() === filters.city.toLowerCase())) {
      return [...cities, filters.city]
    }
    return cities
  }, [cities, filters.city])

  const localityOptions = useMemo(() => {
    if (filters.locality && !localities.some((l) => l.toLowerCase() === filters.locality.toLowerCase())) {
      return [...localities, filters.locality]
    }
    return localities
  }, [localities, filters.locality])

  const budgetPresets = filters.listing_type === 'buy' ? BUY_BUDGET_PRESETS : RENT_BUDGET_PRESETS

  const headingText = useMemo(() => {
    if (filters.saved) return 'Saved Properties'
    const parts = ['Properties']
    if (filters.listing_type) parts.push(`for ${formatListingType(filters.listing_type)}`)
    if (filters.locality) parts.push(`in ${filters.locality}`)
    else if (filters.city) parts.push(`in ${filters.city}`)
    return parts.join(' ')
  }, [filters.city, filters.listing_type, filters.locality, filters.saved])

  const activeChips = useMemo(() => {
    const chips = []
    if (filters.listing_type) chips.push({ key: 'listing_type', label: formatListingType(filters.listing_type) })
    if (filters.property_type) chips.push({ key: 'property_type', label: formatPropertyType(filters.property_type) })
    if (filters.city) chips.push({ key: 'city', label: `City: ${filters.city}` })
    if (filters.locality) chips.push({ key: 'locality', label: filters.locality })
    if (filters.bhk) chips.push({ key: 'bhk', label: `${filters.bhk} BHK` })
    if (filters.min_bhk) chips.push({ key: 'min_bhk', label: `${filters.min_bhk}+ BHK` })
    if (filters.furnishing) chips.push({ key: 'furnishing', label: formatFurnishing(filters.furnishing) })
    if (filters.min_price) chips.push({ key: 'min_price', label: `Min ₹${Number(filters.min_price).toLocaleString('en-IN')}` })
    if (filters.max_price) chips.push({ key: 'max_price', label: `Max ₹${Number(filters.max_price).toLocaleString('en-IN')}` })
    if (filters.q) chips.push({ key: 'q', label: `Search: "${filters.q}"` })
    if (filters.saved) chips.push({ key: 'saved', label: 'Saved Only' })
    return chips
  }, [filters])

  const filterPanelContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="flex items-center gap-2 text-sm font-bold text-navy">
          <SlidersHorizontal className="h-4 w-4 text-teal" />
          Filters
        </span>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-dark transition hover:text-navy"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all
          </button>
        )}
      </div>

      {/* Listing Type */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Listing Type</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => updateFilters({ listing_type: '', property_type: '' })}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              !filters.listing_type
                ? 'border-navy bg-navy text-white shadow-xs'
                : 'border-border bg-card text-ink hover:border-teal'
            }`}
          >
            All
          </button>
          {LISTING_TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => updateFilters({ listing_type: item.value, property_type: '' })}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                filters.listing_type === item.value
                  ? 'border-navy bg-navy text-white shadow-xs'
                  : 'border-border bg-card text-ink hover:border-teal'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
            Property Type
          </span>
          <select
            value={filters.property_type}
            onChange={(e) => updateFilters({ property_type: e.target.value })}
            className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-ink outline-none transition focus:border-teal"
          >
            <option value="">All Property Types</option>
            {contextualPropertyTypes.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* City & Locality */}
      <div className="space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
            City
          </span>
          <select
            value={filters.city}
            onChange={(e) => updateFilters({ city: e.target.value })}
            className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-ink outline-none transition focus:border-teal"
          >
            <option value="">All Cities</option>
            {cityOptions.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
            Locality
          </span>
          <select
            value={filters.locality}
            onChange={(e) => updateFilters({ locality: e.target.value })}
            className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-ink outline-none transition focus:border-teal"
          >
            <option value="">All Localities</option>
            {localityOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* BHK */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">BHK</p>
          {(filters.listing_type === 'commercial' || filters.property_type === 'plot') && (
            <span className="text-[11px] text-muted">Residential only</span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: 'Any', bhk: '', min_bhk: '' },
            { label: '1 BHK', bhk: '1', min_bhk: '' },
            { label: '2 BHK', bhk: '2', min_bhk: '' },
            { label: '3 BHK', bhk: '3', min_bhk: '' },
            { label: '4 BHK', bhk: '4', min_bhk: '' },
            { label: '5+ BHK', bhk: '', min_bhk: '5' },
          ].map((opt) => {
            const active = filters.bhk === opt.bhk && filters.min_bhk === opt.min_bhk
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => updateFilters({ bhk: opt.bhk, min_bhk: opt.min_bhk })}
                className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-teal bg-teal/10 text-teal-dark'
                    : 'border-border bg-card text-ink hover:border-teal/50'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price Range */}
      <form onSubmit={handlePriceSubmit} className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Price Range (₹)
          </p>
          {(filters.min_price || filters.max_price) && (
            <button
              type="button"
              onClick={() => applyPricePreset({ min: '', max: '' })}
              className="text-xs font-semibold text-teal-dark transition hover:text-navy"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {budgetPresets.map((preset) => {
            const active = filters.min_price === preset.min && filters.max_price === preset.max
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPricePreset(preset)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'border-teal bg-teal/10 text-teal-dark'
                    : 'border-border bg-ivory text-ink hover:border-teal/50'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPriceDraft}
            onChange={(e) => {
              setMinPriceDraft(e.target.value)
              if (priceValidationError) setPriceValidationError('')
            }}
            placeholder="Min ₹"
            aria-label="Minimum price"
            className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
          />
          <input
            type="number"
            min="0"
            value={maxPriceDraft}
            onChange={(e) => {
              setMaxPriceDraft(e.target.value)
              if (priceValidationError) setPriceValidationError('')
            }}
            placeholder="Max ₹"
            aria-label="Maximum price"
            className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
          />
        </div>
        {priceValidationError && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {priceValidationError}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-xl border border-navy bg-card py-2 text-xs font-semibold text-navy transition hover:bg-navy hover:text-white"
        >
          Apply Price Filter
        </button>
      </form>

      {/* Furnishing */}
      <div>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
            Furnishing
          </span>
          <select
            value={filters.furnishing}
            onChange={(e) => updateFilters({ furnishing: e.target.value })}
            className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-ink outline-none transition focus:border-teal"
          >
            <option value="">Any Furnishing</option>
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Saved Properties Toggle */}
      <div className="border-t border-border pt-4">
        <button
          type="button"
          onClick={() => updateFilters({ saved: !filters.saved })}
          aria-pressed={filters.saved}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
            filters.saved
              ? 'border-teal bg-teal/10 text-teal-dark'
              : 'border-border bg-card text-ink hover:border-teal/50'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Heart className={`h-4 w-4 ${filters.saved ? 'fill-teal text-teal' : 'text-teal'}`} />
            Saved Only
          </span>
          <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs font-semibold text-navy">
            {favorites.length}
          </span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Search Heading & Keyword Bar */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
              {filters.locality || filters.city || 'Bengaluru'} · Live Catalog
            </p>
            <h1 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">{headingText}</h1>
            <p className="mt-1 text-sm text-muted">
              {loading
                ? 'Searching properties...'
                : `${totalMatching} matching ${totalMatching === 1 ? 'property' : 'properties'} found`}
            </p>
          </div>

          <form onSubmit={handleKeywordSubmit} className="flex w-full max-w-md gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2 transition focus-within:border-teal focus-within:bg-card">
              <Search className="h-4 w-4 shrink-0 text-teal" />
              <input
                type="text"
                value={keywordDraft}
                onChange={(e) => setKeywordDraft(e.target.value)}
                placeholder="Search title, locality or address..."
                aria-label="Search properties"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
              {keywordDraft && (
                <button
                  type="button"
                  onClick={() => {
                    setKeywordDraft('')
                    if (filters.q) updateFilters({ q: '' })
                  }}
                  aria-label="Clear search text"
                  className="rounded-md p-0.5 text-muted transition hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-dark"
            >
              Search
            </button>
          </form>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="text-xs font-semibold text-muted">Active filters:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateFilters({ [chip.key]: '' })}
                className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 text-xs font-medium text-teal-dark transition hover:bg-teal/20"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-auto text-xs font-semibold text-navy transition hover:text-teal-dark"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[18.5rem_minmax(0,1fr)]">
        {/* Desktop Sidebar */}
        <aside className="hidden h-fit rounded-2xl border border-border bg-card p-5 shadow-xs lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto">
          {filterPanelContent}
        </aside>

        {/* Results Column */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-navy shadow-xs transition hover:border-teal lg:hidden"
            >
              <Filter className="h-4 w-4 text-teal" />
              Filters
              {activeChips.length > 0 && (
                <span className="rounded-full bg-teal px-1.5 py-0.5 text-xs font-bold text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <p className="hidden text-sm text-muted sm:block">
              {!loading && !error && totalMatching > 0 && (
                <>
                  Page <span className="font-semibold text-ink">{filters.saved ? 1 : pagination.page}</span> of{' '}
                  <span className="font-semibold text-ink">{Math.max(1, totalPages)}</span>
                </>
              )}
            </p>

            <label className="ml-auto flex items-center gap-2 text-sm">
              <span className="text-xs font-semibold text-muted">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                aria-label="Sort properties"
                className="rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-ink outline-none transition focus:border-teal"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* States */}
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="flex h-[27rem] animate-pulse flex-col overflow-hidden rounded-2xl border border-border bg-card"
                >
                  <div className="aspect-[16/10] w-full bg-ivory" />
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="h-6 w-1/2 rounded bg-ivory" />
                    <div className="h-4 w-full rounded bg-ivory" />
                    <div className="h-4 w-2/3 rounded bg-ivory" />
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                      <div className="h-8 rounded-lg bg-ivory" />
                      <div className="h-8 rounded-lg bg-ivory" />
                      <div className="h-8 rounded-lg bg-ivory" />
                      <div className="h-8 rounded-lg bg-ivory" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-card p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
              <h2 className="mt-3 text-lg font-bold text-navy">Unable to load properties</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{error.message}</p>
              {(error.code === 'DATABASE_NOT_CONFIGURED' || error.code === 'DATABASE_UNAVAILABLE') && (
                <p className="mx-auto mt-2 max-w-lg text-xs text-muted">
                  Configure your Supabase PostgreSQL <code className="font-mono">DATABASE_URL</code> in{' '}
                  <code className="font-mono">server/.env</code> and run{' '}
                  <code className="font-mono">npm.cmd run db:setup</code>.
                </p>
              )}
              <button
                type="button"
                onClick={() => setRetryToken((t) => t + 1)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
              >
                Try Again
              </button>
            </div>
          ) : displayedProperties.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-xs">
              <Search className="mx-auto h-10 w-10 text-teal" />
              <h2 className="mt-3 text-lg font-bold text-navy">No matching properties found</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {filters.saved
                  ? 'You have no saved properties matching the current filters. Tap the heart icon on any listing to save it.'
                  : 'Try broadening your locality, BHK, or price range filters to see more listings.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-dark"
                >
                  Clear All Filters
                </button>
                <Link
                  to="/"
                  className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-navy"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {displayedProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isFavorite={isFavorite(property.id)}
                    onToggleFavorite={onToggleFavorite}
                    onContact={setContactProperty}
                  />
                ))}
              </div>

              {/* Pagination */}
              {!filters.saved && totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilters({ page: pagination.page - 1 }, false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-ink transition hover:border-teal disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => updateFilters({ page: pageNum }, false)}
                      aria-current={pageNum === pagination.page ? 'page' : undefined}
                      className={`h-9 min-w-9 rounded-xl px-3 text-sm font-semibold transition ${
                        pageNum === pagination.page
                          ? 'bg-navy text-white shadow-xs'
                          : 'border border-border bg-card text-ink hover:border-teal'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={pagination.page >= totalPages}
                    onClick={() => updateFilters({ page: pagination.page + 1 }, false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-ink transition hover:border-teal disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Property filters">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <span className="text-base font-bold text-navy">Refine Search</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-muted transition hover:bg-ivory hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {filterPanelContent}
            </div>
            <div className="flex items-center gap-2 border-t border-border bg-ivory p-4">
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-navy transition hover:border-navy"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 rounded-xl bg-teal py-2.5 text-sm font-semibold text-white transition hover:bg-teal-dark"
              >
                {loading ? 'Updating...' : `Show ${totalMatching} Results`}
              </button>
            </div>
          </div>
        </div>
      )}

      <ContactModal
        property={contactProperty}
        isOpen={Boolean(contactProperty)}
        onClose={() => setContactProperty(null)}
      />
    </div>
  )
}
