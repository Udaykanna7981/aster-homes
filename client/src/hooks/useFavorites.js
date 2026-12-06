import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'aster_homes_favorites'

function readStoredFavorites() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readStoredFavorites)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // Ignore storage quota errors in restricted browser modes
    }
  }, [favorites])

  const isFavorite = useCallback(
    (id) => favorites.includes(String(id)),
    [favorites],
  )

  const toggleFavorite = useCallback((id) => {
    const normalized = String(id)
    setFavorites((prev) =>
      prev.includes(normalized)
        ? prev.filter((item) => item !== normalized)
        : [...prev, normalized],
    )
  }, [])

  return { favorites, isFavorite, toggleFavorite }
}
