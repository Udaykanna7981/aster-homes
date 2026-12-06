import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import AuthModal from './components/AuthModal.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import { useFavorites } from './hooks/useFavorites.js'
import DashboardPage from './pages/DashboardPage.jsx'
import HomePage from './pages/HomePage.jsx'
import PostPropertyPage from './pages/PostPropertyPage.jsx'
import PropertiesPage from './pages/PropertiesPage.jsx'
import PropertyDetailsPage from './pages/PropertyDetailsPage.jsx'
import { formatAuthUser, supabase } from './services/supabase.js'

function ScrollToTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, search])
  return null
}

export default function App() {
  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return undefined
    }

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setUser(formatAuthUser(data?.session?.user))
        setAuthLoading(false)
      }
    }).catch(() => {
      if (active) setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(formatAuthUser(session?.user))
      setAuthLoading(false)
    })

    return () => {
      active = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-ivory text-ink">
        <Header
          favoritesCount={favorites.length}
          user={user}
          onOpenAuth={() => setAuthOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/properties"
              element={
                <PropertiesPage
                  favorites={favorites}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/properties/:id"
              element={
                <PropertyDetailsPage
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/post-property"
              element={
                <PostPropertyPage
                  user={user}
                  onOpenAuth={() => setAuthOpen(true)}
                />
              }
            />
            <Route
              path="/dashboard"
              element={
                <DashboardPage
                  user={user}
                  authLoading={authLoading}
                  onOpenAuth={() => setAuthOpen(true)}
                />
              }
            />
            <Route
              path="*"
              element={
                <HomePage
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
          </Routes>
        </main>

        <Footer />

        <AuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
        />
      </div>
    </BrowserRouter>
  )
}
