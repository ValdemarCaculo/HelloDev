/*
  Fontes externas — apenas materiais verificados em páginas públicas
  (repositórios oficiais no GitHub e páginas dos autores) em novembro de 2026.
  Não indicamos durações nem número de aulas que não estejam escritos na fonte.
*/

export const authors = {
  cev: {
    id: 'cev',
    name: 'Curso em Vídeo',
    person: 'Gustavo Guanabara',
    url: 'https://github.com/gustavoguanabara',
    note: 'Material público e gratuito, disponibilizado pelo autor nos repositórios oficiais do GitHub. Os vídeos estão no canal do Curso em Vídeo no YouTube.',
  },
  loiane: {
    id: 'loiane',
    name: 'Loiane Groner',
    person: 'Loiane Groner',
    url: 'https://loiane.com/courses/',
    note: 'Na página de cursos da autora: cursos criados por ela, todos gratuitos, com cursos em português no loiane.training.',
  },
  hellodev: {
    id: 'hellodev',
    name: 'Hello Dev',
    person: 'Equipa Hello Dev',
    url: null,
    note: 'Conteúdo original escrito para esta plataforma.',
  },
}

/* Recursos verificados, referenciados pelos cursos e aulas */
export const resources = {
  'cev-html-repo': {
    author: 'cev',
    title: 'Curso de HTML5 e CSS3 — material público',
    url: 'https://github.com/gustavoguanabara/html-css',
    kind: 'Repositório',
  },
  'cev-html-pdfs': {
    author: 'cev',
    title: 'PDFs das aulas de HTML5 e CSS3',
    url: 'https://github.com/gustavoguanabara/html-css/tree/master/aulas-pdf',
    kind: 'PDF',
  },
  'cev-html-exercicios': {
    author: 'cev',
    title: 'Exercícios de HTML5 e CSS3 a correr no browser',
    url: 'https://gustavoguanabara.github.io/html-css/exercicios/',
    kind: 'Exercícios',
  },
  'cev-html-desafios': {
    author: 'cev',
    title: 'Desafios de HTML',
    url: 'https://github.com/gustavoguanabara/html-css/tree/master/desafios',
    kind: 'Desafios',
  },
  'cev-js-repo': {
    author: 'cev',
    title: 'Curso de JavaScript — material público',
    url: 'https://github.com/gustavoguanabara/javascript',
    kind: 'Repositório',
  },
  'cev-js-pdfs': {
    author: 'cev',
    title: 'PDFs das aulas de JavaScript',
    url: 'https://github.com/gustavoguanabara/javascript/tree/master/aulas-pdf',
    kind: 'PDF',
  },
  'cev-js-exercicios': {
    author: 'cev',
    title: 'Exercícios de JavaScript a correr no browser',
    url: 'https://gustavoguanabara.github.io/javascript/exercicios/index.html',
    kind: 'Exercícios',
  },
  'cev-js-desafios': {
    author: 'cev',
    title: 'Desafios de programação em JavaScript',
    url: 'https://github.com/gustavoguanabara/javascript/tree/master/desafios',
    kind: 'Desafios',
  },
  'cev-git-repo': {
    author: 'cev',
    title: 'Material do Curso de Git e GitHub',
    url: 'https://github.com/gustavoguanabara/git-github',
    kind: 'Repositório',
  },
  'cev-git-projeto': {
    author: 'cev',
    title: 'Projeto de site criado durante o curso de Git e GitHub',
    url: 'https://github.com/gustavoguanabara/projeto-site',
    kind: 'Projeto',
  },
  'loiane-java-m1': {
    author: 'loiane',
    title: 'Java Básico — Módulo I (aulas 1 a 52, segundo o repositório do curso)',
    url: 'http://loiane.training/curso/java-basico',
    kind: 'Curso',
  },
  'loiane-java-m2': {
    author: 'loiane',
    title: 'Java Básico — Módulo II',
    url: 'http://loiane.training/curso/java-basico-ii',
    kind: 'Curso',
  },
  'loiane-java-repo': {
    author: 'loiane',
    title: 'Código-fonte do curso de Java Básico',
    url: 'https://github.com/loiane/curso-java-basico',
    kind: 'Repositório',
  },
  'loiane-java-exercicios': {
    author: 'loiane',
    title: 'Listas de exercícios de Java Básico',
    url: 'https://github.com/loiane/curso-java-basico/tree/master/exercicios',
    kind: 'Exercícios',
  },
  'loiane-eda-repo': {
    author: 'loiane',
    title: 'Código-fonte de Estrutura de Dados e Algoritmos com Java',
    url: 'https://github.com/loiane/estrutura-dados-algoritmos-java',
    kind: 'Repositório',
  },
  'loiane-eda-playlist': {
    author: 'loiane',
    title: 'Playlist: Estrutura de Dados e Algoritmos com Java',
    url: 'https://www.youtube.com/playlist?list=PLGxZ4Rq3BOBrgumpzz-l8kFMw2DLERdxi',
    kind: 'Vídeo',
  },
  'loiane-eda-ex-vetores': {
    author: 'loiane',
    title: 'Exercícios: vetores e listas (PDF)',
    url: 'https://github.com/loiane/estrutura-dados-algoritmos-java/blob/master/exercicios/02-ExerciciosVetoresListas.pdf',
    kind: 'PDF',
  },
  'loiane-eda-ex-pilhas': {
    author: 'loiane',
    title: 'Exercícios: pilhas (PDF)',
    url: 'https://github.com/loiane/estrutura-dados-algoritmos-java/blob/master/exercicios/03-ExerciciosPilhas.pdf',
    kind: 'PDF',
  },
  'loiane-eda-ex-filas': {
    author: 'loiane',
    title: 'Exercícios: filas (PDF)',
    url: 'https://github.com/loiane/estrutura-dados-algoritmos-java/blob/master/exercicios/04-ExerciciosFilas.pdf',
    kind: 'PDF',
  },
  'loiane-eda-ex-listas': {
    author: 'loiane',
    title: 'Exercícios: lista encadeada (PDF)',
    url: 'https://github.com/loiane/estrutura-dados-algoritmos-java/blob/master/exercicios/05-ExerciciosListaEncadeada.pdf',
    kind: 'PDF',
  },
  'loiane-js-dsa': {
    author: 'loiane',
    title: 'Estruturas de dados e algoritmos em JavaScript e TypeScript',
    url: 'https://github.com/loiane/javascript-datastructures-algorithms',
    kind: 'Repositório',
  },
  'loiane-angular': {
    author: 'loiane',
    title: 'Modern Angular Course',
    url: 'https://loiane.com/courses/modern-angular',
    kind: 'Curso',
  },
  'loiane-angular-repo': {
    author: 'loiane',
    title: 'Código-fonte do Modern Angular',
    url: 'https://github.com/loiane/modern-angular',
    kind: 'Repositório',
  },
  'loiane-angular-pt': {
    author: 'loiane',
    title: 'Curso de Angular gratuito (código-fonte, PT-BR)',
    url: 'https://github.com/loiane/curso-angular',
    kind: 'Repositório',
  },
  'mdn-js': {
    author: null,
    title: 'MDN — Guia de JavaScript',
    url: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide',
    kind: 'Documentação',
    publisher: 'MDN Web Docs',
  },
  'mdn-html': {
    author: null,
    title: 'MDN — HTML: Linguagem de marcação de hipertexto',
    url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML',
    kind: 'Documentação',
    publisher: 'MDN Web Docs',
  },
  'git-book': {
    author: null,
    title: 'Pro Git (livro oficial, gratuito)',
    url: 'https://git-scm.com/book/pt-br/v2',
    kind: 'Livro',
    publisher: 'git-scm.com',
  },
}

export function resolveResource(id) {
  const r = resources[id]
  if (!r) return null
  const author = r.author ? authors[r.author] : null
  return { id, ...r, authorName: author ? author.name : r.publisher }
}
