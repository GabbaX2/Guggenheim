import { Search, Moon, Sun, GraduationCap, Users, Building2 } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { Button } from '@/components/ui/button'
import { buildHash, type Route } from '@/lib/router'
import { cn } from '@/lib/utils'

interface NavbarProps {
  route: Route
  onOpenSearch: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function Navbar({ route, onOpenSearch, darkMode, onToggleDarkMode }: NavbarProps) {
  const isHome = route.page === 'home'
  const isDocenti = route.page === 'docenti' || route.page === 'profilo'
  const isSede = route.page === 'sede' || route.page === 'classe'

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href={buildHash({ page: 'home' })}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Torna alla home del Portale Orari Guggenheim"
        >
          <BrandLogo />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigazione principale">
          <a
            href={buildHash({ page: 'home' })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isHome
                ? 'bg-accent text-accent-foreground font-semibold'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <GraduationCap className="size-4" />
            Home
          </a>
          <a
            href={buildHash({ page: 'sede', site: 'Carmini' })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isSede
                ? 'bg-accent text-accent-foreground font-semibold'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Building2 className="size-4" />
            Sedi & Classi
          </a>
          <a
            href={buildHash({ page: 'docenti' })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isDocenti
                ? 'bg-accent text-accent-foreground font-semibold'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Users className="size-4" />
            Docenti
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenSearch}
            className="h-9 gap-2 px-3 text-muted-foreground hover:text-foreground"
            aria-label="Apri ricerca rapida"
          >
            <Search className="size-4" />
            <span className="hidden sm:inline">Cerca classe o docente…</span>
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
              ⌘K
            </kbd>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
            title={darkMode ? 'Tema chiaro' : 'Tema scuro'}
          >
            {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <div className="flex items-center justify-around border-t border-border/60 bg-card/90 px-2 py-1.5 md:hidden">
        <a
          href={buildHash({ page: 'home' })}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-colors',
            isHome ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
          )}
        >
          <GraduationCap className="size-3.5" />
          Home
        </a>
        <a
          href={buildHash({ page: 'sede', site: 'Carmini' })}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-colors',
            isSede ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
          )}
        >
          <Building2 className="size-3.5" />
          Classi
        </a>
        <a
          href={buildHash({ page: 'docenti' })}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-colors',
            isDocenti ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
          )}
        >
          <Users className="size-3.5" />
          Docenti
        </a>
      </div>
    </header>
  )
}
