import { Separator } from '@/components/ui/separator'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-[#243645] text-slate-100 dark:bg-[#0e141a]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
              Liceo Artistico Statale &ldquo;Michelangelo Guggenheim&rdquo; · Venezia
            </p>
            <p className="text-xs text-slate-300">
              Progetto scolastico non ufficiale · Anno Scolastico 2026/2027 · Sedi: Carmini, Popolo, Rielta
            </p>
          </div>
        </div>

        <Separator className="my-6 bg-white/15" />

        <p className="text-xs leading-relaxed text-slate-300/90">
          Orari trascritti dai tabelloni ufficiali. In caso di dubbi o variazioni temporanee, fare sempre
          riferimento alle circolari e alle comunicazioni della segreteria scolastica.
        </p>
      </div>
    </footer>
  )
}
