import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Building2, GraduationCap, Search, Users } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { CLASS_VARIANTS, DOCENTI, SITES } from '@/lib/schedule'
import type { Route } from '@/lib/router'

interface QuickSearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (route: Route) => void
}

export function QuickSearchDialog({ open, onOpenChange, onNavigate }: QuickSearchDialogProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const normalized = query.trim().toLowerCase()

  const matchedClasses = useMemo(() => {
    if (!normalized) return CLASS_VARIANTS.slice(0, 6)
    return CLASS_VARIANTS.filter(
      (v) =>
        v.fullName.toLowerCase().includes(normalized) ||
        v.indirizzoLabel.toLowerCase().includes(normalized) ||
        v.site.toLowerCase().includes(normalized)
    ).slice(0, 8)
  }, [normalized])

  const matchedDocenti = useMemo(() => {
    if (!normalized) return DOCENTI.slice(0, 4)
    return DOCENTI.filter(
      (d) =>
        d.name.toLowerCase().includes(normalized) ||
        d.subjects.some((s) => s.toLowerCase().includes(normalized)) ||
        d.classes.some((c) => c.toLowerCase().includes(normalized))
    ).slice(0, 6)
  }, [normalized])

  const matchedSites = useMemo(() => {
    if (!normalized) return SITES
    return SITES.filter(
      (s) =>
        s.name.toLowerCase().includes(normalized) || s.subtitle.toLowerCase().includes(normalized)
    )
  }, [normalized])

  const go = (route: Route) => {
    onOpenChange(false)
    onNavigate(route)
  }

  const hasResults =
    matchedClasses.length > 0 || matchedDocenti.length > 0 || matchedSites.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Ricerca rapida</DialogTitle>
          <DialogDescription>Cerca una classe, una sede o un docente</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 pr-12">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca classe (es. 5E), materia (es. Inglese), sede o docente…"
            className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-4">
          {!hasResults && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Nessun risultato per &ldquo;<span className="font-semibold text-foreground">{query}</span>&rdquo;.
            </div>
          )}

          {matchedClasses.length > 0 && (
            <div className="space-y-2">
              <p className="px-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Classi e indirizzi
              </p>
              <div className="space-y-1">
                {matchedClasses.map((v) => (
                  <button
                    key={v.fullName}
                    type="button"
                    onClick={() => go({ page: 'classe', code: v.code, variant: v.fullName })}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-accent/70 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <GraduationCap className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">{v.fullName}</p>
                        <p className="truncate text-xs text-muted-foreground">{v.indirizzoLabel}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary">{v.site}</Badge>
                      <ArrowRight className="size-3.5 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedDocenti.length > 0 && (
            <div className="space-y-2">
              <p className="px-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Docenti
              </p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {matchedDocenti.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => go({ page: 'profilo', id: d.id })}
                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-accent/70 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Users className="size-4 shrink-0 text-slate-brand" />
                      <span className="truncate text-sm font-semibold text-foreground">{d.name}</span>
                    </div>
                    <span className="truncate max-w-[110px] text-[11px] text-muted-foreground">
                      {d.subjects[0] ?? 'Disponibilità'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedSites.length > 0 && (
            <div className="space-y-2">
              <p className="px-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Sedi
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                {matchedSites.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => go({ page: 'sede', site: s.name })}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-accent/50 cursor-pointer"
                  >
                    <Building2 className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">{s.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {s.classCodes.length} classi
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
