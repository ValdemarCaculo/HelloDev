import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CircleCheck, CircleX, ExternalLink } from 'lucide-react'
import { Button } from '../../components/ui'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import { courses, courseById, tracks, formatDuration } from '../../data/courses'
import { exercises } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import styles from './Home.module.css'

/* O editor (CodeMirror) carrega num chunk próprio: o texto do herói aparece de imediato */
const HeroDemo = lazy(() => import('./HeroDemo'))
const CodeBlock = lazy(() => import('../../components/playground/CodeBlock'))

const ownCourses = courses.filter((c) => !c.external)
const totalLessons = ownCourses.reduce((s, c) => s + c.lessonCount, 0)
const runnable = exercises.filter((e) => e.evaluation !== 'answer').length

const CYCLE = [
  ['Aprender', 'Um conceito por aula, explicado com exemplos curtos.'],
  ['Explorar', 'Alteras o exemplo no editor ao lado e vês o que muda.'],
  ['Codificar', 'Escreves a tua solução num editor real, com realce e atalhos.'],
  ['Testar', 'O código corre isolado no browser contra testes definidos.'],
  ['Feedback', 'Vês o esperado, o obtido e uma explicação do erro.'],
  ['Evoluir', 'O progresso fica guardado e a próxima aula desbloqueia o passo seguinte.'],
]

const BENEFITS = [
  ['Prática dentro de cada aula', 'Não há "agora abre o teu editor". O exercício está ao lado da explicação, e a explicação continua lá quando precisas de voltar.'],
  ['Feedback que ensina', 'Um teste falhado mostra o valor esperado e o obtido. Erros comuns como "x is not defined" são traduzidos para o que significam.'],
  ['Fontes abertas e identificadas', 'Os cursos originais convivem com material gratuito do Curso em Vídeo e de Loiane Groner — sempre com autor e ligação para a fonte.'],
  ['Sem conta, sem instalação', 'Tudo corre no browser. O progresso, as notas e o código ficam guardados neste dispositivo.'],
]

