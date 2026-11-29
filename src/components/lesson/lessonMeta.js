import { BookOpen, ExternalLink, ListChecks, SquareCode, SquareTerminal } from 'lucide-react'

export const LESSON_TYPES = {
  leitura: { label: 'Leitura', icon: BookOpen },
  conceito: { label: 'Conceito + editor', icon: SquareCode },
  pratica: { label: 'Prática', icon: SquareTerminal },
  quiz: { label: 'Quiz', icon: ListChecks },
  externa: { label: 'Fonte externa', icon: ExternalLink },
}
