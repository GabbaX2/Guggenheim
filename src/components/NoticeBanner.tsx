import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface NoticeBannerProps {
  compact?: boolean
}

export function NoticeBanner({ compact = false }: NoticeBannerProps) {
  return (
    <Alert variant="info">
      <AlertCircle />
      <AlertTitle>{compact ? 'Orario digitalizzato' : 'Versione preliminare non ufficiale'}</AlertTitle>
      <AlertDescription>
        Orari trascritti dai tabelloni ufficiali. In caso di dubbi o variazioni temporanee, fare
        riferimento alle comunicazioni della segreteria scolastica.
      </AlertDescription>
    </Alert>
  )
}
