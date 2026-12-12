import { cn } from '@/lib/utils'

interface BrandLogoProps {
  className?: string
  compact?: boolean
}

export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img
        src="./logo-guggenheim.png"
        alt="Logo Liceo Artistico Guggenheim"
        className="size-9 shrink-0 object-contain drop-shadow-xs"
      />
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-extrabold tracking-tight text-foreground">
            Guggenheim
          </span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Liceo Artistico · Venezia
          </span>
        </div>
      )}
    </div>
  )
}
