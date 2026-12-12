import { ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NoticeBanner } from '@/components/NoticeBanner'
import { DocenteScheduleBoard } from '@/components/DocenteScheduleBoard'
import { buildHash } from '@/lib/router'
import { getDocenteById } from '@/lib/schedule'

interface ProfiloDocentePageProps {
  id: string
}

export function ProfiloDocentePage({ id }: ProfiloDocentePageProps) {
  const docente = getDocenteById(id)

  if (!docente) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="font-display text-3xl font-extrabold text-foreground">Docente non trovato</h1>
        <Button asChild variant="outline">
          <a href={buildHash({ page: 'docenti' })}>
            <ArrowLeft className="size-4" />
            Torna all&apos;elenco docenti
          </a>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <a href={buildHash({ page: 'docenti' })}>
            <ArrowLeft className="size-4" />
            Elenco docenti
          </a>
        </Button>
      </div>

      <section className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="slate" className="uppercase tracking-[0.12em]">
              Docente · 2026/2027
            </Badge>
            {docente.subjects.slice(0, 3).map((subj) => (
              <Badge key={subj} variant="secondary">
                {subj}
              </Badge>
            ))}
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-primary sm:text-6xl">
            {docente.name}
          </h1>
        </div>
      </section>

      <NoticeBanner compact />

      <DocenteScheduleBoard docente={docente} />
    </div>
  )
}
