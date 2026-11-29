/*
  Landing — plano "software" da Taste Skill:
  herói sozinho no 1.º ecrã com o produto real · app-frame grande · bento ·
  cursos · trilhas · FAQ (secção calma) · fecho tipográfico.
  Um efeito (FaultyTerminal) no herói, um momento (DecryptedText) no fecho.
*/
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BookOpen, CircleCheck, CircleX, Code2, FlaskConical, MessageSquareText, TrendingUp, Compass } from 'lucide-react'
import { SiCss, SiGit, SiHtml5, SiJavascript, SiOpenjdk, SiTypescript, SiGithub } from 'react-icons/si'
import { Button } from '../../components/ui'
import { LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import RotatingText from '../../components/reactbits/RotatingText'
import DecryptedText from '../../components/reactbits/DecryptedText'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import LogoLoop from '../../components/reactbits/LogoLoop'
import StarBorder from '../../components/reactbits/StarBorder'
import StatusMark from '../../components/reactbits/StatusMark'
import { courses, courseById, tracks, formatDuration } from '../../data/courses'
import { exercises } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import { useShown } from '../../hooks/useShown'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '@/lib/utils'

/* O editor (CodeMirror) e o shader carregam em chunks próprios: o texto do herói aparece de imediato */
const HeroDemo = lazy(() => import('./HeroDemo'))
const CodeBlock = lazy(() => import('../../components/playground/CodeBlock'))
const FaultyTerminal = lazy(() => import('../../components/reactbits/FaultyTerminal'))
const MagicBento = lazy(() => import('../../components/reactbits/MagicBento'))

const ownCourses = courses.filter((c) => !c.external)
const totalLessons = ownCourses.reduce((s, c) => s + c.lessonCount, 0)
const runnable = exercises.filter((e) => e.evaluation !== 'answer').length
const firstLesson = courseById['logica-programacao'].lessonList[0]

const TECH = [
  { node: <SiJavascript color="#F7DF1E" />, title: 'JavaScript' },
  { node: <SiHtml5 color="#E34F26" />, title: 'HTML' },
  { node: <SiCss color="#663399" />, title: 'CSS' },
  { node: <SiGit color="#F05032" />, title: 'Git' },
  { node: <SiGithub />, title: 'GitHub' },
  { node: <SiOpenjdk />, title: 'Java' },
  { node: <SiTypescript color="#3178C6" />, title: 'TypeScript' },
]

const FAQ = [
  ['Preciso de criar conta?', 'Não. Abres uma aula e começas. O progresso, as notas e o código ficam guardados no browser deste dispositivo.'],
  ['Onde corre o meu código?', 'Num Web Worker isolado, criado para cada execução e terminado no fim. Não tem acesso à página nem aos teus dados, e pára ao fim de 2,5 segundos se ficar preso num ciclo.'],
  ['Que linguagens posso praticar?', 'JavaScript corre a sério no browser. HTML e CSS são verificados pela estrutura e mostrados numa pré-visualização. Java e Git têm exercícios de resposta fechada, marcados como tal.'],
  ['De onde vêm os cursos externos?', 'Do material público do Curso em Vídeo (Gustavo Guanabara) e de Loiane Groner, sempre com o autor identificado e ligação para a fonte. Não copiamos aulas: escrevemos guias e resumos próprios.'],
  ['Quanto custa?', 'Nada. Os cursos Hello Dev e as fontes que indicamos são gratuitos.'],
]

/* ───────── Fragmentos de UI para o bento (Taste Skill: o produto em cada cartão) ───────── */
const Frag = ({ children, className }) => <div className={cn('rounded-md border bg-background/70 p-3 font-mono text-[12px] leading-relaxed', className)}>{children}</div>

const BENTO_VISUALS = {
  aprender: (
    <Frag>
      <span className="text-faint">// Aula 3 · Arrays</span>
      <br />
      <span className="tok-kw">const</span> notas = [<span className="tok-num">12</span>, <span className="tok-num">17</span>, <span className="tok-num">9</span>]
      <br />
      notas[<span className="tok-num">0</span>] <span className="text-faint">→</span> <span className="tok-num">12</span>
    </Frag>
  ),
  testar: (
    <Frag className="grid gap-1.5">
      {[
        ['somar([1, 2, 3])', true],
        ['somar([])', true],
        ['somar([-4, 4])', false],
      ].map(([l, ok]) => (
        <span key={l} className={cn('flex items-center gap-2 rounded px-2 py-1', ok ? 'bg-success-soft' : 'bg-danger-soft')}>
          {ok ? <CircleCheck className="size-3.5 text-success" /> : <CircleX className="size-3.5 text-destructive" />}
          {l}
        </span>
      ))}
    </Frag>
  ),
  feedback: (
    <Frag className="grid grid-cols-2 gap-2 p-2">
      <span className="rounded border bg-card px-2 py-1.5">
        <span className="eyebrow block">Esperado</span>
        <span className="text-success">6</span>
      </span>
      <span className="rounded border bg-card px-2 py-1.5">
        <span className="eyebrow block">Obtido</span>
        <span className="text-destructive">NaN</span>
      </span>
    </Frag>
  ),
  explorar: (
    <Frag className="grid gap-1">
      <span>
        <span className="text-faint">›</span> console.log(notas.length)
      </span>
      <span className="text-brand">3</span>
    </Frag>
  ),
  codificar: (
    <div className="flex items-center gap-1.5 font-mono text-[12px] text-muted-foreground">
      <kbd className="rounded border bg-background px-2 py-1">⌘</kbd>
      <kbd className="rounded border bg-background px-2 py-1">↵</kbd>
      <span className="ml-1">executa</span>
    </div>
  ),
  evoluir: (
    <Frag className="flex items-end justify-between gap-1 p-3">
      {[30, 55, 20, 70, 45, 85, 60].map((h, i) => (
        <span key={i} className={cn('w-full rounded-sm', i === 5 ? 'bg-brand' : 'bg-surface-3')} style={{ height: h * 0.7 }} />
      ))}
    </Frag>
  ),
}

const BENTO = [
  { label: '01 · Aprender', icon: <BookOpen className="size-3.5" />, title: 'Um conceito por aula', description: 'Explicado com exemplos curtos que podes alterar logo ali.', visual: BENTO_VISUALS.aprender, colSpan: 2 },
  { label: '03 · Testar', icon: <FlaskConical className="size-3.5" />, title: 'Testes reais', description: 'O teu código corre isolado contra casos definidos.', visual: BENTO_VISUALS.testar, rowSpan: 2 },
  { label: '02 · Explorar', icon: <Compass className="size-3.5" />, title: 'Mexe no exemplo', description: 'O editor "Experimenta" corre o código sem afetar o progresso.', visual: BENTO_VISUALS.explorar },
  { label: '04 · Feedback', icon: <MessageSquareText className="size-3.5" />, title: 'Esperado vs. obtido', description: 'A diferença e uma explicação do erro em português.', visual: BENTO_VISUALS.feedback },
  { label: '05 · Codificar', icon: <Code2 className="size-3.5" />, title: 'Um editor a sério', description: 'Realce, fecho de parênteses e atalho para executar.', visual: BENTO_VISUALS.codificar },
  { label: '06 · Evoluir', icon: <TrendingUp className="size-3.5" />, title: 'Progresso guardado', description: 'XP, sequência de dias e a próxima aula à espera.', visual: BENTO_VISUALS.evoluir },
]

const BENTO_THEME = {
  '--mb-surface': 'var(--card)',
  '--mb-edge': 'var(--border)',
  '--mb-highlight': 'transparent',
  '--mb-shadow': 'none',
  '--mb-ink': 'var(--foreground)',
  '--mb-muted': 'var(--muted-foreground)',
  '--mb-faint': 'var(--faint)',
  '--mb-line': 'var(--border)',
  '--mb-well': 'var(--muted)',
  '--mb-well-edge': 'var(--border)',
}

/* Secção = um ecrã (Taste Skill, regra 3): h2 no topo, conteúdo a seguir */
function Screen({ id, children, className, label }) {
  return (
    <section id={id} aria-labelledby={label} className={cn('flex min-h-[100svh] flex-col justify-center py-24 lg:py-28', className)}>
      <div className="wrap">{children}</div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <ul className="divide-y border-y">
      {FAQ.map(([q, a], i) => (
        <li key={q} className="t-acc" data-open={String(open === i)}>
          <h3 className="font-sans text-base tracking-normal">
            <button type="button" className="t-acc-head flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left text-[17px] font-medium transition-colors hover:text-brand" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}
              <span className="t-acc-chevron text-muted-foreground" aria-hidden>
                <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 6.5L8 10.5L12 6.5" />
                </svg>
              </span>
            </button>
          </h3>
          <div id={`faq-${i}`} className="t-acc-panel" inert={open !== i ? true : undefined}>
            <div className="t-acc-panel-inner">
              <p className="max-w-[62ch] pb-5 text-[15px] leading-relaxed text-muted-foreground">{a}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Home() {
  const { state } = useProgress()
  const theme = useTheme()
  const shown = useShown()
  const featured = courses.filter((c) => c.featured)
  const [lead, ...rest] = featured
  const resume = state.last && courseById[state.last.courseId]

  return (
    <>
      {/* ───────── Herói ───────── */}
      <section className="relative isolate flex min-h-[calc(100svh-var(--nav-h))] flex-col overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_40%,black_20%,transparent_75%)] dark:opacity-45" aria-hidden>
          <Suspense fallback={null}>
            <FaultyTerminal
              tint={theme === 'light' ? '#0b6bcb' : '#7cc8ff'}
              lightMode={theme === 'light'}
              glyphs="characters"
              scale={1.6}
              gridMul={[2, 1]}
              digitSize={1.3}
              timeScale={0.25}
              scanlineIntensity={0.2}
              glitchAmount={0.4}
              flickerAmount={0.5}
              curvature={0}
              brightness={theme === 'light' ? 0.5 : 0.7}
              mouseStrength={0.25}
              vignette={0.4}
              clickEffect="none"
            />
          </Suspense>
        </div>

        <div className="wrap grid flex-1 grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[1fr_minmax(0,500px)] lg:gap-16">
          <div className={cn('t-stagger max-w-[620px]', shown && 'is-shown')}>
            <p className="t-stagger-line eyebrow mb-6 inline-flex! items-center gap-2 text-brand!">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Plataforma de prática de programação
            </p>
            <h1 className="t-stagger-line t-stagger-line--2 text-[clamp(2.6rem,1.6rem+3.6vw,4.4rem)] leading-[1.02] tracking-[-0.035em]">
              Aprende a programar a escrever código.
            </h1>
            <p className="t-stagger-line mt-6 flex flex-wrap items-center gap-x-2 text-lg text-muted-foreground sm:text-xl" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 2)' }}>
              Cursos de
              <RotatingText
                texts={['HTML e CSS', 'Git', 'Java', 'JavaScript']}
                loop={false}
                animatePresenceMode="popLayout"
                rotationInterval={2200}
                mainClassName="inline-flex overflow-hidden rounded-md border border-brand-line bg-brand-soft px-2 py-0.5 font-mono text-[0.9em] text-brand"
                staggerDuration={0.02}
                transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              />
              com testes em cada aula.
            </p>
            <div className="t-stagger-line mt-9 flex flex-wrap gap-3" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 3)' }}>
              {resume ? (
                <Button to={`/aprender/${state.last.courseId}/${state.last.lessonId}`} variant="primary" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
                  Continuar {resume.title}
                </Button>
              ) : (
                <Button to="/cursos/logica-programacao" variant="primary" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
                  Começar a primeira aula
                </Button>
              )}
              <Button to="/cursos" variant="outline" size="lg" className="w-full bg-background/60 backdrop-blur sm:w-auto">
                Ver os {courses.length} cursos
              </Button>
            </div>
            <dl className="t-stagger-line mt-12 grid max-w-md grid-cols-3 gap-4 border-t pt-6 sm:gap-6" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 4)' }}>
              {[
                [totalLessons, 'aulas originais'],
                [runnable, 'exercícios com testes'],
                [0, 'coisas para instalar'],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-3xl font-medium tabular-nums">{n}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-muted-foreground">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={cn('t-stagger', shown && 'is-shown')}>
            <div className="t-stagger-line" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 3)' }}>
              <Suspense fallback={<div className="h-[520px] rounded-xl border bg-card" aria-hidden />}>
                <HeroDemo />
              </Suspense>
            </div>
          </div>
        </div>

        <div className="border-t bg-background/60 py-5 backdrop-blur-sm">
          <div className="wrap flex items-center gap-6">
            <span className="eyebrow hidden flex-none sm:block">O que vais praticar</span>
            <LogoLoop logos={TECH} speed={40} logoHeight={22} gap={44} labels="inline" pauseOnHover fadeOut ariaLabel="Tecnologias dos cursos" className="min-w-0 flex-1 text-sm text-muted-foreground" />
          </div>
        </div>
      </section>

      {/* ───────── App-frame: o produto em grande ───────── */}
      <Screen label="pratica" className="border-t bg-raised">
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <span className="eyebrow">Correção de bugs</span>
            <h2 id="pratica" className="mt-3 max-w-[18ch] text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05]">
              Vês porque falha, não só que falha.
            </h2>
          </div>
          <Link to="/desafios/soma-array" className="text-link text-[15px]" viewTransition>
            Experimentar este exercício <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border bg-card shadow-2xl shadow-black/30" aria-hidden>
          <div className="flex h-10 items-center gap-3 border-b bg-raised px-4">
            <span className="flex gap-1.5">
              <i className="size-2.5 rounded-full bg-surface-3" />
              <i className="size-2.5 rounded-full bg-surface-3" />
              <i className="size-2.5 rounded-full bg-surface-3" />
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              Lógica de Programação <span className="text-faint">/</span> Repetição <span className="text-faint">/</span> Somar uma lista
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)_340px]">
            <aside className="hidden border-r bg-raised/60 p-3 lg:block">
              <span className="eyebrow block px-2 pb-2">03 · Repetição</span>
              {[
                ['Ciclos for e while', 'done'],
                ['Somar uma lista', 'running'],
                ['FizzBuzz', 'pending'],
                ['Curso em Vídeo: ciclos', 'pending'],
              ].map(([t, st]) => (
                <div key={t} className={cn('flex items-center gap-2.5 rounded-md px-2 py-2 text-[13px]', st === 'running' ? 'bg-accent text-foreground' : 'text-muted-foreground')}>
                  <StatusMark status={st} progress={st === 'running' ? 0.3 : undefined} size={15} color="var(--faint)" doneColor="var(--success)" strike={false} />
                  {t}
                </div>
              ))}
            </aside>
            <div className="min-w-0 border-b lg:border-r lg:border-b-0">
              <div className="flex h-11 items-center justify-between border-b px-4">
                <span className="font-mono text-xs text-muted-foreground">somar.js</span>
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground">Executar</span>
              </div>
              <Suspense fallback={<div className="h-[230px]" />}>
                <div className="[&_figure]:rounded-none [&_figure]:border-0 [&_figure]:bg-transparent">
                  <CodeBlock copy={false} code={'function somar(numeros) {\n  let total = 0\n  for (let i = 0; i <= numeros.length; i++) {\n    total += numeros[i]\n  }\n  return total\n}'} />
                </div>
              </Suspense>
            </div>
            <div className="grid content-start gap-2 p-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-muted-foreground">Testes</span>
                <span className="text-destructive">0/3</span>
              </div>
              <div className="flex items-center gap-2 rounded-md bg-danger-soft px-2.5 py-1.5 font-mono text-[12.5px]">
                <CircleX className="size-3.5 text-destructive" /> somar([1, 2, 3])
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border bg-background px-3 py-2">
                  <span className="eyebrow block">Esperado</span>
                  <code className="font-mono text-sm text-success">6</code>
                </div>
                <div className="rounded-md border bg-background px-3 py-2">
                  <span className="eyebrow block">Obtido</span>
                  <code className="font-mono text-sm text-destructive">NaN</code>
                </div>
              </div>
              <div className="mt-1 grid grid-cols-[auto_1fr] gap-2.5 rounded-md border border-brand-line bg-brand-soft p-3 text-[13px] leading-relaxed">
                <CircleCheck className="mt-0.5 size-4 text-brand" />
                <p>
                  Com <code className="inline-code">{'<='}</code>, a última volta lê <code className="inline-code">numeros[3]</code>, que é <code className="inline-code">undefined</code>. E <code className="inline-code">6 + undefined</code> é <code className="inline-code">NaN</code>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Screen>

      {/* ───────── Bento: o ciclo de cada aula ───────── */}
      <Screen label="ciclo">
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow">Como funciona uma aula</span>
          <h2 id="ciclo" className="mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05]">
            Seis passos, todas as aulas.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">Lês, mexes, escreves e testas. O ciclo é curto de propósito, para o repetires até sair sem pensar.</p>
        </div>
        <Suspense fallback={<div className="h-[432px] rounded-xl border bg-card" aria-hidden />}>
          <MagicBento items={BENTO} columns={4} rowHeight={200} gap={12} radius={10} theme={theme} glowColor={theme === 'light' ? '#0b6bcb' : '#7cc8ff'} spotlightRadius={260} enableStars={false} clickEffect={false} textAutoHide={false} style={BENTO_THEME} />
        </Suspense>
      </Screen>

      {/* ───────── Cursos ───────── */}
      <Screen label="destaque" className="border-t bg-raised">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">Cursos</span>
            <h2 id="destaque" className="mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05]">
              Por onde começar
            </h2>
            <p className="mt-4 max-w-[40ch] text-lg text-muted-foreground">Se nunca programaste, a Lógica de Programação leva-te do zero ao primeiro ciclo. Cada curso acaba num projeto pequeno.</p>
            <Link to="/cursos" className="text-link mt-8 text-[15px]" viewTransition>
              Ver os {courses.length} cursos <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-3">
            <SpotlightCard theme={theme} spotlightColor={theme === 'light' ? 'rgba(11,107,203,0.18)' : 'rgba(124,200,255,0.22)'} className="rounded-xl! border! border-border! bg-card! p-0!">
              <Link to={`/cursos/${lead.id}`} className="group block p-6 sm:p-8" viewTransition>
                <div className="flex items-center justify-between gap-4">
                  <LangMark language={lead.language} size="lg" />
                  <span className="eyebrow text-brand!">Recomendado para começar</span>
                </div>
                <h3 className="mt-6 text-2xl sm:text-3xl">{lead.title}</h3>
                <p className="mt-3 max-w-[52ch] text-muted-foreground">{lead.description}</p>
                <ol className="mt-6 grid gap-0 border-t">
                  {lead.modules.map((m, i) => (
                    <li key={m.id} className="flex items-center gap-4 border-b py-3 text-sm">
                      <span className="font-mono text-xs text-faint">{String(i + 1).padStart(2, '0')}</span>
                      <span className="flex-1">{m.title}</span>
                      <span className="font-mono text-xs text-muted-foreground">{m.lessons.length} aulas</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
                  <LevelMeter level={lead.level} />
                  <span>{formatDuration(lead.duration)}</span>
                  <span className="ml-auto inline-flex items-center gap-1 font-medium text-brand">
                    Ver curso <ArrowUpRight className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </span>
                </div>
              </Link>
            </SpotlightCard>
            <div className="grid gap-3 sm:grid-cols-2">
              {rest.map((c) => (
                <Link key={c.id} to={`/cursos/${c.id}`} className="lift group grid gap-3 rounded-xl border bg-card p-5 hover:border-brand-line" viewTransition>
                  <div className="flex items-center justify-between">
                    <LangMark language={c.language} size="sm" />
                    <LevelMeter level={c.level} />
                  </div>
                  <h3 className="text-lg">{c.title}</h3>
                  <p className="text-sm text-muted-foreground">{c.tagline}</p>
                  <span className="mt-auto font-mono text-xs text-faint">
                    {c.lessonCount} aulas · {c.exerciseCount} exercícios · {formatDuration(c.duration)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Screen>

      {/* ───────── Trilhas ───────── */}
      <Screen label="trilhas">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="eyebrow">Trilhas</span>
            <h2 id="trilhas" className="mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05]">
              Uma ordem que faz sentido
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">Sequências de cursos que dizem o que aprender primeiro e o que vais saber fazer no fim.</p>
          </div>
          <Link to="/trilhas" className="text-link text-[15px]" viewTransition>
            Todas as trilhas <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="border-t">
          {tracks.slice(0, 4).map((t, i) => (
            <li key={t.id}>
              <Link to={`/trilhas#${t.id}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 border-b py-6 transition-colors hover:bg-card/60 sm:gap-8 sm:px-3 md:grid-cols-[auto_1fr_auto_auto]" viewTransition>
                <span className="font-mono text-sm text-faint">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <h3 className="text-xl transition-colors group-hover:text-brand">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.outcome}</p>
                </div>
                <div className="hidden items-center md:flex" aria-label={`${t.courses.length} cursos`}>
                  {t.courses.map((cid, j) => (
                    <span key={cid + j} className="flex items-center">
                      {j > 0 && <span className="h-px w-5 bg-border" aria-hidden />}
                      <LangMark language={courseById[cid].language} size="sm" />
                    </span>
                  ))}
                </div>
                <ArrowUpRight className="size-5 text-faint transition-[color,translate] duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Screen>

      {/* ───────── FAQ (secção calma) ───────── */}
      <Screen label="faq" className="border-t bg-raised">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <span className="eyebrow">Perguntas</span>
            <h2 id="faq" className="mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05]">
              Antes de começares
            </h2>
            <div className="mt-8 grid gap-3">
              <SourceLabel source="cev" withLink />
              <SourceLabel source="loiane" withLink />
            </div>
          </div>
          <Faq />
        </div>
      </Screen>

      {/* ───────── Fecho tipográfico (momento) ───────── */}
      <section className="flex min-h-[80svh] items-center border-t py-24">
        <div className="wrap grid gap-10">
          <h2 className="max-w-[16ch] text-[clamp(2.6rem,1.4rem+5vw,6rem)] leading-[0.98] tracking-[-0.04em]">
            A primeira aula demora{' '}
            <DecryptedText text={`${firstLesson.duration} minutos.`} animateOn="view" sequential revealDirection="start" speed={45} characters="0123456789{}[]<>/=;" className="text-brand" encryptedClassName="text-faint" parentClassName="whitespace-nowrap" />
          </h2>
          <div className="flex flex-wrap items-center gap-6">
            <StarBorder as={Link} to={`/aprender/logica-programacao/${firstLesson.id}`} viewTransition theme={theme} color={theme === 'light' ? '#0b6bcb' : '#7cc8ff'} radius={6} duration={5} className="press p-0! text-[15px]" backgroundColor="var(--primary)" textColor="var(--primary-foreground)" borderColor="var(--brand-line)">
              <span className="relative z-[1] inline-flex h-12 items-center gap-2 px-6 font-medium">
                Abrir a primeira aula <ArrowRight className="size-4" aria-hidden />
              </span>
            </StarBorder>
            <span className="text-sm text-muted-foreground">Sem conta. Sem instalar nada.</span>
          </div>
        </div>
      </section>
    </>
  )
}
