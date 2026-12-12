import rawOrari from '../../data/orari.json'
import rawDocenti from '../../data/docenti.json'
import directory from '@/data/directory.json'

export type DayName = 'Lunedì' | 'Martedì' | 'Mercoledì' | 'Giovedì' | 'Venerdì'

export const DAYS: DayName[] = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì']

export const DAY_SHORT: Record<DayName, string> = {
  Lunedì: 'Lun',
  Martedì: 'Mar',
  Mercoledì: 'Mer',
  Giovedì: 'Gio',
  Venerdì: 'Ven',
}

export interface Lesson {
  orario: string
  materia: string
  aula: string
}

export type ClassSchedule = Record<DayName, Lesson[]>

export interface ClassVariant {
  fullName: string
  code: string
  indirizzoCode: string
  indirizzoLabel: string
  site: SiteName
  year: number
  schedule: ClassSchedule
}

export interface ClassGroup {
  code: string
  site: SiteName
  year: number
  variants: ClassVariant[]
}

export interface DocenteEntry {
  orario: string
  tipo: 'lezione' | 'disponibilita'
  materia: string
  aula: string
  classe?: string
  sede?: SiteName
}

export type DocenteSchedule = Record<DayName, DocenteEntry[]>

export interface DocenteProfile {
  id: string
  name: string
  schedule: DocenteSchedule
  subjects: string[]
  classes: string[]
  sites: SiteName[]
}

export type SiteName = 'Carmini' | 'Popolo' | 'Rielta'

export interface SiteMeta {
  name: SiteName
  subtitle: string
  address: string
  accent: 'crimson' | 'slate'
  classCodes: string[]
}

export const SITE_META: Record<SiteName, Omit<SiteMeta, 'classCodes'>> = {
  Carmini: {
    name: 'Carmini',
    subtitle: 'Sede Centrale · Dorsoduro',
    address: 'Campo dei Carmini, Venezia',
    accent: 'crimson',
  },
  Popolo: {
    name: 'Popolo',
    subtitle: 'Succursale · San Marco',
    address: 'Palazzo del Popolo, Venezia',
    accent: 'slate',
  },
  Rielta: {
    name: 'Rielta',
    subtitle: 'Succursale · Mestre',
    address: 'Via Rielta, Mestre (VE)',
    accent: 'crimson',
  },
}

const INDIRIZZO_LABELS: Record<string, string> = {
  AA: 'Architettura e Ambiente',
  AF: 'Arti Figurative',
  AM: 'Audiovisivo e Multimediale',
  GR: 'Grafica',
  SC: 'Scenografia',
  'DE TS': 'Design del Tessuto',
  'DE VE': 'Design del Vetro',
  'DE MO': 'Design dei Metalli e Oreficeria',
}

const SUBJECT_LABELS: Record<string, string> = {
  'Disc. Geometriche': 'Discipline Geometriche',
  'Disc. Graf. Pittoriche': 'Discipline Grafiche e Pittoriche',
  'Disc. Plastiche': 'Discipline Plastiche e Scultoree',
  Geostoria: 'Storia e Geografia',
  ItaStoria: 'Italiano e Storia',
  Itageostoria: 'Italiano, Storia e Geografia',
  'Lab. AA': 'Laboratorio di Architettura e Ambiente',
  'Lab. AF': 'Laboratorio di Arti Figurative',
  'Lab. AM': 'Laboratorio Audiovisivo e Multimediale',
  'Lab. Artistico': 'Laboratorio Artistico',
  'Lab. DE MO': 'Laboratorio di Design dei Metalli e Oreficeria',
  'Lab. GR': 'Laboratorio di Grafica',
  'Lab. Plastica': 'Laboratorio di Plastica e Scultura',
  'Lab. SC': 'Laboratorio di Scenografia',
  'Lab. TS': 'Laboratorio di Design del Tessuto',
  'Lab. VE': 'Laboratorio di Design del Vetro',
  MatFis: 'Matematica e Fisica',
  MateInfo: 'Matematica e Informatica',
  'Prog. AA': 'Progettazione Architettura e Ambiente',
  'Prog. AF': 'Progettazione Arti Figurative',
  'Prog. AM': 'Progettazione Audiovisivo e Multimediale',
  'Prog. DE MO': 'Progettazione Design dei Metalli e Oreficeria',
  'Prog. GR': 'Progettazione Grafica',
  'Prog. Plastica': 'Progettazione Plastica e Scultura',
  'Prog. SC': 'Progettazione Scenografia',
  'Prog. TS': 'Progettazione Design del Tessuto',
  'Prog. VE': 'Progettazione Design del Vetro',
  'Scienze Motorie': 'Scienze Motorie e Sportive',
  "Storia dell'arte": "Storia dell'Arte",
}

