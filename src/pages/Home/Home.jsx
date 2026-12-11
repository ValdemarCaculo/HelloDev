import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpenText, ChevronDown, ChevronRight, CircleCheck, CircleX, Clock, Flame, FlaskConical, ListChecks, Sparkles, Terminal, TrendingUp, Zap } from 'lucide-react'
import { Button, ProgressBar } from '../../components/ui'
import { LANGS, LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import { courses, courseById, tracks, formatDuration } from '../../data/courses'
import { exercises } from '../../data/exercises'
import { SECTIONS } from '../../data/sections'
import { useProgress } from '../../context/ProgressContext'
import { cn } from '@/lib/utils'

// O editor (CodeMirror) carrega à parte para o texto do topo aparecer logo
const HeroDemo = lazy(() => import('./HeroDemo'))
const CodeBlock = lazy(() => import('../../components/playground/CodeBlock'))

const firstLesson = courseById['logica-programacao'].lessonList[0]

// Números calculados a partir dos dados, nunca escritos à mão
const ORIGINAL_LESSONS = courses.filter((c) => !c.external).reduce((n, c) => n + c.lessonCount, 0)
const TESTED_EXERCISES = exercises.filter((e) => e.evaluation !== 'answer').length

/*
  As quatro fases de uma aula. Cada uma tem a sua cor (as mesmas das secções),
  um ícone e uma pré-visualização do ecrã real que o estudante vai encontrar.
*/
const STEPS = [
  { id: 'ler', title: 'Ler', Icon: BookOpenText, tone: 'tone-courses', text: 'Cada aula explica uma ideia com exemplos curtos. Nada de vídeos de 40 minutos para chegar a um for.' },
  { id: 'experimentar', title: 'Experimentar', Icon: FlaskConical, tone: 'tone-tracks', text: 'Os exemplos são editáveis. Mudas um valor, carregas em Executar e vês o que acontece.' },
  { id: 'resolver', title: 'Resolver', Icon: ListChecks, tone: 'tone-challenges', text: 'No fim há um exercício com testes. Se falhar, mostramos o valor esperado, o obtido e porquê.' },
  { id: 'progredir', title: 'Progredir', Icon: TrendingUp, tone: 'tone-dashboard', text: 'O progresso fica guardado no browser. O painel diz-te sempre qual é o próximo passo.' },
]

const FAQ = [
  ['Preciso de criar conta?', 'Não. Abres uma aula e começas. O progresso, as notas e o código ficam guardados no browser deste dispositivo.'],
  ['Onde corre o meu código?', 'Num Web Worker criado para cada execução e terminado no fim. Não tem acesso à página nem aos teus dados, e pára ao fim de 2,5 segundos se ficar preso num ciclo.'],
  ['Que linguagens posso praticar?', 'JavaScript corre a sério no browser. HTML e CSS são verificados pela estrutura e mostrados numa pré-visualização. Java e Git têm exercícios de resposta fechada, marcados como tal.'],
  ['De onde vêm os cursos externos?', 'Do material público do Curso em Vídeo (Gustavo Guanabara) e de Loiane Groner, sempre com o autor identificado e ligação para a fonte. Não copiamos aulas: escrevemos guias e resumos próprios.'],
  ['Quanto custa?', 'Nada. Os cursos Hello Dev e as fontes que indicamos são gratuitos.'],
]

/* Cabeçalho de secção da landing: rótulo com ícone na cor da secção, título e ligação */
function SectionHead({ id, tone = 'tone-courses', Icon, eyebrow, title, text, link }) {
  return (
    <div className={cn('mb-10 flex flex-wrap items-end justify-between gap-4', tone)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="eyebrow mb-3 flex items-center gap-2 text-(--tone)">
            {Icon && <Icon className="size-4" aria-hidden />}
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="text-[clamp(1.75rem,1.3rem+1.5vw,2.6rem)] leading-[1.1]">
          {title}
        </h2>
        {text && <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{text}</p>}
      </div>
      {link}
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <ul className="grid gap-2">
      {FAQ.map(([q, a], i) => (
        <li key={q} className={cn('rounded-xl border bg-card transition-colors', open === i && 'border-brand-line shadow-card')}>
          <h3 className="text-base font-semibold tracking-normal">
            <button type="button" className="flex min-h-14 w-full items-center justify-between gap-6 px-5 py-3 text-left hover:text-brand" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}
              <span className={cn('grid size-7 flex-none place-items-center rounded-full bg-surface-2 transition-transform duration-300', open === i && 'rotate-180 bg-brand-soft text-brand')}>
                <ChevronDown className="size-4" aria-hidden />
              </span>
            </button>
          </h3>
          <div id={`faq-${i}`} hidden={open !== i}>
            <p className="max-w-[62ch] px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground">{a}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ───────── Pré-visualizações das quatro fases ───────── */

function PreviewRead() {
  return (
    <div className="grid gap-4 p-6 sm:p-8">
      <span className="eyebrow text-brand">Aula 3 · Leitura · 6 min</span>
      <h3 className="text-2xl">Variáveis guardam valores</h3>
      <p className="max-w-[56ch] leading-relaxed text-muted-foreground">
        Uma variável é um nome que aponta para um valor. Com <code className="inline-code">let</code> o valor pode mudar; com <code className="inline-code">const</code> fica fixo.
      </p>
      <Suspense fallback={<div className="h-[96px] rounded-lg border bg-raised" />}>
        <CodeBlock code={"const nome = 'Ana'\nlet idade = 20\nidade = idade + 1 // 21"} />
      </Suspense>
    </div>
  )
}

function PreviewTry() {
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0 border-b lg:border-r lg:border-b-0">
        <div className="flex h-11 items-center justify-between border-b px-4">
          <span className="font-mono text-xs text-muted-foreground">experimenta.js</span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground">
            <Terminal className="size-3.5" aria-hidden /> Executar
          </span>
        </div>
        <Suspense fallback={<div className="h-[150px]" />}>
          <div className="[&_figure]:rounded-none [&_figure]:border-0 [&_figure]:bg-transparent">
            <CodeBlock copy={false} code={'const precos = [4, 12, 7]\nconst total = precos.reduce((a, b) => a + b, 0)\nconsole.log(total)\nconsole.log(total > 20)'} />
          </div>
        </Suspense>
      </div>
      <div className="grid content-start gap-2 bg-raised p-4 font-mono text-[13px]">
        <span className="eyebrow">Consola</span>
        <span className="rounded-md bg-card px-3 py-2">
          <span className="text-faint">›</span> 23
        </span>
        <span className="rounded-md bg-card px-3 py-2">
          <span className="text-faint">›</span> <span className="text-(--syn-keyword)">true</span>
        </span>
        <p className="mt-2 font-sans text-[13px] leading-relaxed text-muted-foreground">Muda o 12 para 2 e executa outra vez.</p>
      </div>
    </div>
  )
}

function PreviewSolve() {
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 border-b lg:border-r lg:border-b-0">
        <div className="flex h-11 items-center border-b px-4 font-mono text-xs text-muted-foreground">somar.js</div>
        <Suspense fallback={<div className="h-[200px]" />}>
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
          <CircleX className="size-3.5 text-destructive" aria-hidden /> somar([1, 2, 3])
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
  )
}

function PreviewProgress() {
  return (
    <div className="grid gap-4 p-6 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:p-8">
      <div className="grid content-start gap-4 rounded-xl border bg-raised p-5">
        <span className="eyebrow">O teu próximo passo</span>
        <div className="flex items-center gap-3">
          <LangMark language="JavaScript" size="sm" />
          <strong className="font-display text-lg">Arrays e ciclos</strong>
        </div>
        <ProgressBar value={40} label="Progresso no curso" />
        <span className="text-sm text-muted-foreground">6 de 15 aulas · 40%</span>
        <span className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
          Continuar <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex items-center gap-3 rounded-xl border bg-raised p-4">
          <span className="icon-tile tone-challenges size-10">
            <Flame className="size-5" aria-hidden />
          </span>
          <div>
            <strong className="block font-display text-xl">4 dias</strong>
            <span className="text-[13px] text-muted-foreground">seguidos a estudar</span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-raised p-4">
          <span className="icon-tile tone-courses size-10">
            <Zap className="size-5" aria-hidden />
          </span>
          <div>
            <strong className="block font-display text-xl">+40 XP</strong>
            <span className="text-[13px] text-muted-foreground">exercício resolvido</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const PREVIEWS = { ler: PreviewRead, experimentar: PreviewTry, resolver: PreviewSolve, progredir: PreviewProgress }

/* Separadores acessíveis (setas, Home, End) que trocam a pré-visualização */
function HowItWorks() {
  const [active, setActive] = useState(2)
  const refs = useRef([])
  const Preview = PREVIEWS[STEPS[active].id]
  const onKey = (e) => {
    const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    let next = null
    if (map[e.key]) next = (active + map[e.key] + STEPS.length) % STEPS.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = STEPS.length - 1
    if (next === null) return
    e.preventDefault()
    setActive(next)
    refs.current[next]?.focus()
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8">
      <div role="tablist" aria-label="Fases de uma aula" aria-orientation="vertical" className="relative grid gap-2" onKeyDown={onKey}>
        {/* linha que liga as fases */}
        <span className="absolute top-8 bottom-8 left-[27px] hidden w-px bg-border lg:block" aria-hidden />
        {STEPS.map((s, i) => {
          const on = i === active
          return (
            <button
              key={s.id}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="tab"
              id={`fase-${s.id}`}
              aria-selected={on}
              aria-controls="fase-painel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(s.tone, 'relative flex items-start gap-4 rounded-xl border border-transparent p-3 text-left transition-[background-color,border-color,box-shadow] duration-200 hover:bg-card', on && 'border-[color-mix(in_oklab,var(--tone)_40%,var(--border))] bg-card shadow-card')}
            >
              <span className={cn('icon-tile relative size-10 bg-card', !on && 'opacity-80')}>
                <s.Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-faint">0{i + 1}</span>
                  <strong className={cn('font-display text-[17px]', on && 'text-(--tone)')}>{s.title}</strong>
                </span>
                <span className={cn('mt-1 block text-sm leading-relaxed text-muted-foreground', !on && 'max-lg:hidden')}>{s.text}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div id="fase-painel" role="tabpanel" aria-labelledby={`fase-${STEPS[active].id}`} className={cn(STEPS[active].tone, 'relative min-w-0')}>
        <div className="absolute -inset-px -z-10 rounded-2xl opacity-70 blur-2xl" style={{ background: 'radial-gradient(60% 60% at 70% 30%, color-mix(in oklab, var(--tone) 22%, transparent), transparent)' }} aria-hidden />
        <div key={active} className="td-reveal overflow-hidden rounded-2xl border bg-card shadow-float" aria-hidden>
          <div className="flex h-10 items-center gap-2 border-b bg-raised px-4 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-(--tone)" />
            Lógica de Programação <ChevronRight className="size-3" /> Repetição <ChevronRight className="size-3" /> {STEPS[active].title}
          </div>
          <Preview />
        </div>
      </div>
    </div>
  )
}

/* ───────── Página ───────── */

export default function Home() {
  const { state } = useProgress()
  const featured = courses.filter((c) => c.featured)
  const resume = state.last && courseById[state.last.courseId]

  return (
    <>
      {/* Herói */}
      <section className="relative isolate overflow-hidden border-b">
        <div className="bg-glow absolute inset-0 -z-10" aria-hidden />
        <div className="bg-grid absolute inset-0 -z-10" aria-hidden />
        <div className="wrap grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16 lg:py-24">
          <div className="min-w-0 max-w-[600px]">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-soft py-1 pr-3 pl-1.5 text-[13px] font-medium text-brand">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                <Sparkles className="size-3" aria-hidden /> Grátis
              </span>
              Aprende a programar no browser, sem instalar nada
            </p>
            <h1 className="mt-6 text-[clamp(2.4rem,1.6rem+3.2vw,4.1rem)] leading-[1.02]">
              Aulas curtas, simples e <span className="text-gradient">práticas.</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">Lês a explicação, mexes no exemplo e escreves a solução no mesmo ecrã. Os testes correm no teu browser e dizem-te o que falhou.</p>
            <div className="mt-9 flex flex-wrap gap-3">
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

            <dl className="mt-12 grid max-w-[520px] grid-cols-3 gap-4 border-t pt-6">
              {[
                [ORIGINAL_LESSONS, 'aulas originais'],
                [TESTED_EXERCISES, 'exercícios com testes'],
                [courses.length, 'cursos gratuitos'],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.1rem)] font-semibold tracking-[-0.03em]">{n}</dd>
                  <dd className="text-[13px] leading-snug text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative min-w-0">
            <div className="absolute -inset-4 -z-10 rounded-[28px] bg-[image:var(--grad-brand)] opacity-25 blur-2xl" aria-hidden />
            <Suspense fallback={<div className="h-[520px] rounded-xl border bg-card" aria-hidden />}>
              <HeroDemo />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Linguagens */}
      <section aria-label="Linguagens disponíveis" className="border-b bg-raised">
        <div className="wrap flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-5 text-sm text-muted-foreground sm:justify-between">
          <span className="eyebrow">Pratica com</span>
          {[
            ['JavaScript', 'JavaScript'],
            ['HTML', 'HTML e CSS'],
            ['Git', 'Git'],
            ['Java', 'Java'],
          ].map(([l, label]) => (
            <span key={l} className="inline-flex items-center gap-2.5 font-medium text-foreground">
              <LangMark language={l} size="sm" /> {label}
            </span>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section aria-labelledby="como" className="py-20 lg:py-28">
        <div className="wrap">
          <SectionHead
            id="como"
            tone="tone-courses"
            Icon={Sparkles}
            eyebrow="Como funciona"
            title="Quatro passos em cada aula"
            text="Escolhe uma fase para ver o ecrã que vais encontrar. O ciclo repete-se até se tornar natural."
            link={
              <Link to="/desafios/soma-array" className="text-link text-[15px]" viewTransition>
                Abrir um exercício <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <HowItWorks />
        </div>
      </section>

      {/* Cursos */}
      <section aria-labelledby="cursos" className="border-y bg-raised py-20 lg:py-28">
        <div className="wrap">
          <SectionHead
            id="cursos"
            tone={SECTIONS.courses.tone}
            Icon={SECTIONS.courses.Icon}
            eyebrow="Cursos em destaque"
            title="Por onde começar"
            text="Se nunca programaste, começa pela Lógica de Programação. Cada curso acaba num projeto pequeno."
            link={
              <Link to="/cursos" className="text-link text-[15px]" viewTransition>
                Ver todos ({courses.length}) <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <ul className="grid gap-4 md:grid-cols-3">
            {featured.map((c, i) => {
              const color = LANGS[c.language]?.color || 'var(--brand)'
              return (
                <li key={c.id}>
                  <Link
                    to={`/cursos/${c.id}`}
                    style={{ '--tone': color }}
                    className="card-interactive group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-6"
                    viewTransition
                  >
                    <span className="absolute inset-x-0 top-0 h-1 bg-(--tone) opacity-80" aria-hidden />
                    <div className="flex items-start justify-between gap-3">
                      <LangMark language={c.language} size="lg" />
                      {i === 0 && <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">Para começar</span>}
                    </div>
                    <h3 className="mt-5 text-xl leading-snug">{c.title}</h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">{c.tagline}</p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-[13px] text-muted-foreground">
                      <LevelMeter level={c.level} />
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpenText className="size-3.5" aria-hidden /> {c.lessonCount} aulas
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" aria-hidden /> {formatDuration(c.duration)}
                      </span>
                      <ArrowRight className="ml-auto size-4 text-faint transition-[color,translate] duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Trilhas */}
      <section aria-labelledby="trilhas" className="py-20 lg:py-28">
        <div className="wrap">
          <SectionHead
            id="trilhas"
            tone={SECTIONS.tracks.tone}
            Icon={SECTIONS.tracks.Icon}
            eyebrow="Trilhas"
            title="Um caminho com princípio, meio e fim"
            text="Sequências de cursos com uma ordem pensada e um objetivo no fim."
            link={
              <Link to="/trilhas" className="text-link text-[15px]" viewTransition>
                Todas as trilhas <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {tracks.slice(0, 4).map((t) => (
              <Link key={t.id} to={`/trilhas#${t.id}`} className="card-interactive tone-tracks group grid gap-5 rounded-2xl border bg-card p-6" viewTransition>
                <div className="flex items-start gap-4">
                  <span className="icon-tile size-11">
                    <SECTIONS.tracks.Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg group-hover:text-cyan">{t.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.outcome}</p>
                  </div>
                </div>
                <ol className="grid gap-2 border-t pt-4" aria-label={`${t.courses.length} cursos`}>
                  {t.courses.map((cid, j) => (
                    <li key={cid + j} className="flex items-center gap-3 text-sm">
                      <span className="grid size-6 flex-none place-items-center rounded-full border bg-raised font-mono text-[11px] text-muted-foreground">{j + 1}</span>
                      <span className="truncate">{courseById[cid].title}</span>
                    </li>
                  ))}
                </ol>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Perguntas frequentes */}
      <section aria-labelledby="faq" className="border-t bg-raised py-20 lg:py-28">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <p className="eyebrow mb-3 text-brand">Dúvidas</p>
            <h2 id="faq" className="text-[clamp(1.75rem,1.3rem+1.5vw,2.6rem)] leading-[1.1]">
              Perguntas frequentes
            </h2>
            <p className="mt-3 text-muted-foreground">Fontes externas que usamos, sempre identificadas:</p>
            <div className="mt-4 grid gap-3">
              <SourceLabel source="cev" withLink />
              <SourceLabel source="loiane" withLink />
            </div>
          </div>
          <Faq />
        </div>
      </section>

      {/* Chamada final */}
      <section className="wrap py-16 lg:py-20">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#1d3fb8_0%,#1a5fd6_45%,#0e7f95_100%)] px-6 py-12 text-white shadow-float sm:px-12">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_70%_90%_at_80%_50%,#000,transparent)]" aria-hidden />
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="flex items-center gap-2 font-mono text-xs tracking-[0.06em] text-white/80 uppercase">
                <CircleCheck className="size-4" aria-hidden /> Sem conta · sem instalar
              </p>
              <h2 className="mt-3 text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] leading-tight">A primeira aula demora {firstLesson.duration} minutos.</h2>
            </div>
            <Link
              to={`/aprender/logica-programacao/${firstLesson.id}`}
              viewTransition
              className="press inline-flex h-12 flex-none items-center gap-2 rounded-lg bg-white px-6 font-semibold text-[#1a3fae] shadow-lg transition-transform hover:-translate-y-0.5"
            >
              Abrir a primeira aula <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
