import { lessons } from './lessons'
import { exerciseById } from './exercises'

export const LEVELS = {
  iniciante: 'Iniciante',
  intermedio: 'Intermédio',
  avancado: 'Avançado',
}

export const CATEGORIES = {
  fundamentos: 'Fundamentos',
  web: 'Desenvolvimento Web',
  ferramentas: 'Ferramentas',
  algoritmos: 'Algoritmos',
  poo: 'Orientação a Objetos',
  backend: 'Backend',
  frontend: 'Frameworks Frontend',
}

const rawCourses = [
  {
    id: 'logica-programacao',
    title: 'Lógica de Programação',
    tagline: 'Pensa como um programador antes de escreveres a primeira linha.',
    description:
      'O ponto de partida. Aprendes a decompor problemas em passos, a usar variáveis, decisões e ciclos — e escreves código desde a segunda aula, com testes que te dizem se acertaste.',
    language: 'JavaScript',
    level: 'iniciante',
    category: 'fundamentos',
    source: 'hellodev',
    featured: true,
    objectives: ['Decompor um problema em entradas, processamento e saídas', 'Usar variáveis e os tipos primitivos de JavaScript', 'Controlar o fluxo com if/else e operadores lógicos', 'Repetir instruções com for e while sem cair em ciclos infinitos'],
    skills: ['Algoritmos', 'Variáveis', 'Condições', 'Ciclos', 'Depuração'],
    prerequisites: ['Nenhum. Só precisas de um browser.'],
    projects: [{ title: 'Calculadora de descontos', text: 'Um programa que calcula preços finais com regras de desconto.' }],
    modules: [
      { id: 'm1', title: 'O que é programar', description: 'Algoritmos, sequência e o primeiro programa.', lessons: ['lp-algoritmo', 'lp-problema-codigo', 'lp-quiz-algoritmos'] },
      { id: 'm2', title: 'Variáveis e decisões', description: 'Guardar valores e escolher caminhos.', lessons: ['lp-variaveis', 'lp-condicoes', 'lp-pratica-par', 'lp-pratica-nota'] },
      { id: 'm3', title: 'Repetição', description: 'Ciclos e o clássico FizzBuzz.', lessons: ['lp-ciclos', 'lp-pratica-soma', 'lp-pratica-fizz', 'lp-externa-cev'] },
    ],
  },
  {
    id: 'javascript-essencial',
    title: 'JavaScript Essencial',
    tagline: 'Funções, strings, arrays e objetos — a base de tudo o que vem depois.',
    description:
      'Um curso prático sobre as quatro estruturas que vais usar todos os dias em JavaScript. Cada conceito é seguido de exercícios com testes reais: escrever funções, completar código e corrigir bugs.',
    language: 'JavaScript',
    level: 'iniciante',
    category: 'web',
    source: 'hellodev',
    featured: true,
    objectives: ['Escrever funções que recebem parâmetros e devolvem valores', 'Manipular texto com os métodos de string', 'Transformar listas com map, filter e reduce', 'Modelar dados com objetos e arrays de objetos'],
    skills: ['Funções', 'Strings', 'Arrays', 'Objetos', 'Métodos funcionais'],
    prerequisites: ['Lógica de Programação, ou noções de variáveis e condições'],
    projects: [{ title: 'Carrinho de compras', text: 'Calcular o total de um carrinho a partir de uma lista de produtos.' }],
    modules: [
      { id: 'm1', title: 'Funções', description: 'Dar nome a passos e devolver valores.', lessons: ['js-funcoes', 'js-pratica-saudacao', 'js-pratica-dobro', 'js-quiz-funcoes'] },
      { id: 'm2', title: 'Strings', description: 'Ler, transformar e validar texto.', lessons: ['js-strings', 'js-pratica-vogais', 'js-pratica-inverter'] },
      { id: 'm3', title: 'Arrays', description: 'Listas, índices e métodos funcionais.', lessons: ['js-arrays', 'js-pratica-soma', 'js-pratica-filtrar', 'js-pratica-maior'] },
      { id: 'm4', title: 'Objetos', description: 'Dados com nome e estrutura.', lessons: ['js-objetos', 'js-pratica-perfil', 'js-pratica-carrinho', 'js-externa-cev'] },
    ],
  },
  {
    id: 'html-css',
    title: 'HTML e CSS: a tua primeira página',
    tagline: 'Estrutura com significado, estilo com intenção.',
    description:
      'Aprende a estruturar conteúdo com HTML semântico e a estilizá-lo com CSS. Os exercícios têm pré-visualização ao vivo e são verificados por análise da estrutura do teu código.',
    language: 'HTML',
    level: 'iniciante',
    category: 'web',
    source: 'hellodev',
    featured: false,
    objectives: ['Perceber como o browser transforma HTML no DOM', 'Escolher etiquetas pelo significado', 'Escrever seletores CSS e entender a cascata'],
    skills: ['HTML semântico', 'Acessibilidade básica', 'Seletores CSS', 'Cascata'],
    prerequisites: ['Nenhum'],
    projects: [{ title: 'Página de apresentação', text: 'Uma página pessoal com título, lista de interesses e ligações.' }],
    modules: [
      { id: 'm1', title: 'Estrutura', description: 'HTML, DOM e semântica.', lessons: ['hc-browser', 'hc-pratica-pagina', 'hc-pratica-lista'] },
      { id: 'm2', title: 'Estilo', description: 'CSS, seletores e cascata.', lessons: ['hc-css', 'hc-pratica-css', 'hc-externa-cev'] },
    ],
  },
  {
    id: 'git-github',
    title: 'Git e GitHub na prática',
    tagline: 'Nunca mais "site-final-v3.zip".',
    description: 'O essencial de controlo de versões: o que é um repositório, o ciclo add → commit → push e como o GitHub encaixa no fluxo de trabalho.',
    language: 'Git',
    level: 'iniciante',
    category: 'ferramentas',
    source: 'hellodev',
    featured: false,
    objectives: ['Distinguir Git de GitHub', 'Usar o ciclo add, commit e push', 'Escrever mensagens de commit úteis'],
    skills: ['Controlo de versões', 'Linha de comandos', 'Colaboração'],
    prerequisites: ['Nenhum'],
    projects: [{ title: 'Publicar a tua página', text: 'Versionar a página do curso de HTML e publicá-la num repositório.' }],
    modules: [{ id: 'm1', title: 'Controlo de versões', description: 'Porquê, como e onde.', lessons: ['git-porque', 'git-ciclo', 'git-pratica-commit', 'git-pratica-ordem', 'git-externa-cev'] }],
  },
  {
    id: 'algoritmos-estruturas',
    title: 'Algoritmos e Estruturas de Dados',
    tagline: 'Escrever código que continua rápido quando os dados crescem.',
    description: 'Complexidade, pilhas, filas e busca binária, com desafios avançados avaliados por testes. Para quem já domina arrays e funções.',
    language: 'JavaScript',
    level: 'intermedio',
    category: 'algoritmos',
    source: 'hellodev',
    featured: true,
    objectives: ['Ler e comparar complexidade com Big O', 'Usar pilhas e filas para resolver problemas', 'Implementar busca binária'],
    skills: ['Big O', 'Pilhas', 'Filas', 'Busca binária'],
    prerequisites: ['JavaScript Essencial'],
    projects: [{ title: 'Validador de expressões', text: 'Verificar se uma expressão tem parênteses equilibrados.' }],
    modules: [
      { id: 'm1', title: 'Complexidade', description: 'Porque é que alguns programas são lentos.', lessons: ['ae-bigo', 'ae-pratica-unicos'] },
      { id: 'm2', title: 'Pilhas e filas', description: 'Listas com regras.', lessons: ['ae-pilhas', 'ae-pratica-parenteses'] },
      { id: 'm3', title: 'Procurar', description: 'Dividir para encontrar.', lessons: ['ae-busca', 'ae-pratica-busca', 'ae-externa-loiane'] },
    ],
  },
  {
    id: 'poo-javascript',
    title: 'Programação Orientada a Objetos',
    tagline: 'Organizar código à volta das coisas que ele representa.',
    description: 'Classes, instâncias, encapsulamento e os quatro pilares da POO, com exemplos em JavaScript e ponte para Java.',
    language: 'JavaScript',
    level: 'intermedio',
    category: 'poo',
    source: 'hellodev',
    featured: false,
    objectives: ['Criar classes com constructor e métodos', 'Proteger estado com campos privados', 'Explicar encapsulamento, abstração, herança e polimorfismo'],
    skills: ['Classes', 'Encapsulamento', 'Herança', 'Polimorfismo'],
    prerequisites: ['JavaScript Essencial'],
    projects: [{ title: 'Conta bancária', text: 'Uma classe com regras de depósito e levantamento.' }],
    modules: [
      { id: 'm1', title: 'Classes e objetos', description: 'Moldes, instâncias e estado.', lessons: ['poo-classes', 'poo-pratica-conta'] },
      { id: 'm2', title: 'Os pilares', description: 'As ideias por trás da POO.', lessons: ['poo-pilares', 'poo-quiz', 'poo-externa-loiane'] },
    ],
  },

  /* Cursos curados de fontes externas */
  {
    id: 'java-basico-loiane',
    title: 'Java Básico',
    tagline: 'O curso gratuito de Java de Loiane Groner, com um guia de entrada.',
    description:
      'Curso gratuito de Java para iniciantes, criado por Loiane Groner e publicado no loiane.training. No Hello Dev encontras um guia de entrada original, um exercício de verificação e as ligações para o curso, código-fonte e exercícios.',
    language: 'Java',
    level: 'iniciante',
    category: 'backend',
    source: 'loiane',
    featured: false,
    objectives: ['Perceber a estrutura de um programa Java', 'Conhecer os tipos primitivos e a tipagem estática', 'Saber onde encontrar o curso completo e os exercícios'],
    skills: ['Java', 'Tipagem estática', 'Compilação'],
    prerequisites: ['Lógica de Programação recomendada'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do curso', description: 'Onde está o curso e como começar.', lessons: ['jb-sobre', 'jb-resumo', 'jb-pratica-divisao'] }],
  },
  {
    id: 'estruturas-dados-java-loiane',
    title: 'Estrutura de Dados e Algoritmos com Java',
    tagline: 'Vetores, pilhas, filas e listas encadeadas, por Loiane Groner.',
    description: 'Playlist pública e código-fonte do curso de Loiane Groner, com listas de exercícios em PDF. Inclui um mapa original das estruturas para te orientares.',
    language: 'Java',
    level: 'intermedio',
    category: 'algoritmos',
    source: 'loiane',
    featured: false,
    objectives: ['Conhecer as estruturas lineares fundamentais', 'Praticar com as listas de exercícios do curso'],
    skills: ['Vetores', 'Pilhas', 'Filas', 'Listas encadeadas'],
    prerequisites: ['Java Básico'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do curso', description: 'Vídeos, mapa e exercícios.', lessons: ['eda-mapa', 'eda-playlist', 'eda-exercicios'] }],
  },
  {
    id: 'html-css-cev',
    title: 'Curso de HTML5 e CSS3',
    tagline: 'Material público do Curso em Vídeo, por Gustavo Guanabara.',
    description: 'O material gratuito do curso de HTML5 e CSS3 do Curso em Vídeo: PDFs das aulas, exercícios executáveis no browser e desafios.',
    language: 'HTML',
    level: 'iniciante',
    category: 'web',
    source: 'cev',
    featured: false,
    objectives: ['Aceder ao material completo do curso', 'Ver os exercícios a funcionar no browser', 'Resolver os desafios de HTML'],
    skills: ['HTML5', 'CSS3'],
    prerequisites: ['Nenhum'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do material', description: 'Onde está cada recurso.', lessons: ['cevhc-material', 'cevhc-exercicios'] }],
  },
  {
    id: 'javascript-cev',
    title: 'Curso de JavaScript',
    tagline: 'Material público do Curso em Vídeo, por Gustavo Guanabara.',
    description: 'O material gratuito do curso de JavaScript do Curso em Vídeo: PDFs das aulas, exercícios executáveis e desafios de programação.',
    language: 'JavaScript',
    level: 'iniciante',
    category: 'web',
    source: 'cev',
    featured: false,
    objectives: ['Aceder ao material completo do curso', 'Praticar com os desafios de JavaScript'],
    skills: ['JavaScript', 'DOM'],
    prerequisites: ['HTML e CSS básicos'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do material', description: 'Onde está cada recurso.', lessons: ['cevjs-material', 'cevjs-exercicios'] }],
  },
  {
    id: 'git-github-cev',
    title: 'Curso de Git e GitHub',
    tagline: 'Material público do Curso em Vídeo, por Gustavo Guanabara.',
    description: 'Material do curso gratuito de Git e GitHub do Curso em Vídeo, incluindo o projeto de site construído nas aulas.',
    language: 'Git',
    level: 'iniciante',
    category: 'ferramentas',
    source: 'cev',
    featured: false,
    objectives: ['Aceder ao material do curso', 'Explorar o projeto construído nas aulas'],
    skills: ['Git', 'GitHub'],
    prerequisites: ['Nenhum'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do material', description: 'Material e projeto.', lessons: ['cevgit-material'] }],
  },
  {
    id: 'angular-loiane',
    title: 'Modern Angular',
    tagline: 'Curso gratuito de Angular moderno, por Loiane Groner.',
    description: 'Curso gratuito em vídeo e artigos sobre Angular moderno. Em progresso no momento da verificação. Requer bases sólidas de JavaScript.',
    language: 'TypeScript',
    level: 'intermedio',
    category: 'frontend',
    source: 'loiane',
    featured: false,
    objectives: ['Encontrar o curso e o código-fonte', 'Saber que pré-requisitos ter antes de começar'],
    skills: ['Angular', 'TypeScript'],
    prerequisites: ['JavaScript Essencial', 'HTML e CSS'],
    projects: [],
    modules: [{ id: 'm1', title: 'Guia do curso', description: 'Onde está o curso.', lessons: ['ang-sobre'] }],
  },
]

/* Normalização: anexar dados das aulas e totais calculados */
export const courses = rawCourses.map((c) => {
  const lessonList = []
  const modules = c.modules.map((m) => {
    const ls = m.lessons.map((id) => {
      const l = lessons[id]
      if (!l) throw new Error(`Aula em falta: ${id}`)
      const full = { id, courseId: c.id, moduleId: m.id, ...l, exercise: l.exerciseId ? exerciseById[l.exerciseId] : null }
      lessonList.push(full)
      return full
    })
    const duration = ls.reduce((s, l) => s + (l.duration || 0), 0)
    return { ...m, lessons: ls, duration }
  })
  const duration = modules.reduce((s, m) => s + m.duration, 0)
  const external = c.source !== 'hellodev'
  return {
    ...c,
    modules,
    lessonList,
    lessonCount: lessonList.length,
    exerciseCount: lessonList.filter((l) => l.type === 'pratica').length,
    duration: external && duration === 0 ? null : duration,
    external,
    free: true,
  }
})

export const courseById = Object.fromEntries(courses.map((c) => [c.id, c]))

export function findLesson(courseId, lessonId) {
  const course = courseById[courseId]
  if (!course) return { course: null, lesson: null, index: -1 }
  const index = course.lessonList.findIndex((l) => l.id === lessonId)
  return { course, lesson: course.lessonList[index] || null, index }
}

/* Mapa exercício → aula onde aparece (para ligar desafios a cursos) */
export const lessonByExercise = {}
for (const c of courses) for (const l of c.lessonList) if (l.exerciseId) lessonByExercise[l.exerciseId] ??= { courseId: c.id, lessonId: l.id }

export const tracks = [
  {
    id: 'fundamentos',
    title: 'Fundamentos da Programação',
    summary: 'Para quem nunca programou. Lógica, a primeira linguagem e a ferramenta que todos os programadores usam.',
    outcome: 'Resolver problemas simples com código e versioná-los.',
    courses: ['logica-programacao', 'javascript-essencial', 'git-github'],
  },
  {
    id: 'web',
    title: 'Desenvolvimento Web',
    summary: 'Da primeira página estática a um framework moderno, alternando cursos Hello Dev com material do Curso em Vídeo e de Loiane Groner.',
    outcome: 'Construir páginas acessíveis e interativas.',
    courses: ['html-css', 'html-css-cev', 'javascript-essencial', 'javascript-cev', 'angular-loiane'],
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    summary: 'Uma linguagem, do zero a estruturas de dados e orientação a objetos.',
    outcome: 'Escrever JavaScript idiomático e testável.',
    courses: ['logica-programacao', 'javascript-essencial', 'algoritmos-estruturas', 'poo-javascript'],
  },
  {
    id: 'backend',
    title: 'Backend com Java',
    summary: 'As bases para backend em Java: a linguagem, a orientação a objetos e as estruturas de dados.',
    outcome: 'Estar preparado para frameworks como Spring.',
    courses: ['java-basico-loiane', 'poo-javascript', 'estruturas-dados-java-loiane'],
  },
  {
    id: 'poo',
    title: 'Programação Orientada a Objetos',
    summary: 'Os conceitos em JavaScript e a sua aplicação em Java.',
    outcome: 'Modelar problemas com classes e objetos.',
    courses: ['poo-javascript', 'java-basico-loiane'],
  },
  {
    id: 'algoritmos',
    title: 'Algoritmos e Estruturas de Dados',
    summary: 'Pensar em eficiência e conhecer as estruturas clássicas.',
    outcome: 'Escolher a estrutura certa e estimar o custo de um algoritmo.',
    courses: ['logica-programacao', 'algoritmos-estruturas', 'estruturas-dados-java-loiane'],
  },
]

export const trackById = Object.fromEntries(tracks.map((t) => [t.id, t]))

export function formatDuration(min) {
  if (min == null) return 'Na fonte'
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}