export function formatSubjectName(raw: string): string {
  const trimmed = raw.trim()
  return SUBJECT_LABELS[trimmed] ?? trimmed
}

export function getIndirizzoLabel(code: string): string {
  if (!code) return 'Biennio Comune'
  return INDIRIZZO_LABELS[code] ?? code
}

const typedOrari = rawOrari as {
  scuola: string
  fasce_orarie: {
    lunedi_giovedi: string[]
    venerdi: string[]
  }
  classi_rilevate: string[]
  orari: Record<string, Record<string, Lesson[]>>
}

const typedDocenti = rawDocenti as {
  scuola: string
  fasce_orarie: {
    lunedi_giovedi: string[]
    venerdi: string[]
  }
  docenti_rilevati: string[]
  docenti: {
    id: string
    name: string
    schedule: Record<string, DocenteEntry[]>
  }[]
}

const siteEntries = directory.sites as Record<SiteName, string[]>

export const SCHOOL_NAME = typedOrari.scuola

function inferSiteFromEntry(entry: DocenteEntry): SiteName | null {
  if (entry.sede) return entry.sede
  const a = (entry.aula || '').trim()
  if (a.startsWith('C_')) return 'Carmini'
  if (a.startsWith('P_') || a.toLowerCase().startsWith('palestra')) return 'Popolo'
  if (a.startsWith('R_')) return 'Rielta'
  return null
}

export const DOCENTI: DocenteProfile[] = typedDocenti.docenti.map((d) => {
  const schedule = DAYS.reduce((acc, day) => {
    acc[day] = (d.schedule[day] ?? []).map((entry) => ({
      ...entry,
      materia: entry.tipo === 'lezione' ? formatSubjectName(entry.materia) : entry.materia,
    }))
    return acc
  }, {} as DocenteSchedule)

  const subjectsSet = new Set<string>()
  const classesSet = new Set<string>()
  const sitesSet = new Set<SiteName>()

  for (const day of DAYS) {
    for (const entry of schedule[day]) {
      if (entry.tipo === 'lezione') {
        subjectsSet.add(entry.materia)
        if (entry.classe) classesSet.add(entry.classe)
      }
      const inferred = inferSiteFromEntry(entry)
      if (inferred) sitesSet.add(inferred)
    }
  }

  return {
    id: d.id,
    name: d.name,
    schedule,
    subjects: [...subjectsSet],
    classes: [...classesSet].sort(),
    sites: [...sitesSet],
  }
})

export const SITES: SiteMeta[] = (['Carmini', 'Popolo', 'Rielta'] as SiteName[]).map((name) => ({
  ...SITE_META[name],
  classCodes: siteEntries[name] ?? [],
}))

function findSiteForCode(code: string): SiteName {
  for (const site of SITES) {
    if (site.classCodes.includes(code)) return site.name
  }
  return 'Carmini'
}

export const CLASS_VARIANTS: ClassVariant[] = typedOrari.classi_rilevate.map((fullName) => {
  const [code, ...rest] = fullName.split(' ')
  const indirizzoCode = rest.join(' ')
  const rawDays = typedOrari.orari[fullName] ?? {}
  const schedule = DAYS.reduce((acc, day) => {
    acc[day] = (rawDays[day] ?? []).map((lesson) => ({
      ...lesson,
      materia: formatSubjectName(lesson.materia),
    }))
    return acc
  }, {} as ClassSchedule)

  return {
    fullName,
    code,
    indirizzoCode,
    indirizzoLabel: getIndirizzoLabel(indirizzoCode),
    site: findSiteForCode(code),
    year: Number(code[0]) || 1,
    schedule,
  }
})

