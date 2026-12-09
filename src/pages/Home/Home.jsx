import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, ChevronRight, CircleX } from 'lucide-react'
import { Button } from '../../components/ui'
import { LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import StatusMark from '../../components/reactbits/StatusMark'
import { courses, courseById, tracks, formatDuration } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import { cn } from '@/lib/utils'

// O editor (CodeMirror) carrega à parte para o texto do topo aparecer logo
const HeroDemo = lazy(() => import('./HeroDemo'))
const CodeBlock = lazy(() => import('../../components/playground/CodeBlock'))

const firstLesson = courseById['logica-programacao'].lessonList[0]

const STEPS = [
  ['Ler', 'Cada aula explica uma ideia com exemplos curtos. Nada de vídeos de 40 minutos para chegar a um for.'],
  ['Experimentar', 'Os exemplos são editáveis. Mudas um valor, carregas em Executar e vês o que acontece.'],
  ['Resolver', 'No fim há um exercício com testes. Se falhar, mostramos o valor esperado, o obtido e porquê.'],
]

const FAQ = [
  ['Preciso de criar conta?', 'Não. Abres uma aula e começas. O progresso, as notas e o código ficam guardados no browser deste dispositivo.'],
  ['Onde corre o meu código?', 'Num Web Worker criado para cada execução e terminado no fim. Não tem acesso à página nem aos teus dados, e pára ao fim de 2,5 segundos se ficar preso num ciclo.'],
  ['Que linguagens posso praticar?', 'JavaScript corre a sério no browser. HTML e CSS são verificados pela estrutura e mostrados numa pré-visualização. Java e Git têm exercícios de resposta fechada, marcados como tal.'],
  ['De onde vêm os cursos externos?', 'Do material público do Curso em Vídeo (Gustavo Guanabara) e de Loiane Groner, sempre com o autor identificado e ligação para a fonte. Não copiamos aulas: escrevemos guias e resumos próprios.'],
  ['Quanto custa?', 'Nada. Os cursos Hello Dev e as fontes que indicamos são gratuitos.'],
]

function SectionHead({ id, title, text, link }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 id={id} className="text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight">
          {title}
        </h2>
        {text && <p className="mt-2 text-muted-foreground">{text}</p>}
      </div>
      {link}
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <ul className="divide-y border-y">
      {FAQ.map(([q, a], i) => (
        <li key={q}>
          <h3 className="text-base font-medium tracking-normal">
            <button type="button" className="flex min-h-14 w-full items-center justify-between gap-6 py-3 text-left hover:text-brand" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}
              <ChevronDown className={cn('size-4 flex-none text-muted-foreground transition-transform', open === i && 'rotate-180')} aria-hidden />
            </button>
          </h3>
          <div id={`faq-${i}`} hidden={open !== i}>
            <p className="max-w-[62ch] pb-4 text-[15px] leading-relaxed text-muted-foreground">{a}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Home() {
  const { state } = useProgress()
  const featured = courses.filter((c) => c.featured)
  const resume = state.last && courseById[state.last.courseId]

  return (
    <>
      <section className="border-b">
        <div className="wrap grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[1fr_minmax(0,480px)] lg:gap-16 lg:py-20">
          <div className="min-w-0 max-w-[580px]">
            <h1 className="text-[clamp(2.1rem,1.5rem+2.4vw,3.25rem)] leading-[1.08] tracking-[-0.02em]">Aulas curtas, simples e práticas.</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">Lês a explicação, mexes no exemplo e escreves a solução no mesmo ecrã. Os testes correm no teu browser e dizem-te o que falhou.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {resume ? (
                <Button to={`/aprender/${state.last.courseId}/${state.last.lessonId}`} variant="primary" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
                  Continuar {resume.title}
                </Button>
              ) : (
                <Button to="/cursos/logica-programacao" variant="primary" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
                  Começar a primeira aula
                </Button>
              )}
              <Button to="/cursos" variant="outline" size="lg" className="w-full sm:w-auto">
                Ver os cursos
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">Grátis e sem conta. JavaScript, HTML e CSS, Git e Java.</p>
          </div>
          <div className="min-w-0">
            <Suspense fallback={<div className="h-[520px] rounded-lg border bg-card" aria-hidden />}>
              <HeroDemo />
            </Suspense>
          </div>
        </div>
      </section>

      <section aria-labelledby="aula" className="py-16 lg:py-20">
        <div className="wrap">
          <SectionHead
            id="aula"
            title="Quando um teste falha, vês porquê"
            link={
              <Link to="/desafios/soma-array" className="text-link text-[15px]" viewTransition>
                Abrir este exercício <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />

          <div className="overflow-hidden rounded-lg border bg-card shadow-sm" aria-hidden>
            <div className="flex h-10 items-center border-b bg-raised px-4 text-xs text-muted-foreground">
              Lógica de Programação <ChevronRight className="mx-1 size-3" /> Repetição <ChevronRight className="mx-1 size-3" /> Somar uma lista
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)_340px]">
              <aside className="hidden border-r bg-raised p-3 lg:block">
                <span className="block px-2 pb-2 text-xs font-semibold text-muted-foreground">Repetição</span>
                {[
                  ['Ciclos for e while', 'done'],
                  ['Somar uma lista', 'running'],
                  ['FizzBuzz', 'pending'],
                  ['Curso em Vídeo: ciclos', 'pending'],
                ].map(([t, st]) => (
                  <div key={t} className={cn('flex items-center gap-2.5 rounded-md px-2 py-2 text-[13px]', st === 'running' ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground')}>
                    <StatusMark status={st} progress={st === 'running' ? 0.3 : undefined} size={15} color="var(--faint)" doneColor="var(--success)" strike={false} />
                    {t}
                  </div>
                ))}
              </aside>
              <div className="min-w-0 border-b lg:border-r lg:border-b-0">
                <div className="flex h-11 items-center justify-between border-b px-4">
                  <span className="font-mono text-xs text-muted-foreground">somar.js</span>
                  <span className="inline-flex h-7 items-center rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground">Executar</span>
                </div>
                <Suspense fallback={<div className="h-[230px]" />}>
                  <div className="[&_figure]:rounded-none [&_figure]:border-0 [&_figure]:bg-transparent">
                    <CodeBlock copy={false} code={'function somar(numeros) {\n  let total = 0\n  for (let i = 0; i <= numeros.length; i++) {\n    total += numeros[i]\n  }\n  return total\n}'} />
                  </div>
                </Suspense>
              </div>
              <div className="grid content-start gap-2 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">Testes</span>
                  <span className="font-mono text-destructive">0/3</span>
                </div>
                <div className="flex items-center gap-2 rounded-md bg-danger-soft px-2.5 py-1.5 font-mono text-[12.5px]">
                  <CircleX className="size-3.5 text-destructive" /> somar([1, 2, 3])
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-md border px-3 py-2">
                    <span className="block text-xs text-muted-foreground">Esperado</span>
                    <code className="font-mono text-sm text-success">6</code>
                  </div>
                  <div className="rounded-md border px-3 py-2">
                    <span className="block text-xs text-muted-foreground">Obtido</span>
                    <code className="font-mono text-sm text-destructive">NaN</code>
                  </div>
                </div>
                <p className="mt-1 rounded-md bg-brand-soft p-3 text-[13px] leading-relaxed">
                  Com <code className="inline-code">{'<='}</code>, a última volta lê <code className="inline-code">numeros[3]</code>, que é <code className="inline-code">undefined</code>. E <code className="inline-code">6 + undefined</code> é <code className="inline-code">NaN</code>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {STEPS.map(([title, text]) => (
              <div key={title} className="border-t-2 border-primary pt-4">
                <h3 className="text-lg">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cursos" className="border-y bg-raised py-16 lg:py-20">
        <div className="wrap">
          <SectionHead
            id="cursos"
            title="Cursos"
            text="Se nunca programaste, começa pela Lógica de Programação. Cada curso acaba num projeto pequeno."
            link={
              <Link to="/cursos" className="text-link text-[15px]" viewTransition>
                Ver todos ({courses.length}) <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <ul className="divide-y overflow-hidden rounded-lg border bg-card">
            {featured.map((c, i) => (
              <li key={c.id}>
                <Link to={`/cursos/${c.id}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-accent sm:px-5 md:grid-cols-[auto_1fr_120px_110px_auto]" viewTransition>
                  <LangMark language={c.language} size="sm" />
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-center gap-2 text-base">
                      {c.title}
                      {i === 0 && <span className="rounded bg-brand-soft px-1.5 py-0.5 text-xs font-medium text-brand">Para começar</span>}
                    </h3>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">{c.tagline}</p>
                  </div>
                  <span className="hidden text-sm text-muted-foreground md:block">
                    {c.lessonCount} aulas · {c.exerciseCount} ex.
                  </span>
                  <span className="hidden md:block">
                    <LevelMeter level={c.level} />
                  </span>
                  <span className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="hidden sm:inline">{formatDuration(c.duration)}</span>
                    <ChevronRight className="size-4 group-hover:text-foreground" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="trilhas" className="py-16 lg:py-20">
        <div className="wrap">
          <SectionHead
            id="trilhas"
            title="Trilhas"
            text="Sequências de cursos com uma ordem pensada e um objetivo no fim."
            link={
              <Link to="/trilhas" className="text-link text-[15px]" viewTransition>
                Todas as trilhas <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {tracks.slice(0, 4).map((t) => (
              <Link key={t.id} to={`/trilhas#${t.id}`} className="lift group grid gap-3 rounded-lg border bg-card p-5 hover:border-brand-line" viewTransition>
                <div>
                  <h3 className="text-lg group-hover:text-brand">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.outcome}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground" aria-label={`${t.courses.length} cursos`}>
                  {t.courses.map((cid, j) => (
                    <span key={cid + j} className="flex items-center gap-1.5">
                      {j > 0 && <ChevronRight className="size-3 text-faint" aria-hidden />}
                      {courseById[cid].title}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="border-t py-16 lg:py-20">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <h2 id="faq" className="text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight">
              Perguntas frequentes
            </h2>
            <p className="mt-2 text-muted-foreground">Fontes externas que usamos:</p>
            <div className="mt-4 grid gap-3">
              <SourceLabel source="cev" withLink />
              <SourceLabel source="loiane" withLink />
            </div>
          </div>
          <Faq />
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="wrap flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl">A primeira aula demora {firstLesson.duration} minutos.</h2>
            <p className="mt-1 opacity-85">Sem conta e sem instalar nada.</p>
          </div>
          <Link to={`/aprender/logica-programacao/${firstLesson.id}`} viewTransition className="press inline-flex h-12 items-center gap-2 rounded-md bg-primary-foreground px-5 font-medium text-primary hover:opacity-90">
            Abrir a primeira aula <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  )
}
