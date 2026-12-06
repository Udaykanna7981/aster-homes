export const LISTING_TYPES = [
  { value: 'rent', label: 'Rent' },
  { value: 'buy', label: 'Buy' },
  { value: 'commercial', label: 'Commercial' },
]

export const HERO_PROPERTY_TYPES = {
  rent: [
    { value: 'full_house', label: 'Full House' },
    { value: 'pg_hostel', label: 'PG / Hostel' },
    { value: 'flatmates', label: 'Flatmates' },
  ],
  buy: [
    { value: 'apartment', label: 'Apartments' },
    { value: 'independent_house', label: 'Independent Houses' },
    { value: 'villa', label: 'Villas' },
    { value: 'plot', label: 'Plots' },
  ],
  commercial: [
    { value: 'office', label: 'Office Space' },
    { value: 'shop', label: 'Shops' },
    { value: 'commercial_building', label: 'Commercial Buildings' },
  ],
}

export const ALL_PROPERTY_TYPES = [
  { value: 'full_house', label: 'Full House' },
  { value: 'pg_hostel', label: 'PG / Hostel' },
  { value: 'flatmates', label: 'Flatmates' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'independent_house', label: 'Independent Houses' },
  { value: 'villa', label: 'Villas' },
  { value: 'plot', label: 'Plots' },
  { value: 'office', label: 'Office Space' },
  { value: 'shop', label: 'Shops' },
  { value: 'commercial_building', label: 'Commercial Buildings' },
]

export const FURNISHING_OPTIONS = [
  { value: 'fully_furnished', label: 'Fully Furnished' },
  { value: 'semi_furnished', label: 'Semi-Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' },
]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'area_asc', label: 'Area: Low to High' },
  { value: 'area_desc', label: 'Area: High to Low' },
]

export const BENGALURU_LOCALITIES = [
  'Whitefield',
  'HSR Layout',
  'Indiranagar',
  'Koramangala',
  'Electronic City',
  'Bellandur',
  'Sarjapur Road',
  'Marathahalli',
  'BTM Layout',
  'Hebbal',
]

const PROPERTY_TYPE_LABELS = {
  full_house: 'Full House',
  pg_hostel: 'PG / Hostel',
  flatmates: 'Flatmates',
  apartment: 'Apartment',
  independent_house: 'Independent House',
  villa: 'Villa',
  plot: 'Plot',
  office: 'Office Space',
  shop: 'Shop',
  commercial_building: 'Commercial Building',
}

const LISTING_TYPE_LABELS = {
  rent: 'Rent',
  buy: 'Buy',
  commercial: 'Commercial',
}

const FURNISHING_LABELS = {
  fully_furnished: 'Fully Furnished',
  semi_furnished: 'Semi-Furnished',
  unfurnished: 'Unfurnished',
  not_applicable: 'Not Applicable',
}

export function formatPropertyType(value) {
  return PROPERTY_TYPE_LABELS[value] ?? value ?? 'Property'
}

export function formatListingType(value) {
  return LISTING_TYPE_LABELS[value] ?? value ?? ''
}

export function formatFurnishing(value) {
  return FURNISHING_LABELS[value] ?? value ?? 'Not specified'
}

export function formatPrice(rawPrice, listingType) {
  const amount = Number(rawPrice)
  if (!Number.isFinite(amount)) return 'Price on request'

  if (listingType === 'buy') {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1).replace(/\.0$/, '')} L`
    }
    return `₹${amount.toLocaleString('en-IN')}`
  }

  return `₹${amount.toLocaleString('en-IN')}/mo`
}

export function formatPricePerSqft(rawPrice, areaSqft, listingType) {
  const amount = Number(rawPrice)
  const area = Number(areaSqft)
  if (!Number.isFinite(amount) || !Number.isFinite(area) || area <= 0) return null
  const perSqft = Math.round(amount / area)
  return listingType === 'buy'
    ? `₹${perSqft.toLocaleString('en-IN')} / sq.ft`
    : `₹${perSqft.toLocaleString('en-IN')} / sq.ft per mo`
}

export function formatAvailableFrom(dateValue) {
  if (!dateValue) return 'Immediate'
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return 'Immediate'

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (parsed <= today) return 'Immediate'

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function isValidPhoneNumber(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length < 7 || trimmed.length > 25) return false
  if (!/^\+?[0-9\s\-().]{7,25}$/.test(trimmed)) return false
  const digits = trimmed.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}
