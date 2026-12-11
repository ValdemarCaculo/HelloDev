import { Link } from 'react-router-dom'
import Logo from './Logo'

const COLS = [
  {
    title: 'Aprender',
    links: [
      ['Cursos', '/cursos'],
      ['Trilhas', '/trilhas'],
      ['Desafios', '/desafios'],
    ],
  },
  {
    title: 'O teu espaço',
    links: [
      ['Painel', '/painel'],
      ['Perfil e preferências', '/perfil'],
    ],
  },
  {
    title: 'Fontes abertas',
    links: [
      ['Curso em Vídeo', 'https://github.com/gustavoguanabara'],
      ['Loiane Groner', 'https://loiane.com/courses/'],
      ['MDN Web Docs', 'https://developer.mozilla.org/pt-BR/'],
    ],
  },
]

export default function Footer() {
  return (
    <footer className="relative border-t bg-raised">
      <span className="absolute inset-x-0 -top-px h-px bg-[image:var(--grad-brand)] opacity-60" aria-hidden />
      <div className="wrap grid gap-12 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="grid content-start gap-4">
          <Logo />
          <p className="max-w-[34ch] text-sm leading-relaxed text-muted-foreground">Cursos de programação em português. O progresso fica guardado neste browser.</p>
          <p className="eyebrow text-[11px]">Projeto académico · Sistemas de Informação e Multimédia</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="grid content-start gap-1">
            <span className="eyebrow mb-2 text-foreground">{c.title}</span>
            {c.links.map(([label, to]) =>
              to.startsWith('http') ? (
                <a key={to} href={to} target="_blank" rel="noreferrer noopener" className="w-fit py-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4">
                  {label}
                </a>
              ) : (
                <Link key={to} to={to} viewTransition className="w-fit py-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4">
                  {label}
                </Link>
              ),
            )}
          </nav>
        ))}
      </div>
      <div className="wrap flex flex-col gap-2 border-t py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <span>Conteúdos de terceiros pertencem aos respetivos autores e estão sempre identificados com ligação para a fonte.</span>
        <span>© {new Date().getFullYear()} Hello Dev</span>
      </div>
    </footer>
  )
}
