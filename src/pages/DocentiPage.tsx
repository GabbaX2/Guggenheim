import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Search, Star, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NoticeBanner } from '@/components/NoticeBanner'
import { useFavorites } from '@/lib/favorites'
import { buildHash } from '@/lib/router'
import { DOCENTI } from '@/lib/schedule'
import { cn } from '@/lib/utils'

export function DocentiPage() {
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState<string>('ALL')
  const [subject, setSubject] = useState<string>('ALL')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const { favoriteDocenti, isDocenteFavorite, toggleDocenteFavorite } = useFavorites()

  const letters = useMemo(() => {
    const set = new Set<string>()
    for (const d of DOCENTI) {
      const ch = d.name.trim()[0]?.toUpperCase()
      if (ch) set.add(ch)
    }
    return [...set].sort()
  }, [])

  const subjects = useMemo(() => {
    const counts = new Map<string, number>()
    for (const d of DOCENTI) {
      for (const s of d.subjects) {
        counts.set(s, (counts.get(s) ?? 0) + 1)
      }
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'it'))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DOCENTI.filter((d) => {
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.subjects.some((s) => s.toLowerCase().includes(q)) ||
        d.classes.some((c) => c.toLowerCase().includes(q))
      const matchesLetter = letter === 'ALL' || d.name.trim().toUpperCase().startsWith(letter)
      const matchesSubject = subject === 'ALL' || d.subjects.includes(subject)
      const matchesFav = !onlyFavorites || isDocenteFavorite(d.id)
      return matchesQuery && matchesLetter && matchesSubject && matchesFav
    })
  }, [query, letter, subject, onlyFavorites, isDocenteFavorite])

  const hasActiveFilters =
    query.trim().length > 0 || letter !== 'ALL' || subject !== 'ALL' || onlyFavorites

  const resetFilters = () => {
    setQuery('')
    setLetter('ALL')
    setSubject('ALL')
    setOnlyFavorites(false)
  }

  return (
    <div className="space-y-7">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <a href={buildHash({ page: 'home' })}>
            <ArrowLeft className="size-4" />
            Home
          </a>
        </Button>
      </div>

      <section className="space-y-2 border-b border-border pb-6">
        <Badge variant="slate" className="uppercase tracking-[0.12em]">
          Elenco completo · {DOCENTI.length} docenti
        </Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-primary sm:text-6xl">
          Docenti
        </h1>
        <p className="text-base text-muted-foreground">
          Cerca per cognome, materia o classe, oppure filtra per iniziale per consultare l&apos;orario settimanale del docente.
        </p>
      </section>

      <NoticeBanner compact />

      {/* Search, Subject & Alphabetical Filter */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (e.target.value) setLetter('ALL')
                }}
                placeholder="Cerca per cognome, materia o classe…"
                className="pl-10 pr-9"
                aria-label="Cerca docente per cognome, materia o classe"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                  aria-label="Pulisci ricerca"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="w-full sm:w-64">
              <Select
                value={subject}
                onValueChange={(val) => {
                  setSubject(val)
                  if (val !== 'ALL') setLetter('ALL')
                }}
              >
                <SelectTrigger aria-label="Filtra per materia insegnata">
                  <div className="flex items-center gap-2 truncate">
                    <BookOpen className="size-4 shrink-0 text-primary" />
                    <SelectValue placeholder="Tutte le materie" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tutte le materie ({subjects.length})</SelectItem>
                  {subjects.map(([subj, count]) => (
                    <SelectItem key={subj} value={subj}>
                      {subj} ({count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-7 px-2 text-xs text-muted-foreground"
              >
                <X className="size-3.5" />
                Azzera
              </Button>
            )}
            <Badge variant="outline" className="px-3 py-1 text-xs">
              {filtered.length} {filtered.length === 1 ? 'risultato' : 'risultati'}
            </Badge>
          </div>
        </div>

        {/* Alphabet bar */}
        <div className="flex flex-wrap gap-1">
          {favoriteDocenti.length > 0 && (
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                onlyFavorites
                  ? 'border-amber-500 bg-amber-500 text-amber-950'
                  : 'border-amber-500/40 bg-amber-50/60 text-amber-900 hover:bg-amber-100/80 dark:bg-amber-950/30 dark:text-amber-200'
              )}
            >
              <Star className={cn('size-3', onlyFavorites && 'fill-current')} />
              Preferiti ({favoriteDocenti.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setLetter('ALL')}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
              letter === 'ALL'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
            )}
          >
            Tutti
          </button>
          {letters.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setLetter(ch)}
              className={cn(
                'min-w-[30px] rounded-lg border px-2 py-1 text-xs font-semibold transition-colors cursor-pointer',
                letter === ch
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
              )}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Teachers Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 py-14 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            Nessun docente trovato per i filtri selezionati.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={resetFilters}
          >
            Reimposta filtri
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((docente) => {
            const isFav = isDocenteFavorite(docente.id)
            return (
              <a
                key={docente.id}
                href={buildHash({ page: 'profilo', id: docente.id })}
                className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card
                  className={cn(
                    'h-full border-t-4 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-t-primary group-hover:shadow-md',
                    isFav ? 'border-t-amber-500' : 'border-t-slate-brand/70'
                  )}
                >
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        {docente.sites.length > 0 ? docente.sites.join(' · ') : 'Docente'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            toggleDocenteFavorite(docente.id)
                          }}
                          aria-label={
                            isFav
                              ? `Rimuovi ${docente.name} dai preferiti`
                              : `Aggiungi ${docente.name} ai preferiti`
                          }
                          title={isFav ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
                          className={cn(
                            'rounded-md p-1 transition-colors cursor-pointer',
                            isFav
                              ? 'text-amber-500 hover:bg-amber-500/10'
                              : 'text-muted-foreground/60 hover:bg-muted hover:text-amber-500'
                          )}
                        >
                          <Star className={cn('size-3.5', isFav && 'fill-current')} />
                        </button>
                        <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                      </div>
                    </div>
                    <CardTitle className="mt-1.5 text-lg font-bold text-foreground">
                      {docente.name}
                    </CardTitle>
                    <p className="truncate text-xs text-muted-foreground">
                      {docente.subjects.length > 0
                        ? docente.subjects.slice(0, 2).join(', ')
                        : 'Disponibilità'}
                      {docente.classes.length > 0 ? ` · ${docente.classes.length} classi` : ''}
                    </p>
                  </CardHeader>
                </Card>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