export default function Home() {
  const { state } = useProgress()
  const featured = courses.filter((c) => c.featured)
  const [lead, ...rest] = featured
  const projects = ownCourses.flatMap((c) => c.projects.map((p) => ({ ...p, course: c })))
  const resume = state.last && courseById[state.last.courseId]

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={`label enter ${styles.kicker}`}>
              <span className={styles.pulse} aria-hidden /> Plataforma de prática de programação
            </p>
            <h1 className="enter">
              Aprende a programar
              <br />
              <span className={styles.heroAccent}>a escrever código.</span>
            </h1>
            <p className={`enter-2 ${styles.heroLead}`}>Cada aula junta a explicação, um editor e testes reais. Lês o conceito, escreves a solução e vês exatamente o que falta para passar.</p>
            <div className={`enter-2 ${styles.heroCtas}`}>
              {resume ? (
                <Button to={`/aprender/${state.last.courseId}/${state.last.lessonId}`} variant="primary" size="lg" iconRight={ArrowRight}>
                  Continuar {resume.title}
                </Button>
              ) : (
                <Button to="/cursos/logica-programacao" variant="primary" size="lg" iconRight={ArrowRight}>
                  Começar a primeira aula
                </Button>
              )}
              <Button to="/cursos" variant="ghost" size="lg">
                Explorar cursos
              </Button>
            </div>
            <dl className={`enter-3 ${styles.facts}`}>
              <div>
                <dt>{totalLessons}</dt>
                <dd>aulas originais</dd>
              </div>
              <div>
                <dt>{runnable}</dt>
                <dd>exercícios com testes</dd>
              </div>
              <div>
                <dt>0</dt>
                <dd>coisas para instalar</dd>
              </div>
            </dl>
          </div>
          <div className={`enter-2 ${styles.heroVisual}`}>
            <Suspense fallback={<div className={styles.demo} style={{ height: 380 }} aria-hidden />}>
              <HeroDemo />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ───────── Ciclo ───────── */}
      <section className={styles.section} aria-labelledby="ciclo">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <h2 id="ciclo">Seis passos, todas as aulas.</h2>
            <p className="muted">Ninguém aprende a programar só a ver vídeos. A plataforma está desenhada à volta de um ciclo curto que repetes até se tornar natural.</p>
          </div>
          <ol className={styles.cycle}>
            {CYCLE.map(([t, d], i) => (
              <li key={t}>
                <span className={styles.cycleNum}>{String(i + 1).padStart(2, '0')}</span>
                <strong>{t}</strong>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Como funciona a prática ───────── */}
      <section className={styles.section} aria-labelledby="pratica">
        <div className={`wrap ${styles.practice}`}>
          <div className={styles.practiceCopy}>
            <h2 id="pratica">Um erro vale mais do que dez explicações.</h2>
            <p className="muted">O playground mostra porque é que o teu código falha — não apenas que falha. Isto é o que vês num exercício de correção de bugs:</p>
            <ol className={styles.anno}>
              <li>
                <span>1</span>
                <div>
                  <strong>O enunciado e os exemplos</strong>
                  <p>O que a função recebe e o que deve devolver, com casos concretos.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>O teu código, a correr isolado</strong>
                  <p>Executado num Web Worker com limite de tempo. Um ciclo infinito não bloqueia a página.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Esperado vs. obtido</strong>
                  <p>Cada teste mostra a diferença. Quando tudo passa, a aula fica concluída e ganhas XP.</p>
                </div>
              </li>
            </ol>
            <Button to="/desafios/soma-array" variant="secondary" iconRight={ArrowRight}>
              Experimentar este exercício
            </Button>
          </div>
          <div className={styles.practiceVisual} aria-hidden>
            <Suspense fallback={<div style={{ height: 190 }} />}>
            <CodeBlock
              title="somar.js"
              copy={false}
              code={'function somar(numeros) {\n  let total = 0\n  for (let i = 0; i <= numeros.length; i++) {\n    total += numeros[i]\n  }\n  return total\n}'}
            />
            </Suspense>
            <div className={styles.fakeTests}>
              <div className={styles.fakeHead}>
                <span>Testes</span>
                <span className={styles.badCount}>0/3</span>
              </div>
              <div className={styles.fakeRow} data-state="fail">
                <CircleX size={14} /> <code>somar([1, 2, 3])</code>
              </div>
              <div className={styles.fakeDiff}>
                <div>
                  <span className="label">Esperado</span>
                  <code>6</code>
                </div>
                <div>
                  <span className="label">Obtido</span>
                  <code data-bad>NaN</code>
                </div>
              </div>
              <div className={styles.fakeExplain}>
                <CircleCheck size={14} />
                <p>
                  Com <code>{'<='}</code>, a última volta lê <code>numeros[3]</code>, que é <code>undefined</code>. E <code>6 + undefined</code> é <code>NaN</code>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Cursos em destaque ───────── */}
      <section className={styles.section} aria-labelledby="destaque">
        <div className="wrap">
          <div className={styles.sectionHeadRow}>
            <h2 id="destaque">Por onde começar</h2>
            <Link to="/cursos" className={styles.textLink} viewTransition>
              Ver os {courses.length} cursos <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className={styles.featured}>
            <SpotlightCard as={Link} to={`/cursos/${lead.id}`} className={styles.featLead} viewTransition>
              <div className={styles.featTop}>
                <LangMark language={lead.language} size="lg" />
                <span className="label">Recomendado para começar</span>
              </div>
              <h3>{lead.title}</h3>
              <p>{lead.description}</p>
              <ul className={styles.featModules}>
                {lead.modules.map((m, i) => (
                  <li key={m.id}>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {m.title}
                    <em>{m.lessons.length} aulas</em>
                  </li>
                ))}
              </ul>
              <div className={styles.featMeta}>
                <LevelMeter level={lead.level} />
                <span>{formatDuration(lead.duration)}</span>
                <span className={styles.featGo}>
                  Ver curso <ArrowUpRight size={16} aria-hidden />
                </span>
              </div>
            </SpotlightCard>
            <div className={styles.featSide}>
              {rest.map((c) => (
                <Link key={c.id} to={`/cursos/${c.id}`} className={styles.featItem} viewTransition>
                  <div className={styles.featItemHead}>
                    <LangMark language={c.language} size="sm" />
                    <LevelMeter level={c.level} />
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.tagline}</p>
                  <span className={styles.featItemMeta}>
                    {c.lessonCount} aulas · {c.exerciseCount} exercícios · {formatDuration(c.duration)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Trilhas ───────── */}
      <section className={styles.section} aria-labelledby="trilhas">
        <div className="wrap">
          <div className={styles.sectionHeadRow}>
            <div>
              <h2 id="trilhas">Trilhas com uma ordem que faz sentido</h2>
              <p className="muted" style={{ marginTop: 8, maxWidth: '56ch' }}>
                Sequências de cursos que dizem o que aprender primeiro — e o que vais saber fazer no fim.
              </p>
            </div>
            <Link to="/trilhas" className={styles.textLink} viewTransition>
              Todas as trilhas <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ul className={styles.tracks}>
            {tracks.slice(0, 4).map((t, i) => (
              <li key={t.id}>
                <Link to={`/trilhas#${t.id}`} className={styles.trackRow} viewTransition>
                  <span className={styles.trackIdx}>{String(i + 1).padStart(2, '0')}</span>
                  <div className={styles.trackMain}>
                    <h3>{t.title}</h3>
                    <p>{t.outcome}</p>
                  </div>
                  <div className={styles.trackChain} aria-label={`${t.courses.length} cursos`}>
                    {t.courses.map((cid, j) => (
                      <span key={cid + j} className={styles.chainItem}>
                        {j > 0 && <span className={styles.chainLine} aria-hidden />}
                        <LangMark language={courseById[cid].language} size="sm" />
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight size={18} className={styles.trackArrow} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Benefícios ───────── */}
      <section className={styles.section} aria-labelledby="porque">
        <div className={`wrap ${styles.benefits}`}>
          <h2 id="porque">Feito para quem quer mesmo aprender.</h2>
          <dl className={styles.benefitList}>
            {BENEFITS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Projetos ───────── */}
      <section className={styles.section} aria-labelledby="projetos">
        <div className={`wrap ${styles.projects}`}>
          <div>
            <h2 id="projetos">O que vais construir</h2>
            <p className="muted" style={{ marginTop: 12, maxWidth: '40ch' }}>
              Cada curso termina com um pequeno projeto que junta o que aprendeste. São pequenos de propósito: terminar algo conta mais do que começar algo grande.
            </p>
          </div>
          <ol className={styles.projectList}>
            {projects.map((p) => (
              <li key={p.title}>
                <Link to={`/cursos/${p.course.id}`} viewTransition>
                  <div>
                    <strong>{p.title}</strong>
                    <p>{p.text}</p>
                  </div>
                  <span className={styles.projectCourse}>
                    <LangMark language={p.course.language} size="sm" />
                    {p.course.title}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Fontes ───────── */}
      <section className={styles.section} aria-labelledby="fontes">
        <div className={`wrap ${styles.sources}`}>
          <h2 id="fontes">Fontes abertas, sempre identificadas</h2>
          <div className={styles.sourceGrid}>
            <div>
              <SourceLabel source="cev" withLink />
              <p>Material público dos cursos de HTML5 e CSS3, JavaScript e Git e GitHub de Gustavo Guanabara: PDFs das aulas, exercícios e desafios publicados no GitHub.</p>
            </div>
            <div>
              <SourceLabel source="loiane" withLink />
              <p>Cursos gratuitos de Java Básico, Estrutura de Dados e Algoritmos com Java e Modern Angular, com código-fonte e listas de exercícios públicas.</p>
            </div>
            <div>
              <span className="label">A nossa regra</span>
              <p>Não copiamos aulas de terceiros. Escrevemos guias e resumos originais e apontamos para o material na fonte. Durações e números de aulas externas só aparecem se estiverem escritos lá.</p>
            </div>
          </div>
          <a href="https://github.com/gustavoguanabara/html-css" className={styles.textLink} target="_blank" rel="noreferrer noopener">
            Ver um exemplo de fonte <ExternalLink size={14} aria-hidden />
          </a>
        </div>
      </section>

      {/* ───────── CTA final ───────── */}
      <section className={styles.final}>
        <div className={`wrap ${styles.finalInner}`}>
          <h2>
            A primeira aula demora <span className={styles.heroAccent}>{courseById['logica-programacao'].lessonList[0].duration} minutos</span>.
          </h2>
          <Button to="/aprender/logica-programacao/lp-algoritmo" variant="primary" size="lg" iconRight={ArrowRight}>
            Abrir a primeira aula
          </Button>
        </div>
      </section>
    </>
  )
}
