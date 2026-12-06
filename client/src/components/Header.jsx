import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Building2, Heart, LayoutDashboard, Menu, PlusCircle, User, X } from 'lucide-react'

function BrandLogo({ inverted = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${
          inverted ? 'bg-teal text-white' : 'bg-navy text-white'
        }`}
        aria-hidden="true"
      >
        <Building2 className="h-5 w-5" />
      </span>
      <span className={`text-xl font-bold tracking-tight ${inverted ? 'text-white' : 'text-navy'}`}>
        ASTER <span className="text-teal">HOMES</span>
      </span>
    </span>
  )
}

export default function Header({ favoritesCount = 0, user, onOpenAuth, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const currentListingType = searchParams.get('listing_type')
  const isSavedView = location.pathname === '/properties' && searchParams.get('saved') === '1'
  const isDashboardView = location.pathname === '/dashboard'

  const navItems = [
    {
      label: 'Home',
      to: '/',
      isActive: location.pathname === '/',
    },
    {
      label: 'Buy',
      to: '/properties?listing_type=buy',
      isActive: location.pathname === '/properties' && !isSavedView && currentListingType === 'buy',
    },
    {
      label: 'Rent',
      to: '/properties?listing_type=rent',
      isActive: location.pathname === '/properties' && !isSavedView && currentListingType === 'rent',
    },
    {
      label: 'Commercial',
      to: '/properties?listing_type=commercial',
      isActive: location.pathname === '/properties' && !isSavedView && currentListingType === 'commercial',
    },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="Aster Homes home" onClick={() => setMobileOpen(false)}>
          <BrandLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              aria-current={item.isActive ? 'page' : undefined}
              className={`relative py-1 text-sm font-semibold transition ${
                item.isActive
                  ? 'text-teal-dark after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-teal'
                  : 'text-ink hover:text-teal-dark'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/properties?saved=1"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              isSavedView
                ? 'border-teal bg-teal/10 text-teal-dark'
                : 'border-border bg-card text-ink hover:border-teal hover:text-teal-dark'
            }`}
            aria-label={`Saved properties (${favoritesCount})`}
          >
            <Heart className={`h-4 w-4 ${favoritesCount > 0 || isSavedView ? 'fill-teal text-teal' : 'text-muted'}`} />
            <span>Saved</span>
            {favoritesCount > 0 && (
              <span className="rounded-full bg-teal/15 px-1.5 py-0.5 text-xs font-semibold text-teal-dark">
                {favoritesCount}
              </span>
            )}
          </Link>

          {user && (
            <Link
              to="/dashboard"
              aria-current={isDashboardView ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                isDashboardView
                  ? 'border-teal bg-teal/10 text-teal-dark'
                  : 'border-border bg-card text-navy hover:border-teal hover:text-teal-dark'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 text-teal" />
              My Dashboard
            </Link>
          )}

          <Link
            to="/post-property"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover"
          >
            <PlusCircle className="h-4 w-4 text-teal" />
            Post Property
          </Link>

          {user ? (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-ivory px-3 py-1.5">
              <User className="h-4 w-4 text-navy" />
              <span className="text-sm font-medium text-ink">{user.name}</span>
              <button
                type="button"
                onClick={onLogout}
                className="ml-1 text-xs font-semibold text-muted transition hover:text-navy"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy/25 bg-card px-4 py-2 text-sm font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white"
            >
              <User className="h-4 w-4 text-teal" />
              Login / Sign Up
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-ink transition hover:border-teal lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5 text-navy" /> : <Menu className="h-5 w-5 text-navy" />}
          <span>Menu</span>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  item.isActive
                    ? 'bg-teal/10 text-teal-dark'
                    : 'text-ink hover:bg-ivory'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/properties?saved=1"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isSavedView ? 'bg-teal/10 text-teal-dark' : 'text-ink hover:bg-ivory'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Heart className={`h-4 w-4 ${favoritesCount > 0 ? 'fill-teal text-teal' : 'text-teal'}`} />
                Saved Properties
              </span>
              <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs font-semibold text-navy">
                {favoritesCount}
              </span>
            </Link>
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isDashboardView ? 'bg-teal/10 text-teal-dark' : 'text-ink hover:bg-ivory'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 text-teal" />
                My Dashboard
              </Link>
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4">
            <Link
              to="/post-property"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
            >
              <PlusCircle className="h-4 w-4 text-teal" />
              Post Property
            </Link>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  onLogout()
                  setMobileOpen(false)
                }}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-navy"
              >
                Signed in as {user.name} · Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth()
                  setMobileOpen(false)
                }}
                className="rounded-xl border border-navy px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export { BrandLogo }
