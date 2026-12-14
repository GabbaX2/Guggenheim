import { useEffect, useState } from 'react'
import { ArrowLeft, Layers, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NoticeBanner } from '@/components/NoticeBanner'
import { ScheduleBoard } from '@/components/ScheduleBoard'
import { useFavorites } from '@/lib/favorites'
import { buildHash } from '@/lib/router'
import { getClassGroup } from '@/lib/schedule'
import { cn } from '@/lib/utils'

interface ClassePageProps {
  code: string
  initialVariant?: string
}

export function ClassePage({ code, initialVariant }: ClassePageProps) {
  const group = getClassGroup(code)
  const [selectedName, setSelectedName] = useState<string>('')
  const { isClassFavorite, toggleClassFavorite } = useFavorites()

  useEffect(() => {
    if (!group) return
    const match =
      (initialVariant &&
        group.variants.find((v) => v.fullName.toLowerCase() === initialVariant.toLowerCase())) ||
      group.variants[0]
    setSelectedName(match.fullName)
  }, [group, initialVariant])

  if (!group) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="font-display text-3xl font-extrabold text-foreground">Orario non trovato</h1>
        <p className="text-sm text-muted-foreground">
          La classe richiesta (&ldquo;{code}&rdquo;) non è presente nell&apos;archivio corrente.
        </p>
        <Button asChild variant="outline">
          <a href={buildHash({ page: 'home' })}>
            <ArrowLeft className="size-4" />
            Torna alla home
          </a>
        </Button>
      </div>
    )
  }

  const activeVariant =
    group.variants.find((v) => v.fullName === selectedName) ?? group.variants[0]
  const isFav = isClassFavorite(activeVariant.fullName)

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <a href={buildHash({ page: 'sede', site: group.site })}>
            <ArrowLeft className="size-4" />
            Sede {group.site}
          </a>
        </Button>
      </div>

      {/* Class Header + Favorite + Optional Indirizzo Selector */}
      <section className="flex flex-col gap-5 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="subtle" className="uppercase tracking-[0.12em]">
              Sede {group.site} · 2026/2027
            </Badge>
            <Badge variant="secondary">{activeVariant.indirizzoLabel}</Badge>
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-primary sm:text-6xl">
            Classe {activeVariant.fullName}
          </h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Button
            type="button"
            variant={isFav ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleClassFavorite(activeVariant.fullName)}
            aria-pressed={isFav}
            className={cn(
              'h-10 gap-2 self-start sm:self-auto',
              isFav && 'bg-amber-500 text-amber-950 hover:bg-amber-500/90 dark:bg-amber-400 dark:text-amber-950'
            )}
          >
            <Star className={cn('size-4', isFav && 'fill-current')} />
            {isFav ? 'Nei preferiti' : 'Salva nei preferiti'}
          </Button>

          {group.variants.length > 1 && (
            <div className="w-full space-y-1.5 sm:w-72">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <Layers className="size-3.5 text-primary" />
                Seleziona indirizzo ({group.variants.length})
              </label>
              <Select value={activeVariant.fullName} onValueChange={setSelectedName}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona indirizzo" />
                </SelectTrigger>
                <SelectContent>
                  {group.variants.map((v) => (
                    <SelectItem key={v.fullName} value={v.fullName}>
                      {v.fullName} — {v.indirizzoLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </section>

      <NoticeBanner compact />

      <ScheduleBoard variant={activeVariant} />
    </div>
  )
}
