import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  GraduationCap,
  MapPin,
  Search,
  Users,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NoticeBanner } from '@/components/NoticeBanner'
import { buildHash } from '@/lib/router'
import { PORTAL_STATS, SITES } from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface HomePageProps {
  onOpenSearch: () => void
}

export function HomePage({ onOpenSearch }: HomePageProps) {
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
