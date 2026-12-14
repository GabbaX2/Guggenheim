import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'guggenheim-favorites-v1'

export interface FavoritesState {
  classes: string[]
  docenti: string[]
}

const EMPTY: FavoritesState = { classes: [], docenti: [] }

type Listener = (state: FavoritesState) => void
const listeners = new Set<Listener>()

function readStorage(): FavoritesState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<FavoritesState>
    return {
      classes: Array.isArray(parsed.classes)
        ? parsed.classes.filter((x): x is string => typeof x === 'string')
        : [],
      docenti: Array.isArray(parsed.docenti)
        ? parsed.docenti.filter((x): x is string => typeof x === 'string')
        : [],
    }
  } catch {
    return EMPTY
  }
}

let currentState: FavoritesState = readStorage()

function commit(next: FavoritesState) {
  currentState = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota or private-mode errors
  }
  for (const listener of listeners) {
    listener(next)
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      currentState = readStorage()
      for (const listener of listeners) {
        listener(currentState)
      }
    }
  })
}

export function useFavorites() {
  const [state, setState] = useState<FavoritesState>(() => currentState)

  useEffect(() => {
    setState(currentState)
    listeners.add(setState)
    return () => {
      listeners.delete(setState)
    }
  }, [])

  const isClassFavorite = useCallback(
    (fullName: string) => state.classes.includes(fullName),
    [state.classes]
  )

  const isDocenteFavorite = useCallback(
    (id: string) => state.docenti.includes(id),
    [state.docenti]
  )

  const toggleClassFavorite = useCallback((fullName: string) => {
    const exists = currentState.classes.includes(fullName)
    const classes = exists
      ? currentState.classes.filter((c) => c !== fullName)
      : [fullName, ...currentState.classes]
    commit({ ...currentState, classes })
  }, [])

  const toggleDocenteFavorite = useCallback((id: string) => {
    const exists = currentState.docenti.includes(id)
    const docenti = exists
      ? currentState.docenti.filter((d) => d !== id)
      : [id, ...currentState.docenti]
    commit({ ...currentState, docenti })
  }, [])

  return {
    favoriteClasses: state.classes,
    favoriteDocenti: state.docenti,
    hasFavorites: state.classes.length > 0 || state.docenti.length > 0,
    isClassFavorite,
    isDocenteFavorite,
    toggleClassFavorite,
    toggleDocenteFavorite,
  }
}
