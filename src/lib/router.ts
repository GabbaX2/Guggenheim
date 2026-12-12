import { useEffect, useState, useCallback } from 'react'

export type Route =
  | { page: 'home' }
  | { page: 'sede'; site: string }
  | { page: 'classe'; code: string; variant?: string }
  | { page: 'docenti' }
  | { page: 'profilo'; id: string }

export function parseHash(hash: string): Route {
  const clean = decodeURIComponent(hash.replace(/^#\/?/, '')).trim()
  if (!clean) return { page: 'home' }

  const [section, param, extra] = clean.split('/')
  if (section === 'sede' && param) {
    return { page: 'sede', site: param }
  }
  if (section === 'classe' && param) {
    return { page: 'classe', code: param, variant: extra || undefined }
  }
  if (section === 'docenti') {
    return { page: 'docenti' }
  }
  if ((section === 'profilo' || section === 'docente') && param) {
    return { page: 'profilo', id: param }
  }
  return { page: 'home' }
}

export function buildHash(route: Route): string {
  switch (route.page) {
    case 'home':
      return '#/'
    case 'sede':
      return `#/sede/${encodeURIComponent(route.site)}`
    case 'classe':
      return route.variant
        ? `#/classe/${encodeURIComponent(route.code)}/${encodeURIComponent(route.variant)}`
        : `#/classe/${encodeURIComponent(route.code)}`
    case 'docenti':
      return '#/docenti'
    case 'profilo':
      return `#/profilo/${encodeURIComponent(route.id)}`
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((next: Route) => {
    const targetHash = buildHash(next)
    if (window.location.hash === targetHash) {
      setRoute(next)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.location.hash = targetHash
    }
  }, [])

  return { route, navigate }
}
