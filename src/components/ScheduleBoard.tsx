import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  Coffee,
  LayoutGrid,
  MapPin,
  User,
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
  findDocentiForClassLesson,
  formatDuration,
  getBreakBeforeLesson,
  getSubjectStyle,
  getTodayDayIndex,
  getWeeklyStats,
  parseTimeRange,
  type ClassVariant,
  type DayName,
  type Lesson,
} from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface ScheduleBoardProps {
  variant: ClassVariant
}

function LessonCard({
  lesson,
  classFullName,
  day,
  clock,
  compact = false,
}: {
  lesson: Lesson
  classFullName: string
  day: DayName
  clock: LiveClock
  compact?: boolean
}) {
  const { start, end, minutes } = parseTimeRange(lesson.orario)
  const style = getSubjectStyle(lesson.materia)
  const live = getLessonLiveState(day, lesson.orario, clock)
  const docenti = useMemo(
    () => findDocentiForClassLesson(classFullName, day, lesson),
    [classFullName, day, lesson]
  )

  return (
    <article
      className={cn(
        'group relative flex items-stretch gap-3 overflow-hidden rounded-xl border transition-all',
        live.isLive
          ? 'border-primary bg-primary/[0.06] ring-1 ring-primary/25 shadow-sm dark:bg-primary/[0.12]'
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
            {lesson.materia}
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
          <Badge variant="outline" className={cn('font-mono', compact ? 'px-1.5 py-0 text-[10px]' : 'text-[11px]')}>
            <MapPin className={cn('text-primary', compact ? 'size-2.5' : 'size-3')} />
            {lesson.aula || 'Da verificare'}
          </Badge>
          {docenti.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {docenti.map((doc) => (
                <a
                  key={doc.id}
                  href={buildHash({ page: 'profilo', id: doc.id })}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                  title={`Apri orario prof. ${doc.name}`}
                >
                  <User className={compact ? 'size-2.5' : 'size-3'} />
                  {doc.name}
                </a>
              ))}
            </div>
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

function DayTimeline({
  day,
  lessons,
  classFullName,
  clock,
  compact = false,
}: {
  day: DayName
  lessons: Lesson[]
  classFullName: string
  clock: LiveClock
  compact?: boolean
}) {
  if (!lessons.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        Nessuna lezione registrata per {day}.
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', compact ? 'gap-2' : 'gap-2.5')}>
      {lessons.map((lesson, idx) => {
        const marker = getBreakBeforeLesson(day, lessons, idx)
        return (
          <div key={`${day}-${lesson.orario}-${lesson.materia}-${idx}`} className="flex flex-col gap-2">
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

            <LessonCard
              lesson={lesson}
              classFullName={classFullName}
              day={day}
              clock={clock}
              compact={compact}
            />
          </div>
        )
      })}
    </div>
  )
}

export function ScheduleBoard({ variant }: ScheduleBoardProps) {
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day')
  const [selectedDay, setSelectedDay] = useState<number>(() => getTodayDayIndex())
  const clock = useLiveClock()

  const stats = useMemo(() => getWeeklyStats(variant.schedule), [variant.schedule])
  const currentDayName = DAYS[selectedDay]
  const currentLessons = variant.schedule[currentDayName] ?? []

  const subjectSummary = useMemo(() => {
    const counts = new Map<string, number>()
    for (const day of DAYS) {
      for (const l of variant.schedule[day] ?? []) {
        const { minutes } = parseTimeRange(l.orario)
        counts.set(l.materia, (counts.get(l.materia) ?? 0) + minutes)
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [variant.schedule])

  return (
    <div className="space-y-6">
      {/* Quick overview metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Materie
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.subjectCount}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Blocchi / sett.
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.totalBlocks}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Rientri pom.
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-primary">
              {stats.rientri}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Aule utilizzate
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {stats.roomCount}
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
                <TabsTrigger value="day">
                  <CalendarDays className="size-4" />
                  Giorno
                </TabsTrigger>
                <TabsTrigger value="week">
                  <LayoutGrid className="size-4" />
                  Settimana
                </TabsTrigger>
              </TabsList>
            </Tabs>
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
                  const hasRientro =
                    day !== 'Venerdì' &&
                    (variant.schedule[day] ?? []).some((l) => parseTimeRange(l.orario).start >= '13:45')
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
                        {hasRientro ? 'Rientro' : `${variant.schedule[day]?.length ?? 0} blocchi`}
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
                {currentLessons.length > 0 && (
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {parseTimeRange(currentLessons[0].orario).start} –{' '}
                    {parseTimeRange(currentLessons[currentLessons.length - 1].orario).end}
                  </span>
                )}
              </div>

              <DayTimeline
                day={currentDayName}
                lessons={currentLessons}
                classFullName={variant.fullName}
                clock={clock}
              />
            </div>
          )}

          {/* 5-day Weekly Grid */}
          {viewMode === 'week' && (
            <div className="-mx-2 overflow-x-auto px-2 pb-2">
              <div className="grid min-w-[980px] grid-cols-5 gap-3">
                {DAYS.map((day) => {
                  const dayLessons = variant.schedule[day] ?? []
                  const isToday = clock.todayDayName === day
                  const hasRientro =
                    day !== 'Venerdì' &&
                    dayLessons.some((l) => parseTimeRange(l.orario).start >= '13:45')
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
                      <DayTimeline
                        day={day}
                        lessons={dayLessons}
                        classFullName={variant.fullName}
                        clock={clock}
                        compact
                      />
                    </section>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Accordion for subjects overview */}
      <Accordion type="multiple" className="space-y-3">
        <AccordionItem value="subjects">
          <AccordionTrigger>
            Riepilogo materie settimanali ({subjectSummary.length})
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2">
              {subjectSummary.map(([subject, mins]) => {
                const style = getSubjectStyle(subject)
                return (
                  <span
                    key={subject}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold',
                      style.pill
                    )}
                  >
                    <span>{subject}</span>
                    <span className="opacity-75">· {formatDuration(mins)}</span>
                  </span>
                )
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