export const CLASS_GROUPS: ClassGroup[] = SITES.flatMap((site) =>
  site.classCodes.map((code) => ({
    code,
    site: site.name,
    year: Number(code[0]) || 1,
    variants: CLASS_VARIANTS.filter((v) => v.code === code),
  }))
).filter((g) => g.variants.length > 0)

export function getSiteByName(name: string): SiteMeta | undefined {
  return SITES.find((s) => s.name.toLowerCase() === name.toLowerCase())
}

export function getClassGroup(codeOrFullName: string): ClassGroup | undefined {
  const normalized = codeOrFullName.trim().toLowerCase()
  return CLASS_GROUPS.find(
    (g) =>
      g.code.toLowerCase() === normalized ||
      g.variants.some((v) => v.fullName.toLowerCase() === normalized)
  )
}

export function getDocenteById(id: string): DocenteProfile | undefined {
  return DOCENTI.find((d) => d.id === id)
}

export function parseTimeRange(orario: string): { start: string; end: string; minutes: number } {
  const [start = '—', end = ''] = orario.split('-')
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : 0
  }
  const minutes = end ? Math.max(0, toMin(end) - toMin(start)) : 0
  return { start, end, minutes }
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h}h ${m}m`
}

export function getTodayDayIndex(): number {
  const jsDay = new Date().getDay() // 0 Sun, 1 Mon .. 5 Fri, 6 Sat
  if (jsDay >= 1 && jsDay <= 5) return jsDay - 1
  return 0
}

export interface BreakMarker {
  type: 'break' | 'lunch'
  label: string
  time: string
}

/**
 * Determine if an interval or lunch divider should appear right before lesson at `index`.
 */
export function getBreakBeforeLesson(
  day: DayName,
  lessons: { orario: string }[],
  index: number
): BreakMarker | null {
  if (index === 0) return null
  const prev = parseTimeRange(lessons[index - 1].orario)
  const curr = parseTimeRange(lessons[index].orario)

  // Lunch break on long/rientro days (gap between 12:55 and 13:45)
  if (day !== 'Venerdì' && prev.end <= '12:55' && curr.start >= '13:45') {
    return {
      type: 'lunch',
      time: '12:55 – 13:45',
      label: 'Pausa pranzo',
    }
  }

  // Morning interval Mon-Thu (10:40-10:55 is built into the end of the 3rd period)
  if (day !== 'Venerdì' && prev.end === '10:55' && curr.start === '10:55') {
    return {
      type: 'break',
      time: '10:40 – 10:55',
      label: 'Intervallo',
    }
  }

  // Friday intervals (09:45-09:55 and 11:50-12:00)
  if (day === 'Venerdì' && prev.end === '09:55' && curr.start === '09:55') {
    return {
      type: 'break',
      time: '09:45 – 09:55',
      label: 'Intervallo',
    }
  }

  if (day === 'Venerdì' && prev.end === '12:00' && curr.start === '12:00') {
    return {
      type: 'break',
      time: '11:50 – 12:00',
      label: 'Intervallo',
    }
  }

  return null
}

export interface SubjectStyle {
  stripe: string
  pill: string
}

const SUBJECT_PALETTE: SubjectStyle[] = [
  {
    stripe: 'bg-[#a51e40]',
    pill: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-900/60',
  },
  {
    stripe: 'bg-[#3b6e8c]',
    pill: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900/60',
  },
  {
    stripe: 'bg-[#2f855a]',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900/60',
  },
  {
    stripe: 'bg-[#c4842d]',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900/60',
  },
  {
    stripe: 'bg-[#7c4dab]',
    pill: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/40 dark:text-purple-200 dark:border-purple-900/60',
  },
  {
    stripe: 'bg-[#0f766e]',
    pill: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/40 dark:text-teal-200 dark:border-teal-900/60',
  },
  {
    stripe: 'bg-[#4f5bd5]',
    pill: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-900/60',
  },
  {
    stripe: 'bg-[#be4b78]',
    pill: 'bg-pink-50 text-pink-800 border-pink-200 dark:bg-pink-950/40 dark:text-pink-200 dark:border-pink-900/60',
  },
]

export function getSubjectStyle(subject: string): SubjectStyle {
  let hash = 0
  for (let i = 0; i < subject.length; i++) {
    hash = (hash * 31 + subject.charCodeAt(i)) % 997
  }
  return SUBJECT_PALETTE[hash % SUBJECT_PALETTE.length]
}

export function getWeeklyStats(schedule: ClassSchedule) {
  let totalBlocks = 0
  let rientri = 0
  const subjects = new Set<string>()
  const rooms = new Set<string>()

  for (const day of DAYS) {
    const lessons = schedule[day] ?? []
    totalBlocks += lessons.length
    if (day !== 'Venerdì' && lessons.some((l) => parseTimeRange(l.orario).start >= '13:45')) {
      rientri += 1
    }
    for (const l of lessons) {
      subjects.add(l.materia)
      if (l.aula) rooms.add(l.aula)
    }
  }

  return {
    totalBlocks,
    rientri,
    subjectCount: subjects.size,
    roomCount: rooms.size,
  }
}

export function getDocenteWeeklyStats(schedule: DocenteSchedule) {
  let totalBlocks = 0
  let lessonBlocks = 0
  let dispBlocks = 0
  let rientri = 0
  let activeDays = 0
  const classes = new Set<string>()
  const subjects = new Set<string>()
  const rooms = new Set<string>()

  for (const day of DAYS) {
    const entries = schedule[day] ?? []
    if (entries.length > 0) activeDays += 1
    totalBlocks += entries.length
    if (day !== 'Venerdì' && entries.some((e) => parseTimeRange(e.orario).start >= '13:45')) {
      rientri += 1
    }
    for (const e of entries) {
      if (e.tipo === 'disponibilita') {
        dispBlocks += 1
      } else {
        lessonBlocks += 1
        subjects.add(e.materia)
        if (e.classe) classes.add(e.classe)
        if (e.aula) rooms.add(e.aula)
      }
    }
  }

  return {
    totalBlocks,
    lessonBlocks,
    dispBlocks,
    rientri,
    activeDays,
    classCount: classes.size,
    subjectCount: subjects.size,
    roomCount: rooms.size,
  }
}

export function getClassCodeFromLabel(classeLabel: string): string {
  const match = classeLabel.trim().match(/^(\d[A-Z])/i)
  return match ? match[1].toUpperCase() : classeLabel.trim()
}

function classLabelMatchesVariant(classeLabel: string, fullName: string): boolean {
  const label = classeLabel.trim().toLowerCase()
  const target = fullName.trim().toLowerCase()
  if (label === target) return true
  const m = label.match(/^(\d[a-z])\s+(.*)$/)
  if (!m) return false
  const [, code, rest] = m
  if (!rest.includes('/')) return false
  const parts = rest.split('/').map((p) => p.trim())
  const expanded = parts.map((p, idx) => {
    if (idx > 0 && parts[0].startsWith('de ') && !p.startsWith('de ') && ['ve', 'ts', 'mo'].includes(p)) {
      return `${code} de ${p}`
    }
    return `${code} ${p}`
  })
  return expanded.includes(target)
}

export function findDocentiForClassLesson(
  classFullName: string,
  day: DayName,
  lesson: Lesson
): DocenteProfile[] {
  const target = parseTimeRange(lesson.orario)
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : 0
  }
  const ts = toMin(target.start)
  const te = toMin(target.end)
  const matches: DocenteProfile[] = []

  for (const doc of DOCENTI) {
    const entries = doc.schedule[day] ?? []
    for (const e of entries) {
      if (e.tipo !== 'lezione' || !e.classe) continue
      if (!classLabelMatchesVariant(e.classe, classFullName)) continue
      const er = parseTimeRange(e.orario)
      const es = toMin(er.start)
      const ee = toMin(er.end)
      if (es < te && ts < ee) {
        matches.push(doc)
        break
      }
    }
  }
  return matches
}

export const PORTAL_STATS = {
  classVariants: CLASS_VARIANTS.length,
  classGroups: CLASS_GROUPS.length,
  sites: SITES.length,
  docenti: DOCENTI.length,
  rooms: new Set(
    CLASS_VARIANTS.flatMap((v) =>
      DAYS.flatMap((d) => v.schedule[d].map((l) => l.aula).filter(Boolean))
    )
  ).size,
}
