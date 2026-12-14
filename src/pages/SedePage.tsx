import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowUpRight, MapPin, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFavorites } from '@/lib/favorites'
import { buildHash } from '@/lib/router'
import { CLASS_GROUPS, SITES, getSiteByName, getWeeklyStats } from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface SedePageProps {
  siteName: string
}

export function SedePage({ siteName }: SedePageProps) {
  const site = getSiteByName(siteName)
  const [yearFilter, setYearFilter] = useState<string>('all')
  const { isClassFavorite, toggleClassFavorite } = useFavorites()

  const siteGroups = useMemo(
    () => (site ? CLASS_GROUPS.filter((g) => g.site === site.name) : []),
    [site]
  )

  const filtered = useMemo(() => {
    if (yearFilter === 'all') return siteGroups
    return siteGroups.filter((g) => String(g.year) === yearFilter)
  }, [siteGroups, yearFilter])

  if (!site) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="font-display text-3xl font-extrabold text-foreground">Sede non trovata</h1>
        <Button asChild variant="outline">
          <a href={buildHash({ page: 'home' })}>
            <ArrowLeft className="size-4" />
            Torna alla home
          </a>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb + Site switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <a href={buildHash({ page: 'home' })}>
            <ArrowLeft className="size-4" />
            Home
          </a>
        </Button>

        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card p-1">
          {SITES.map((s) => (
            <a
              key={s.name}
              href={buildHash({ page: 'sede', site: s.name })}
              onClick={() => setYearFilter('all')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                s.name === site.name
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {s.name}
            </a>
          ))}
        </div>
      </div>

      {/* Site Header */}
      <section className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="subtle" className="uppercase tracking-[0.12em]">
            {site.subtitle}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <MapPin className="size-3.5 text-primary" />
            {site.address}
          </span>
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-primary sm:text-6xl">
          Sede {site.name}
        </h1>
        <p className="text-base text-muted-foreground">
          Seleziona la tua classe per consultare l&apos;orario giornaliero e settimanale (
          {siteGroups.length} classi disponibili).
        </p>
      </section>

      {/* Year Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={yearFilter} onValueChange={setYearFilter}>
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="all">Tutte ({siteGroups.length})</TabsTrigger>
            {['1', '2', '3', '4', '5'].map((yr) => {
              const count = siteGroups.filter((g) => String(g.year) === yr).length
              if (count === 0) return null
              return (
                <TabsTrigger key={yr} value={yr}>
                  {yr}° anno
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((group) => {
          const primaryVariant = group.variants[0]
          const stats = getWeeklyStats(primaryVariant.schedule)
          const hasMultiple = group.variants.length > 1
          const favVariant = group.variants.find((v) => isClassFavorite(v.fullName))
          const isFav = Boolean(favVariant)

          return (
            <a
              key={group.code}
              href={buildHash({ page: 'classe', code: group.code })}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                className={cn(
                  'h-full border-t-4 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-t-primary group-hover:shadow-md',
                  isFav ? 'border-t-amber-500' : 'border-t-primary/80'
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      {group.year}° Anno · {group.site}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleClassFavorite(favVariant ? favVariant.fullName : primaryVariant.fullName)
                        }}
                        aria-label={
                          isFav
                            ? `Rimuovi ${favVariant?.fullName ?? group.code} dai preferiti`
                            : `Aggiungi ${primaryVariant.fullName} ai preferiti`
                        }
                        title={isFav ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
                        className={cn(
                          'rounded-md p-1 transition-colors cursor-pointer',
                          isFav
                            ? 'text-amber-500 hover:bg-amber-500/10'
                            : 'text-muted-foreground/60 hover:bg-muted hover:text-amber-500'
                        )}
                      >
                        <Star className={cn('size-4', isFav && 'fill-current')} />
                      </button>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </div>
                  </div>
                  <CardTitle className="mt-1 text-3xl font-extrabold text-foreground">
                    {group.code}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {group.variants.map((v) => (
                      <Badge key={v.fullName} variant={hasMultiple ? 'subtle' : 'secondary'}>
                        {v.indirizzoCode ? `${v.indirizzoCode} · ${v.indirizzoLabel}` : v.indirizzoLabel}
                      </Badge>
                    ))}
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {stats.subjectCount} materie · {stats.rientri}{' '}
                    {stats.rientri === 1 ? 'rientro pomeridiano' : 'rientri pomeridiani'}
                  </p>
                </CardContent>
              </Card>
            </a>
          )
        })}
      </div>
    </div>
  )
}
