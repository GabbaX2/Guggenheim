import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  GraduationCap,
  MapPin,
  Search,
  Star,
  Users,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NoticeBanner } from '@/components/NoticeBanner'
import { useFavorites } from '@/lib/favorites'
import { getLessonLiveState, useLiveClock } from '@/lib/liveTime'
import { buildHash } from '@/lib/router'
import {
  CLASS_VARIANTS,
  DOCENTI,
  PORTAL_STATS,
  SITES,
  type ClassVariant,
  type DocenteProfile,
} from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface HomePageProps {
  onOpenSearch: () => void
}

export function HomePage({ onOpenSearch }: HomePageProps) {
  const {
    favoriteClasses,
    favoriteDocenti,
    hasFavorites,
    toggleClassFavorite,
    toggleDocenteFavorite,
  } = useFavorites()
  const clock = useLiveClock()

  const savedClasses = favoriteClasses
    .map((name) => CLASS_VARIANTS.find((v) => v.fullName === name))
    .filter((v): v is ClassVariant => Boolean(v))

  const savedDocenti = favoriteDocenti
    .map((id) => DOCENTI.find((d) => d.id === id))
    .filter((d): d is DocenteProfile => Boolean(d))

  return (
    <div className="space-y-12">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-xs sm:p-11">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/8 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-slate-brand/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="subtle" className="uppercase tracking-[0.14em]">
              Venezia · A.S. 2026/2027
            </Badge>
            <Badge variant="outline" className="text-muted-foreground">
              <CalendarClock className="size-3 text-primary" />
              {PORTAL_STATS.classVariants} classi e {PORTAL_STATS.docenti} docenti digitalizzati
            </Badge>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-primary sm:text-7xl">
              Portale orari.
            </h1>
            <p className="font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              Liceo Artistico Statale Michelangelo Guggenheim
            </p>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Consulta l&apos;orario giornaliero e settimanale delle classi e dei docenti, filtra per sede o
              indirizzo e trova subito aule e lezioni.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Button
              size="lg"
              onClick={onOpenSearch}
              className="w-full justify-between sm:w-auto sm:min-w-[300px]"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="size-4" />
                Cerca la tua classe o un docente…
              </span>
              <kbd className="rounded bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                ⌘K
              </kbd>
            </Button>

            <Button asChild variant="outline" size="lg">
              <a href={buildHash({ page: 'docenti' })}>
                <Users className="size-4 text-slate-brand" />
                Orari Docenti ({PORTAL_STATS.docenti})
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Favorites Section */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
              <Star className="size-3.5 fill-current" />
              Preferiti
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              Sempre a portata di mano
            </h2>
          </div>
          {hasFavorites && (
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {savedClasses.length + savedDocenti.length}{' '}
              {savedClasses.length + savedDocenti.length === 1 ? 'salvato' : 'salvati'}
            </Badge>
          )}
        </div>

        {!hasFavorites ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-border bg-card/60 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Star className="size-5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground">
                  Salva la tua classe o il tuo profilo docente
                </p>
                <p className="text-xs text-muted-foreground">
                  Tocca la stella ★ su qualsiasi classe o docente per ritrovarlo subito qui ad ogni accesso.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={onOpenSearch} className="shrink-0">
              <Search className="size-3.5" />
              Cerca ora
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedClasses.map((variant) => {
              const liveLesson = clock.todayDayName
                ? (variant.schedule[clock.todayDayName] ?? []).find(
                    (l) => getLessonLiveState(clock.todayDayName!, l.orario, clock).isLive
                  )
                : undefined

              return (
                <a
                  key={variant.fullName}
                  href={buildHash({
                    page: 'classe',
                    code: variant.code,
                    variant: variant.fullName,
                  })}
                  className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full border-t-4 border-t-amber-500 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-md">
                    <CardHeader className="p-4 pb-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="subtle" className="text-[10px] uppercase tracking-wider">
                          <GraduationCap className="size-3" />
                          Classe · {variant.site}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              toggleClassFavorite(variant.fullName)
                            }}
                            aria-label={`Rimuovi ${variant.fullName} dai preferiti`}
                            title="Rimuovi dai preferiti"
                            className="rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-500/10 cursor-pointer"
                          >
                            <Star className="size-3.5 fill-current" />
                          </button>
                          <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                        </div>
                      </div>
                      <CardTitle className="mt-1.5 text-xl font-extrabold text-foreground">
                        {variant.fullName}
                      </CardTitle>
                      <CardDescription className="truncate text-xs">
                        {variant.indirizzoLabel}
                      </CardDescription>
                    </CardHeader>
                    {liveLesson && (
                      <CardContent className="px-4 pb-4 pt-0">
                        <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                          <span className="relative flex size-1.5 shrink-0">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                          </span>
                          <span className="truncate">
                            In corso: {liveLesson.materia}
                            {liveLesson.aula ? ` (${liveLesson.aula})` : ''}
                          </span>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </a>
              )
            })}

            {savedDocenti.map((docente) => {
              const liveEntry = clock.todayDayName
                ? (docente.schedule[clock.todayDayName] ?? []).find(
                    (e) => getLessonLiveState(clock.todayDayName!, e.orario, clock).isLive
                  )
                : undefined

              return (
                <a
                  key={docente.id}
                  href={buildHash({ page: 'profilo', id: docente.id })}
                  className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full border-t-4 border-t-amber-500 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-md">
                    <CardHeader className="p-4 pb-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="slate" className="text-[10px] uppercase tracking-wider">
                          <Users className="size-3" />
                          Docente
                        </Badge>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              toggleDocenteFavorite(docente.id)
                            }}
                            aria-label={`Rimuovi ${docente.name} dai preferiti`}
                            title="Rimuovi dai preferiti"
                            className="rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-500/10 cursor-pointer"
                          >
                            <Star className="size-3.5 fill-current" />
                          </button>
                          <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                        </div>
                      </div>
                      <CardTitle className="mt-1.5 text-xl font-extrabold text-foreground">
                        {docente.name}
                      </CardTitle>
                      <CardDescription className="truncate text-xs">
                        {docente.subjects.length > 0
                          ? docente.subjects.slice(0, 2).join(', ')
                          : 'Disponibilità'}
                        {docente.sites.length > 0 ? ` · ${docente.sites.join(', ')}` : ''}
                      </CardDescription>
                    </CardHeader>
                    {liveEntry && (
                      <CardContent className="px-4 pb-4 pt-0">
                        <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                          <span className="relative flex size-1.5 shrink-0">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                          </span>
                          <span className="truncate">
                            In corso:{' '}
                            {liveEntry.tipo === 'disponibilita'
                              ? `Disponibilità (${liveEntry.sede ?? liveEntry.aula})`
                              : `${liveEntry.classe ?? liveEntry.materia}${liveEntry.aula ? ` · ${liveEntry.aula}` : ''}`}
                          </span>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </a>
              )
            })}
          </div>
        )}
      </section>

      {/* Main Directory Grid: 3 Sedi + Docenti */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-brand">
              Accesso rapido
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              Scegli sede o profilo
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SITES.map((site) => (
            <a
              key={site.name}
              href={buildHash({ page: 'sede', site: site.name })}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                className={cn(
                  'h-full overflow-hidden border-t-4 transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-md',
                  site.accent === 'crimson' ? 'border-t-primary' : 'border-t-slate-brand'
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={site.accent === 'crimson' ? 'subtle' : 'slate'}>
                      {site.classCodes.length} classi
                    </Badge>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                  <CardTitle className="mt-3 text-2xl">{site.name}</CardTitle>
                  <CardDescription>{site.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" />
                    {site.address}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {site.classCodes.slice(0, 6).map((c) => (
                      <span
                        key={c}
                        className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground/80"
                      >
                        {c}
                      </span>
                    ))}
                    {site.classCodes.length > 6 && (
                      <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                        +{site.classCodes.length - 6}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </a>
          ))}

          {/* Docenti Card */}
          <a
            href={buildHash({ page: 'docenti' })}
            className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="h-full overflow-hidden border-t-4 border-t-slate-brand transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="slate">{PORTAL_STATS.docenti} profili</Badge>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
                <CardTitle className="mt-3 text-2xl">Docenti</CardTitle>
                <CardDescription>Orari strutturati per docente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="size-3.5 shrink-0" />
                  Ricerca per cognome, materia o classe
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Orario giornaliero e settimanale completo con classi, aule e disponibilità.
                </p>
              </CardContent>
            </Card>
          </a>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: GraduationCap, label: 'Classi & Indirizzi', value: PORTAL_STATS.classVariants },
          { icon: Building2, label: 'Sedi veneziane', value: PORTAL_STATS.sites },
          { icon: Users, label: 'Profili docenti', value: PORTAL_STATS.docenti },
          { icon: MapPin, label: 'Aule mappate', value: PORTAL_STATS.rooms },
        ].map((item) => (
          <Card key={item.label} className="bg-card/70">
            <CardContent className="flex items-center gap-3.5 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <item.icon className="size-5" />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold leading-none text-foreground">
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{item.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <NoticeBanner />
    </div>
  )
}
