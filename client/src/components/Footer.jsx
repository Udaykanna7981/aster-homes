import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail } from 'lucide-react'
import { BrandLogo } from './Header.jsx'
import { BENGALURU_LOCALITIES } from '../utils/formatters.js'

export default function Footer() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="inline-block">
              <BrandLogo inverted />
            </Link>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              An independent real-estate discovery platform built for transparent rental, purchase, and commercial property search across Bengaluru.
            </p>
            <p className="mt-3 inline-block rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1.5 text-xs text-slate-200">
              Demonstration dataset: Seeded properties and contacts are sample records for preview purposes.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/properties?listing_type=rent" className="transition hover:text-teal">Homes for Rent</Link></li>
              <li><Link to="/properties?listing_type=buy" className="transition hover:text-teal">Homes for Sale</Link></li>
              <li><Link to="/properties?listing_type=commercial" className="transition hover:text-teal">Commercial Spaces</Link></li>
              <li><Link to="/properties?listing_type=rent&property_type=pg_hostel" className="transition hover:text-teal">PG &amp; Hostels</Link></li>
              <li><Link to="/post-property" className="transition hover:text-teal">Post a Property</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Bengaluru Localities</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {BENGALURU_LOCALITIES.slice(0, 8).map((locality) => (
                <li key={locality}>
                  <Link
                    to={`/properties?city=Bengaluru&locality=${encodeURIComponent(locality)}`}
                    className="transition hover:text-teal"
                  >
                    {locality}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Contact Desk</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>Indiranagar &amp; HSR Layout, Bengaluru, Karnataka</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal" />
                <span>+91 98000 00000 (Sample Desk)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal" />
                <a href="mailto:hello@asterhomes.example" className="transition hover:text-teal">
                  hello@asterhomes.example
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© {new Date().getFullYear()} Aster Homes. Built as an independent full-stack real-estate platform.</p>
          <p>Powered by React, Express &amp; PostgreSQL</p>
        </div>
      </div>
    </footer>
  )
}
