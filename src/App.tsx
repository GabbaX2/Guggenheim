import { useEffect, useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { QuickSearchDialog } from '@/components/QuickSearchDialog'
import { HomePage } from '@/pages/HomePage'
import { SedePage } from '@/pages/SedePage'
import { ClassePage } from '@/pages/ClassePage'
import { DocentiPage } from '@/pages/DocentiPage'
import { ProfiloDocentePage } from '@/pages/ProfiloDocentePage'
import { useHashRoute } from '@/lib/router'

export function App() {
  const { route, navigate } = useHashRoute()
  const [searchOpen, setSearchOpen] = useState(false)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('guggenheim-theme') === 'dark'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', darkMode)
    try {
      localStorage.setItem('guggenheim-theme', darkMode ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }, [darkMode])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        route={route}
        onOpenSearch={() => setSearchOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {route.page === 'home' && <HomePage onOpenSearch={() => setSearchOpen(true)} />}
        {route.page === 'sede' && <SedePage siteName={route.site} />}
        {route.page === 'classe' && (
          <ClassePage code={route.code} initialVariant={route.variant} />
        )}
        {route.page === 'docenti' && <DocentiPage />}
        {route.page === 'profilo' && <ProfiloDocentePage id={route.id} />}
      </main>

      <Footer />

      <QuickSearchDialog open={searchOpen} onOpenChange={setSearchOpen} onNavigate={navigate} />
    </div>
  )
}

export default App
