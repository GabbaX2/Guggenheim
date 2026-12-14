import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  Coffee,
  GraduationCap,
  LayoutGrid,
  MapPin,
  ShieldCheck,
  Utensils,
} from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { buildHash } from '@/lib/router'
import { getLessonLiveState, useLiveClock, type LiveClock } from '@/lib/liveTime'
import {
  DAYS,
  DAY_SHORT,
  formatDuration,
  getBreakBeforeLesson,
  getClassCodeFromLabel,
  getDocenteWeeklyStats,
  getSubjectStyle,
  getTodayDayIndex,
  parseTimeRange,
  type DayName,
  type DocenteEntry,
  type DocenteProfile,
} from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface DocenteScheduleBoardProps {
  docente: DocenteProfile
}

function DocenteEntryCard({
  entry,
  day,
  clock,
  compact = false,
}: {
  entry: DocenteEntry
  day: DayName
  clock: LiveClock
  compact?: boolean
}) {
  const { start, end, minutes } = parseTimeRange(entry.orario)
  const isDisp = entry.tipo === 'disponibilita'
  const live = getLessonLiveState(day, entry.orario, clock)
  const style = isDisp
    ? {
        stripe: 'bg-amber-500/80',
        pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900/60',
      }
    : getSubjectStyle(entry.materia)

  const classCode = entry.classe ? getClassCodeFromLabel(entry.classe) : null

  return (
    <article
      className={cn(
        'group relative flex items-stretch gap-3 overflow-hidden rounded-xl border transition-all',
        live.isLive
          ? 'border-primary bg-primary/[0.06] ring-1 ring-primary/25 shadow-sm dark:bg-primary/[0.12]'
          : isDisp
            ? 'border-dashed border-amber-500/45 bg-amber-50/40 dark:bg-amber-950/15'
            : 'border-border/90 bg-card hover:border-primary/35 hover:shadow-sm',
        compact ? 'p-2.5' : 'p-4'
      )}
    >
      <div
        className={cn(
          'flex shrink-0 flex-col justify-center text-right font-mono tabular-nums',
          compact ? 'w-11 text-[11px]' : 'w-14 text-xs'
        )}
      >
        <span className={cn('font-bold', live.isLive ? 'text-primary' : 'text-foreground')}>
          {start}
        </span>
        <span className="text-muted-foreground">{end}</span>
      </div>

      <div
        className={cn('w-1 shrink-0 rounded-full', live.isLive ? 'bg-primary' : style.stripe)}
        aria-hidden="true"
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h4
            className={cn(
              'font-display font-bold leading-snug text-foreground',
              compact ? 'text-xs' : 'text-base'
            )}
          >
            {isDisp ? `Disponibilità (${entry.sede ?? entry.aula})` : entry.materia}
          </h4>
          <div className="flex shrink-0 items-center gap-1.5">
            {live.isLive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-xs">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-foreground opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-primary-foreground" />
                </span>
                In corso
                {!compact && live.remainingMinutes > 0 ? ` · -${live.remainingMinutes} min` : ''}
              </span>
            )}
            {!compact && minutes > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                <Clock className="size-3" />
                {formatDuration(minutes)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isDisp && entry.classe && classCode && (
            <a
              href={buildHash({ page: 'classe', code: classCode })}
              className="inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
              title={`Apri orario classe ${entry.classe}`}
            >
              <Badge
                variant="subtle"
                className={cn(
                  'font-semibold transition-colors hover:bg-primary hover:text-primary-foreground',
                  compact ? 'px-1.5 py-0 text-[10px]' : 'text-[11px]'
                )}
              >
                <GraduationCap className={compact ? 'size-2.5' : 'size-3'} />
                {entry.classe}
              </Badge>
            </a>
          )}

          {isDisp ? (
            <Badge
              variant="outline"
              className={cn(
                'border-amber-500/40 font-mono text-amber-800 dark:text-amber-300',
                compact ? 'px-1.5 py-0 text-[10px]' : 'text-[11px]'
              )}
            >
              <ShieldCheck className={compact ? 'size-2.5' : 'size-3'} />
              {entry.aula}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className={cn('font-mono', compact ? 'px-1.5 py-0 text-[10px]' : 'text-[11px]')}
            >
              <MapPin className={cn('text-primary', compact ? 'size-2.5' : 'size-3')} />
              {entry.aula || 'Da verificare'}
            </Badge>
          )}
        </div>
      </div>

      {live.isLive && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-primary/15"
          aria-hidden="true"
        >
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${live.progress}%` }}
          />
        </div>
      )}
    </article>
  )
}

function DocenteDayTimeline({
  day,
  entries,
  clock,
  compact = false,
}: {
  day: DayName
  entries: DocenteEntry[]
  clock: LiveClock
  compact?: boolean
}) {
  if (!entries.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        Nessuna lezione o disponibilità per {day}.
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', compact ? 'gap-2' : 'gap-2.5')}>
      {entries.map((entry, idx) => {
        const marker = getBreakBeforeLesson(day, entries, idx)
        return (
          <div
            key={`${day}-${entry.orario}-${entry.materia}-${entry.classe ?? entry.aula}-${idx}`}
            className="flex flex-col gap-2"
          >
            {marker && marker.type === 'break' && (
              <div
                className={cn(
                  'flex items-center gap-2 text-muted-foreground',
                  compact ? 'my-0.5 text-[10px]' : 'my-1 text-xs'
                )}
              >
                <span className="h-px flex-1 bg-border" />
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Coffee className={compact ? 'size-3' : 'size-3.5'} />
                  {compact ? marker.label : `${marker.time} · ${marker.label}`}
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>
            )}

            {marker && marker.type === 'lunch' && (
              <div
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-brand/35 bg-secondary/70 font-semibold text-secondary-foreground',
                  compact ? 'my-0.5 px-2 py-1.5 text-[10px]' : 'my-1 px-3 py-2 text-xs'
                )}
              >
                <Utensils className={compact ? 'size-3' : 'size-3.5'} />
                <span>
                  {marker.time} · {marker.label}
                </span>
              </div>
            )}

            <DocenteEntryCard entry={entry} day={day} clock={clock} compact={compact} />
          </div>
        )
      })}
    </div>
  )
}

export function DocenteScheduleBoard({ docente }: DocenteScheduleBoardProps) {
  const [viewMode, setViewMode] = useState<'day' | 'week'>('week')
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const today = getTodayDayIndex()
    if ((docente.schedule[DAYS[today]] ?? []).length > 0) return today
    const firstActive = DAYS.findIndex((d) => (docente.schedule[d] ?? []).length > 0)
    return firstActive >= 0 ? firstActive : 0
  })
  const clock = useLiveClock()

  const stats = useMemo(() => getDocenteWeeklyStats(docente.schedule), [docente.schedule])
  const currentDayName = DAYS[selectedDay]
  const currentEntries = docente.schedule[currentDayName] ?? []

  const classSummary = useMemo(() => {
    const counts = new Map<string, { minutes: number; subjects: Set<string> }>()
    for (const day of DAYS) {
      for (const e of docente.schedule[day] ?? []) {
        if (e.tipo !== 'lezione' || !e.classe) continue
        const { minutes } = parseTimeRange(e.orario)
        const prev = counts.get(e.classe) ?? { minutes: 0, subjects: new Set<string>() }
        prev.minutes += minutes
        prev.subjects.add(e.materia)
        counts.set(e.classe, prev)
      }
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [docente.schedule])

  return (
    <div className="space-y-6">
      {/* Quick overview metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Classi
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.classCount}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Blocchi lezione
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.lessonBlocks}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Giorni attivi
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-primary">
              {stats.activeDays} / 5
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {stats.dispBlocks > 0 ? 'Disponibilità' : 'Rientri pom.'}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.dispBlocks > 0 ? stats.dispBlocks : stats.rientri}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Schedule Container */}
      <Card className="overflow-hidden border-border bg-secondary/35 shadow-sm">
        <CardContent className="space-y-5 p-4 sm:p-6">
          {/* Controls bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              value={viewMode}
              onValueChange={(val) => setViewMode(val as 'day' | 'week')}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full grid-cols-2 sm:w-[240px]">
                <TabsTrigger value="week">
                  <LayoutGrid className="size-4" />
                  Settimana
                </TabsTrigger>
                <TabsTrigger value="day">
                  <CalendarDays className="size-4" />
                  Giorno
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {docente.sites.map((site) => (
                <Badge key={site} variant="outline">
                  Sede {site}
                </Badge>
              ))}
            </div>
          </div>

          {/* Day selector pills when in daily mode */}
          {viewMode === 'day' && (
            <div className="space-y-4">
              <div
                className="grid grid-cols-5 gap-1.5 sm:gap-2"
                role="tablist"
                aria-label="Seleziona giorno della settimana"
              >
                {DAYS.map((day, idx) => {
                  const active = selectedDay === idx
                  const isToday = clock.todayDayName === day
                  const count = docente.schedule[day]?.length ?? 0
                  const hasRientro =
                    day !== 'Venerdì' &&
                    (docente.schedule[day] ?? []).some((e) => parseTimeRange(e.orario).start >= '13:45')
                  return (
                    <button
                      key={day}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedDay(idx)}
                      className={cn(
                        'relative flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer',
                        active
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : isToday
                            ? 'border-primary/50 bg-primary/[0.04] text-foreground hover:border-primary hover:bg-accent/50'
                            : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/50'
                      )}
                    >
                      <span className="inline-flex items-center gap-1 text-xs font-bold sm:text-sm">
                        <span className="sm:hidden">{DAY_SHORT[day]}</span>
                        <span className="hidden sm:inline">{day}</span>
                        {isToday && (
                          <span
                            className={cn(
                              'size-1.5 rounded-full',
                              active ? 'bg-primary-foreground' : 'bg-primary'
                            )}
                            title="Oggi"
                          />
                        )}
                      </span>
                      <span
                        className={cn(
                          'mt-0.5 text-[10px] font-medium',
                          active ? 'text-primary-foreground/85' : 'text-muted-foreground'
                        )}
                      >
                        {count === 0 ? 'Libero' : hasRientro ? 'Rientro' : `${count} blocchi`}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-2xl font-extrabold text-foreground">
                    {currentDayName}
                  </h3>
                  {clock.todayDayName === currentDayName && (
                    <Badge variant="subtle" className="text-[11px]">
                      Oggi
                    </Badge>
                  )}
                </div>
                {currentEntries.length > 0 && (
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {parseTimeRange(currentEntries[0].orario).start} –{' '}
                    {parseTimeRange(currentEntries[currentEntries.length - 1].orario).end}
                  </span>
                )}
              </div>

              <DocenteDayTimeline day={currentDayName} entries={currentEntries} clock={clock} />
            </div>
          )}

          {/* 5-day Weekly Grid */}
          {viewMode === 'week' && (
            <div className="-mx-2 overflow-x-auto px-2 pb-2">
              <div className="grid min-w-[980px] grid-cols-5 gap-3">
                {DAYS.map((day) => {
                  const dayEntries = docente.schedule[day] ?? []
                  const isToday = clock.todayDayName === day
                  const hasRientro =
                    day !== 'Venerdì' &&
                    dayEntries.some((e) => parseTimeRange(e.orario).start >= '13:45')
                  return (
                    <section
                      key={day}
                      className={cn(
                        'flex flex-col gap-2.5 rounded-xl border p-3',
                        isToday
                          ? 'border-primary/45 bg-primary/[0.03]'
                          : 'border-border/80 bg-background/70'
                      )}
                    >
                      <div className="flex items-center justify-between border-b border-border/70 pb-2">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-sm font-extrabold text-primary">{day}</h3>
                          {isToday && (
                            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                              Oggi
                            </span>
                          )}
                        </div>
                        {hasRientro && (
                          <Badge variant="subtle" className="px-1.5 py-0 text-[10px]">
                            Rientro
                          </Badge>
                        )}
                      </div>
                      <DocenteDayTimeline day={day} entries={dayEntries} clock={clock} compact />
                    </section>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Accordion for classes & subjects summary */}
      {classSummary.length > 0 && (
        <Accordion type="multiple" defaultValue={['classes']} className="space-y-3">
          <AccordionItem value="classes">
            <AccordionTrigger>
              Classi assegnate ({classSummary.length})
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-2">
                {classSummary.map(([classe, info]) => {
                  const code = getClassCodeFromLabel(classe)
                  const firstSubject = [...info.subjects][0] ?? ''
                  const style = getSubjectStyle(firstSubject)
                  return (
                    <a
                      key={classe}
                      href={buildHash({ page: 'classe', code })}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85',
                        style.pill
                      )}
                    >
                      <GraduationCap className="size-3.5" />
                      <span>{classe}</span>
                      <span className="opacity-75">
                        · {[...info.subjects].join(', ')} ({formatDuration(info.minutes)})
                      </span>
                    </a>
                  )
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  )
}
