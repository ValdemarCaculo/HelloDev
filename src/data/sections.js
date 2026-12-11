import { BookOpen, LayoutDashboard, Route, Target, UserRound } from 'lucide-react'

/*
  Identidade das secções principais. Cada secção tem um ícone e uma cor
  (ver --tone-* em styles/index.css), repetidos na navegação, no cabeçalho
  da página e nos blocos que levam até ela. Assim o utilizador reconhece
  onde está sem ter de ler o título (princípio de consistência e de
  reconhecimento em vez de memorização).
*/
export const SECTIONS = {
  courses: { to: '/cursos', label: 'Cursos', Icon: BookOpen, tone: 'tone-courses' },
  tracks: { to: '/trilhas', label: 'Trilhas', Icon: Route, tone: 'tone-tracks' },
  challenges: { to: '/desafios', label: 'Desafios', Icon: Target, tone: 'tone-challenges' },
  dashboard: { to: '/painel', label: 'Painel', Icon: LayoutDashboard, tone: 'tone-dashboard' },
  profile: { to: '/perfil', label: 'Perfil', Icon: UserRound, tone: 'tone-profile' },
}

export const NAV_SECTIONS = [SECTIONS.courses, SECTIONS.tracks, SECTIONS.challenges, SECTIONS.dashboard]
