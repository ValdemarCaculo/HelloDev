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
    <footer className="border-t bg-raised">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="grid content-start gap-4">
          <Logo />
          <p className="max-w-[34ch] text-sm text-muted-foreground">Aprende a programar a escrever código. Tudo corre no teu browser e o progresso fica guardado neste dispositivo.</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="grid content-start gap-1">
            <span className="eyebrow mb-2">{c.title}</span>
            {c.links.map(([label, to]) =>
              to.startsWith('http') ? (
                <a key={to} href={to} target="_blank" rel="noreferrer noopener" className="text-link w-fit py-1.5 text-sm font-normal text-muted-foreground hover:text-foreground">
                  {label}
                </a>
              ) : (
                <Link key={to} to={to} viewTransition className="text-link w-fit py-1.5 text-sm font-normal text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              ),
            )}
          </nav>
        ))}
      </div>
      <div className="wrap flex flex-col gap-2 border-t py-6 text-xs text-faint sm:flex-row sm:justify-between">
        <span>Conteúdos de terceiros pertencem aos respetivos autores e estão sempre identificados com ligação para a fonte.</span>
        <span className="font-mono">v0.2 · frontend-only</span>
      </div>
    </footer>
  )
}
