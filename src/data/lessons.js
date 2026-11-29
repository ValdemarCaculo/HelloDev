/*
  Aulas. Cada aula tem um `type` que decide o layout:
    leitura  → coluna editorial
    conceito → explicação + editor "Experimenta" lado a lado
    pratica  → exercício no Code Playground
    quiz     → perguntas de verificação
    externa  → guia para material de terceiros (com fonte e ligação)

  Blocos: lead, p, h, code, callout, list, steps, compare, try, video, resources
*/

export const lessons = {
  /* ───────────── Lógica de Programação ───────────── */
  'lp-algoritmo': {
    title: 'O que é um algoritmo',
    type: 'leitura',
    duration: 6,
    blocks: [
      { t: 'lead', text: 'Antes de escrever código, há uma pergunta: que passos exatos resolvem este problema? A essa lista de passos chama-se algoritmo.' },
      { t: 'p', text: 'Um algoritmo é uma sequência **finita** e **não ambígua** de instruções. Uma receita de bolo é quase um algoritmo — o "quase" está em instruções como "leve ao forno até ficar dourado", que dependem da interpretação de quem a lê.' },
      { t: 'p', text: 'Um computador não interpreta. Segue as instruções à letra, na ordem em que as escreveste. Programar é, em grande parte, aprender a ser preciso.' },
      { t: 'h', text: 'As três peças de qualquer algoritmo' },
      {
        t: 'steps',
        items: [
          { title: 'Sequência', text: 'Instruções executadas uma após a outra, de cima para baixo.' },
          { title: 'Decisão', text: 'Escolher um caminho conforme uma condição: "se chover, levar guarda-chuva".' },
          { title: 'Repetição', text: 'Repetir passos enquanto algo for verdade: "enquanto houver louça, lavar um prato".' },
        ],
      },
      { t: 'callout', tone: 'tip', title: 'Exercício mental', text: 'Escreve num papel os passos para encontrar o maior número numa lista de cartas viradas para baixo. Vais usar exatamente esta ideia num exercício mais à frente.' },
      { t: 'h', text: 'Do papel para o código' },
      { t: 'p', text: 'Neste curso usamos JavaScript porque corre diretamente no browser — não precisas de instalar nada. As ideias, porém, são as mesmas em Python, Java ou C.' },
      { t: 'code', lang: 'javascript', title: 'pseudo-código → JavaScript', code: "// SE a temperatura for maior que 25, ENTÃO sugerir praia\nconst temperatura = 28\n\nif (temperatura > 25) {\n  console.log('Dia de praia')\n}" },
    ],
  },
  'lp-problema-codigo': {
    title: 'Do problema ao código',
    type: 'conceito',
    duration: 8,
    blocks: [
      { t: 'lead', text: 'Vamos transformar um problema real num programa: calcular o preço final de uma compra com desconto.' },
      { t: 'p', text: 'Começa sempre por identificar **entradas** (o que sabes), **processamento** (o que fazes com isso) e **saída** (o que queres obter).' },
      { t: 'list', items: ['Entrada: preço e percentagem de desconto', 'Processamento: preço − (preço × desconto / 100)', 'Saída: preço final'] },
      { t: 'p', text: 'No editor ao lado tens este programa. Altera os valores e carrega em **Executar** para ver o resultado na consola. Experimenta um desconto de 100% — o resultado faz sentido?' },
      { t: 'callout', tone: 'note', title: 'console.log', text: '`console.log(...)` escreve valores na consola. É a forma mais simples de veres o que o teu programa está a fazer.' },
    ],
    sandbox: "const preco = 40\nconst desconto = 15 // em %\n\nconst valorDesconto = preco * desconto / 100\nconst precoFinal = preco - valorDesconto\n\nconsole.log('Desconto:', valorDesconto)\nconsole.log('Preço final:', precoFinal)\n",
  },
  'lp-quiz-algoritmos': {
    title: 'Verifica: algoritmos',
    type: 'quiz',
    duration: 4,
    quiz: [
      {
        q: 'Qual destas instruções NÃO é adequada num algoritmo?',
        options: ['Somar 2 ao valor', 'Repetir 10 vezes', 'Mexer até parecer bem', 'Se o valor for negativo, parar'],
        answer: 2,
        explain: '"Até parecer bem" é ambíguo: depende de interpretação. Um algoritmo precisa de critérios exatos.',
      },
      {
        q: '"Enquanto houver pratos, lavar um prato" é um exemplo de…',
        options: ['Sequência', 'Decisão', 'Repetição', 'Variável'],
        answer: 2,
        explain: 'Repete-se um passo enquanto uma condição for verdadeira — é um ciclo.',
      },
      {
        q: 'No cálculo do preço com desconto, o preço original é…',
        options: ['Uma saída', 'Uma entrada', 'Um ciclo', 'Um erro'],
        answer: 1,
        explain: 'É informação que o programa recebe para trabalhar: uma entrada.',
      },
    ],
  },
  'lp-variaveis': {
    title: 'Variáveis e tipos',
    type: 'conceito',
    duration: 9,
    blocks: [
      { t: 'lead', text: 'Uma variável é um nome que aponta para um valor. Permite guardar informação e reutilizá-la.' },
      { t: 'p', text: 'Em JavaScript declaras variáveis com `const` (o nome não pode apontar para outro valor) ou `let` (pode ser reatribuído). Prefere `const` e usa `let` só quando o valor vai mudar.' },
      {
        t: 'compare',
        left: { title: 'Evita', code: "var x = 'Ana'\nvar x = 3 // sem erro: confuso" },
        right: { title: 'Prefere', code: "const nome = 'Ana'\nlet tentativas = 0\ntentativas = tentativas + 1" },
      },
      { t: 'h', text: 'Tipos primitivos que vais usar já' },
      { t: 'list', items: ["`string` — texto: `'Olá'`", '`number` — números, inteiros ou decimais: `42`, `3.14`', '`boolean` — verdadeiro ou falso: `true`, `false`', '`undefined` — ainda sem valor'] },
      { t: 'p', text: 'O operador `typeof` diz-te o tipo de um valor. Experimenta no editor: o que devolve `typeof 10 + 5`? E `typeof (10 + 5)`?' },
      { t: 'callout', tone: 'warn', title: 'Cuidado com +', text: "`'5' + 3` dá `'53'` (junta texto), mas `'5' * 3` dá `15`. Quando um dos lados é string, `+` concatena." },
    ],
    sandbox: "const nome = 'Ana'\nconst idade = 21\nconst estudante = true\n\nconsole.log(typeof nome, typeof idade, typeof estudante)\nconsole.log('5' + 3)\nconsole.log('5' * 3)\n",
  },
  'lp-condicoes': {
    title: 'Decidir com if / else',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Condições permitem que o programa escolha caminhos diferentes conforme os dados.' },
      { t: 'code', lang: 'javascript', title: 'estrutura', code: "if (condicao) {\n  // corre se a condição for verdadeira\n} else if (outraCondicao) {\n  // corre se a primeira falhar e esta for verdadeira\n} else {\n  // corre se todas falharem\n}" },
      { t: 'h', text: 'Operadores de comparação' },
      { t: 'list', items: ['`===` igual (valor e tipo) · `!==` diferente', '`>` `<` `>=` `<=`', '`&&` E — os dois lados verdadeiros', '`||` OU — pelo menos um verdadeiro', '`!` NÃO — inverte'] },
      { t: 'callout', tone: 'tip', title: 'Usa sempre ===', text: "`==` converte tipos antes de comparar (`'0' == 0` é `true`). `===` não converte, o que evita surpresas." },
      { t: 'p', text: 'No editor, muda a `hora` e observa que mensagem aparece. Consegues acrescentar um caso para a madrugada (antes das 6)?' },
    ],
    sandbox: "const hora = 14\n\nif (hora < 12) {\n  console.log('Bom dia')\n} else if (hora < 20) {\n  console.log('Boa tarde')\n} else {\n  console.log('Boa noite')\n}\n",
  },
  'lp-pratica-par': { title: 'Prática: par ou ímpar', type: 'pratica', duration: 8, exerciseId: 'par-ou-impar' },
  'lp-pratica-nota': { title: 'Prática: classificar uma nota', type: 'pratica', duration: 12, exerciseId: 'classificar-nota' },
  'lp-ciclos': {
    title: 'Repetir com for e while',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Ciclos repetem um bloco de código. Escolhe `for` quando sabes quantas vezes repetir e `while` quando depende de uma condição.' },
      { t: 'code', lang: 'javascript', title: 'for — contagem conhecida', code: 'for (let i = 1; i <= 3; i++) {\n  console.log(i)\n}\n// 1, 2, 3' },
      { t: 'code', lang: 'javascript', title: 'while — até uma condição mudar', code: 'let saldo = 100\nwhile (saldo > 0) {\n  saldo -= 30\n}\nconsole.log(saldo) // -20' },
      { t: 'callout', tone: 'warn', title: 'Ciclos infinitos', text: 'Se a condição nunca ficar falsa, o ciclo nunca termina. No Hello Dev, o código corre num processo isolado com limite de tempo — o pior que acontece é a execução ser interrompida.' },
      { t: 'p', text: 'Experimenta no editor: altera o ciclo para mostrar só os números pares de 2 a 20.' },
    ],
    sandbox: 'for (let i = 1; i <= 10; i++) {\n  console.log(i, i * i)\n}\n',
  },
  'lp-pratica-soma': { title: 'Prática: completa o ciclo', type: 'pratica', duration: 6, exerciseId: 'soma-ate-n' },
  'lp-pratica-fizz': { title: 'Desafio: FizzBuzz', type: 'pratica', duration: 15, exerciseId: 'fizzbuzz' },
  'lp-externa-cev': {
    title: 'Complemento: JavaScript no Curso em Vídeo',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Se quiseres ver estes conceitos explicados em vídeo, o Curso em Vídeo disponibiliza gratuitamente o material do seu curso de JavaScript para iniciantes.' },
      { t: 'p', text: 'O repositório oficial inclui os PDFs das aulas, o código dos exercícios e desafios de programação. É um bom complemento para rever condições e ciclos com outra abordagem.' },
      { t: 'resources', ids: ['cev-js-repo', 'cev-js-pdfs', 'cev-js-exercicios', 'cev-js-desafios'] },
    ],
  },

  /* ───────────── JavaScript Essencial ───────────── */
  'js-funcoes': {
    title: 'Funções: dar nome a um passo',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Uma função agrupa instruções sob um nome. Recebe valores (parâmetros), faz algo com eles e devolve um resultado.' },
      { t: 'code', lang: 'javascript', title: 'anatomia', code: 'function area(largura, altura) {   // nome e parâmetros\n  return largura * altura           // valor devolvido\n}\n\narea(3, 4) // 12' },
      { t: 'p', text: 'Também podes escrever funções como **arrow functions**, muito comuns em JavaScript moderno:' },
      { t: 'code', lang: 'javascript', code: 'const area = (largura, altura) => largura * altura' },
      { t: 'callout', tone: 'note', title: 'return vs console.log', text: '`console.log` mostra um valor a ti. `return` entrega o valor a outra parte do programa. Os testes dos exercícios verificam o que a função **devolve**.' },
      { t: 'p', text: 'No editor, cria uma função `perimetro(largura, altura)` e chama-a com valores diferentes.' },
    ],
    sandbox: 'function area(largura, altura) {\n  return largura * altura\n}\n\nconsole.log(area(3, 4))\nconsole.log(area(10, 2.5))\n',
  },
  'js-pratica-saudacao': { title: 'Prática: a primeira função', type: 'pratica', duration: 5, exerciseId: 'saudacao' },
  'js-pratica-dobro': { title: 'Prática: preenche o espaço', type: 'pratica', duration: 4, exerciseId: 'dobro' },
  'js-quiz-funcoes': {
    title: 'Verifica: funções',
    type: 'quiz',
    duration: 4,
    quiz: [
      {
        q: 'O que devolve uma função sem `return`?',
        options: ['0', 'null', 'undefined', 'Dá erro'],
        answer: 2,
        explain: 'Sem `return`, a função termina e devolve `undefined` automaticamente.',
      },
      {
        q: 'Em `function soma(a, b)`, o que são `a` e `b`?',
        options: ['Argumentos', 'Parâmetros', 'Variáveis globais', 'Constantes'],
        answer: 1,
        explain: 'Na definição chamam-se parâmetros. Os valores que passas ao chamar (`soma(1, 2)`) são argumentos.',
      },
      {
        q: 'Qual é equivalente a `function dobro(n) { return n * 2 }`?',
        options: ['const dobro = n => n * 2', 'const dobro = n => { n * 2 }', 'dobro => n * 2', 'const dobro(n) = n * 2'],
        answer: 0,
        explain: 'Com chavetas, a arrow function precisa de `return` explícito. Sem chavetas, devolve a expressão.',
      },
    ],
  },
  'js-strings': {
    title: 'Trabalhar com texto',
    type: 'conceito',
    duration: 9,
    blocks: [
      { t: 'lead', text: 'Strings são sequências de caracteres. Têm comprimento, índices e muitos métodos úteis.' },
      { t: 'list', items: ["`texto.length` — número de caracteres", '`texto[0]` — primeiro carácter', '`toUpperCase()` / `toLowerCase()`', "`includes('x')` — contém?", "`split(' ')` — divide num array", '`slice(início, fim)` — extrai uma parte', '`trim()` — remove espaços nas pontas'] },
      { t: 'callout', tone: 'tip', title: 'Strings são imutáveis', text: 'Nenhum método altera a string original: todos devolvem uma nova. Por isso escreves `nome = nome.trim()`.' },
      { t: 'p', text: 'Experimenta encadear métodos no editor: `frase.trim().toLowerCase().split(\' \')`.' },
    ],
    sandbox: "const frase = '  Aprender a Programar  '\n\nconsole.log(frase.length)\nconsole.log(frase.trim())\nconsole.log(frase.trim().toUpperCase())\nconsole.log(frase.includes('Programar'))\n",
  },
  'js-pratica-vogais': { title: 'Prática: contar vogais', type: 'pratica', duration: 8, exerciseId: 'contar-vogais' },
  'js-pratica-inverter': { title: 'Prática: corrige o bug', type: 'pratica', duration: 5, exerciseId: 'inverter-string' },
  'js-arrays': {
    title: 'Arrays e os seus métodos',
    type: 'conceito',
    duration: 12,
    blocks: [
      { t: 'lead', text: 'Um array é uma lista ordenada de valores. Os índices começam em 0.' },
      { t: 'code', lang: 'javascript', code: "const linguagens = ['HTML', 'CSS', 'JS']\nlinguagens[0]        // 'HTML'\nlinguagens.length    // 3\nlinguagens.push('TS') // acrescenta no fim" },
      { t: 'h', text: 'Os três métodos que vais usar todos os dias' },
      {
        t: 'steps',
        items: [
          { title: 'map', text: 'Transforma cada elemento e devolve um novo array do mesmo tamanho.' },
          { title: 'filter', text: 'Mantém só os elementos que passam um teste.' },
          { title: 'reduce', text: 'Combina todos os elementos num único valor (soma, total, objeto…).' },
        ],
      },
      { t: 'callout', tone: 'warn', title: 'Off-by-one', text: 'O último índice é `length - 1`. Escrever `i <= arr.length` num ciclo é dos erros mais comuns — vais corrigi-lo num exercício.' },
    ],
    sandbox: 'const precos = [12, 5, 30, 8]\n\nconst comIva = precos.map((p) => p * 1.23)\nconst baratos = precos.filter((p) => p < 10)\nconst total = precos.reduce((soma, p) => soma + p, 0)\n\nconsole.log(comIva)\nconsole.log(baratos)\nconsole.log(total)\n',
  },
  'js-pratica-soma': { title: 'Prática: corrige a soma', type: 'pratica', duration: 6, exerciseId: 'soma-array' },
  'js-pratica-filtrar': { title: 'Prática: filtrar pares', type: 'pratica', duration: 6, exerciseId: 'filtrar-pares' },
  'js-pratica-maior': { title: 'Prática: o maior valor', type: 'pratica', duration: 6, exerciseId: 'maior-valor' },
  'js-objetos': {
    title: 'Objetos: dados com nome',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Um objeto agrupa valores relacionados em pares chave–valor. É a forma natural de representar "coisas": um utilizador, um produto, uma aula.' },
      { t: 'code', lang: 'javascript', code: "const curso = {\n  titulo: 'JavaScript Essencial',\n  aulas: 15,\n  gratuito: true,\n}\n\ncurso.titulo        // leitura com ponto\ncurso['aulas']      // leitura com parênteses retos\ncurso.nivel = 'iniciante' // nova propriedade" },
      { t: 'p', text: 'Arrays de objetos são a estrutura de dados mais comum que vais encontrar — respostas de APIs, listas de produtos, linhas de uma tabela.' },
      { t: 'callout', tone: 'tip', title: 'Desestruturação', text: '`const { titulo, aulas } = curso` cria duas variáveis de uma só vez.' },
    ],
    sandbox: "const carrinho = [\n  { nome: 'Caderno', preco: 3.5, qtd: 2 },\n  { nome: 'Caneta', preco: 1.2, qtd: 5 },\n]\n\nfor (const { nome, preco, qtd } of carrinho) {\n  console.log(nome, preco * qtd)\n}\n",
  },
  'js-pratica-perfil': { title: 'Prática: criar um perfil', type: 'pratica', duration: 6, exerciseId: 'criar-perfil' },
  'js-pratica-carrinho': { title: 'Prática: total do carrinho', type: 'pratica', duration: 10, exerciseId: 'total-carrinho' },
  'js-externa-cev': {
    title: 'Complemento: desafios do Curso em Vídeo',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Para continuar a praticar, o curso de JavaScript do Curso em Vídeo tem desafios públicos e exercícios que podes abrir diretamente no browser.' },
      { t: 'p', text: 'Sugestão: depois de concluíres este curso, abre os desafios e tenta resolvê-los aqui no playground livre do Hello Dev antes de veres o código original.' },
      { t: 'resources', ids: ['cev-js-desafios', 'cev-js-exercicios', 'mdn-js'] },
    ],
  },

  /* ───────────── HTML e CSS ───────────── */
  'hc-browser': {
    title: 'Como um browser lê HTML',
    type: 'leitura',
    duration: 7,
    blocks: [
      { t: 'lead', text: 'HTML não é uma linguagem de programação: é uma linguagem de marcação. Descreve a estrutura e o significado do conteúdo.' },
      { t: 'p', text: 'O browser lê o HTML de cima para baixo e constrói uma árvore de elementos — o DOM. Cada etiqueta (`<h1>`, `<p>`, `<a>`) cria um nó nessa árvore.' },
      { t: 'code', lang: 'html', title: 'index.html', code: '<!doctype html>\n<html lang="pt">\n  <head>\n    <title>A minha página</title>\n  </head>\n  <body>\n    <h1>Olá!</h1>\n    <p>O meu primeiro parágrafo.</p>\n  </body>\n</html>' },
      { t: 'h', text: 'Semântica primeiro' },
      { t: 'p', text: 'Escolhe a etiqueta pelo **significado**, não pela aparência. Um título é `<h1>`–`<h6>`, uma navegação é `<nav>`, uma lista é `<ul>`. A aparência é trabalho do CSS.' },
      { t: 'callout', tone: 'tip', title: 'Porque importa', text: 'Leitores de ecrã, motores de busca e o próprio browser usam a semântica para entender a página. HTML correto é acessível por defeito.' },
    ],
  },
  'hc-pratica-pagina': { title: 'Prática: a primeira página', type: 'pratica', duration: 8, exerciseId: 'html-primeira-pagina' },
  'hc-pratica-lista': { title: 'Prática: lista e imagem', type: 'pratica', duration: 8, exerciseId: 'html-lista' },
  'hc-css': {
    title: 'CSS: seletores e cascata',
    type: 'leitura',
    duration: 9,
    blocks: [
      { t: 'lead', text: 'CSS descreve a apresentação. Cada regra tem um seletor (a quem se aplica) e declarações (o que muda).' },
      { t: 'code', lang: 'css', title: 'estilos.css', code: '/* seletor   { propriedade: valor; } */\np         { line-height: 1.6; }\n.destaque { color: #c8f25a; }\n#topo     { position: sticky; }' },
      { t: 'list', items: ['`p` — todos os parágrafos (tipo)', '`.destaque` — elementos com essa classe', '`#topo` — o elemento com esse id (único)'] },
      { t: 'h', text: 'A cascata' },
      { t: 'p', text: 'Quando várias regras se aplicam ao mesmo elemento, ganha a mais **específica**; em empate, ganha a última. Classes são mais específicas que tipos, e ids mais que classes.' },
      { t: 'callout', tone: 'warn', title: 'Evita ids para estilo', text: 'A especificidade alta de um id torna difícil sobrepor estilos mais tarde. Prefere classes.' },
    ],
  },
  'hc-pratica-css': { title: 'Prática: estilizar um destaque', type: 'pratica', duration: 8, exerciseId: 'css-destaque' },
  'hc-externa-cev': {
    title: 'Aprofundar com o Curso em Vídeo',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'O curso de HTML5 e CSS3 do Curso em Vídeo é um dos materiais gratuitos mais completos em português para iniciantes.' },
      { t: 'p', text: 'O autor publica o material no GitHub: PDFs das aulas, o código de cada exercício (que podes ver a funcionar diretamente no browser) e desafios de HTML.' },
      { t: 'resources', ids: ['cev-html-repo', 'cev-html-pdfs', 'cev-html-exercicios', 'cev-html-desafios', 'mdn-html'] },
    ],
  },

  /* ───────────── Git e GitHub ───────────── */
  'git-porque': {
    title: 'Porque usar Git',
    type: 'leitura',
    duration: 6,
    blocks: [
      { t: 'lead', text: 'Git guarda o histórico do teu projeto: cada versão, quem a fez e porquê. Permite voltar atrás, experimentar sem medo e trabalhar em equipa.' },
      { t: 'compare', left: { title: 'Sem Git', code: 'site-final.zip\nsite-final-v2.zip\nsite-final-AGORA-SIM.zip' }, right: { title: 'Com Git', code: 'a1f3c2  Adiciona formulário\n9be71d  Corrige menu mobile\n42d0aa  Primeira versão' } },
      { t: 'p', text: '**Git** é a ferramenta que corre no teu computador. **GitHub** é um serviço online que guarda repositórios Git e facilita a colaboração. São coisas diferentes.' },
      { t: 'callout', tone: 'note', title: 'Repositório', text: 'Um repositório é uma pasta cujo histórico o Git acompanha. Crias um com `git init`.' },
    ],
  },
  'git-ciclo': {
    title: 'O ciclo add → commit → push',
    type: 'leitura',
    duration: 8,
    blocks: [
      { t: 'lead', text: 'Uma alteração passa por três zonas antes de chegar ao GitHub.' },
      {
        t: 'steps',
        items: [
          { title: 'Diretório de trabalho', text: 'Editas ficheiros normalmente. `git status` mostra o que mudou.' },
          { title: 'Staging area — git add', text: 'Escolhes que alterações entram no próximo snapshot.' },
          { title: 'Histórico local — git commit', text: 'Crias o snapshot com uma mensagem que explica a alteração.' },
          { title: 'Remoto — git push', text: 'Envias os commits para o GitHub.' },
        ],
      },
      { t: 'code', lang: 'shell', title: 'terminal', code: "$ git status\n$ git add index.html\n$ git commit -m 'Adiciona secção de contactos'\n$ git push" },
      { t: 'callout', tone: 'tip', title: 'Boas mensagens', text: 'Escreve no imperativo e diz o quê, não o como: "Corrige cálculo do IVA" em vez de "alterações".' },
    ],
  },
  'git-pratica-commit': { title: 'Prática: guardar um snapshot', type: 'pratica', duration: 3, exerciseId: 'git-commit' },
  'git-pratica-ordem': { title: 'Prática: a ordem certa', type: 'pratica', duration: 3, exerciseId: 'git-ordem' },
  'git-externa-cev': {
    title: 'Curso de Git e GitHub do Curso em Vídeo',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'O Curso em Vídeo tem um curso gratuito de Git e GitHub no YouTube. O material e o projeto de site construído durante o curso estão públicos no GitHub.' },
      { t: 'resources', ids: ['cev-git-repo', 'cev-git-projeto', 'git-book'] },
    ],
  },

  /* ───────────── Algoritmos e Estruturas de Dados ───────────── */
  'ae-bigo': {
    title: 'Complexidade sem medo',
    type: 'leitura',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Dois programas podem dar o mesmo resultado e um deles demorar mil vezes mais. A notação Big O descreve como o tempo cresce quando os dados crescem.' },
      { t: 'list', items: ['**O(1)** — constante: ler `arr[5]`', '**O(log n)** — logarítmico: busca binária', '**O(n)** — linear: percorrer um array uma vez', '**O(n²)** — quadrático: um ciclo dentro de outro'] },
      { t: 'compare', left: { title: 'O(n²)', code: 'lista.filter((v, i) =>\n  lista.indexOf(v) === i\n)' }, right: { title: 'O(n)', code: '[...new Set(lista)]' } },
      { t: 'p', text: 'Com 10 elementos a diferença é invisível. Com 100 000, a versão quadrática faz cerca de 10 mil milhões de comparações; a linear, 100 mil.' },
      { t: 'callout', tone: 'note', title: 'Regra prática', text: 'Primeiro escreve código correto e legível. Preocupa-te com complexidade quando os dados podem crescer muito.' },
    ],
  },
  'ae-pratica-unicos': { title: 'Prática: remover duplicados', type: 'pratica', duration: 10, exerciseId: 'remover-duplicados' },
  'ae-pilhas': {
    title: 'Pilhas e filas',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Pilhas e filas são listas com regras de entrada e saída. A regra é o que as torna úteis.' },
      { t: 'steps', items: [{ title: 'Pilha (LIFO)', text: 'O último a entrar é o primeiro a sair. Como pratos empilhados. Em JS: `push` e `pop`.' }, { title: 'Fila (FIFO)', text: 'O primeiro a entrar é o primeiro a sair. Como uma fila no supermercado. Em JS: `push` e `shift`.' }] },
      { t: 'p', text: 'O botão "anterior" do browser é uma pilha. Uma impressora a processar pedidos é uma fila. No exercício seguinte vais usar uma pilha para validar parênteses.' },
    ],
    sandbox: "const pilha = []\npilha.push('a')\npilha.push('b')\nconsole.log(pilha.pop()) // b\n\nconst fila = []\nfila.push('a')\nfila.push('b')\nconsole.log(fila.shift()) // a\n",
  },
  'ae-pratica-parenteses': { title: 'Desafio: parênteses equilibrados', type: 'pratica', duration: 15, exerciseId: 'parenteses' },
  'ae-busca': {
    title: 'Busca binária',
    type: 'conceito',
    duration: 10,
    blocks: [
      { t: 'lead', text: 'Para encontrar uma palavra num dicionário, não lês página a página: abres a meio e decides para que lado ir. Isso é busca binária.' },
      { t: 'p', text: 'Só funciona em dados **ordenados**. A cada passo, compara o elemento do meio com o alvo e descarta metade do intervalo.' },
      { t: 'p', text: 'O editor ao lado conta os passos de uma busca linear num array de 1000 elementos. Compara com os ~10 passos que a busca binária precisaria.' },
    ],
    sandbox: 'const lista = Array.from({ length: 1000 }, (_, i) => i * 2)\nconst alvo = 1500\n\nlet passos = 0\nfor (const v of lista) {\n  passos++\n  if (v === alvo) break\n}\nconsole.log(`Busca linear: ${passos} passos`)\nconsole.log(`Busca binária: ~${Math.ceil(Math.log2(lista.length))} passos`)\n',
  },
  'ae-pratica-busca': { title: 'Desafio: busca binária', type: 'pratica', duration: 15, exerciseId: 'busca-binaria' },
  'ae-externa-loiane': {
    title: 'Aprofundar com Loiane Groner',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'Loiane Groner mantém um repositório público com implementações de estruturas de dados e algoritmos em JavaScript e TypeScript, para fins educativos.' },
      { t: 'p', text: 'É uma boa referência para comparar as tuas soluções com implementações completas de pilhas, filas, listas ligadas, árvores e algoritmos de ordenação.' },
      { t: 'resources', ids: ['loiane-js-dsa', 'loiane-eda-playlist'] },
    ],
  },

  /* ───────────── POO ───────────── */
  'poo-classes': {
    title: 'Classes: moldes para objetos',
    type: 'conceito',
    duration: 12,
    blocks: [
      { t: 'lead', text: 'Uma classe descreve um tipo de objeto: que dados guarda (estado) e o que sabe fazer (comportamento).' },
      { t: 'code', lang: 'javascript', code: "class Aluno {\n  constructor(nome) {\n    this.nome = nome\n    this.xp = 0\n  }\n\n  ganharXp(pontos) {\n    this.xp += pontos\n  }\n}\n\nconst a = new Aluno('Ana')\na.ganharXp(20)" },
      { t: 'list', items: ['`constructor` corre quando fazes `new`', '`this` é o objeto que está a ser usado', 'Métodos são funções que pertencem à classe'] },
      { t: 'callout', tone: 'tip', title: 'Campos privados', text: 'Um campo com `#` (por exemplo `#saldo`) só é acessível dentro da classe. É assim que proteges regras de negócio.' },
    ],
    sandbox: "class Aluno {\n  constructor(nome) {\n    this.nome = nome\n    this.xp = 0\n  }\n  ganharXp(pontos) {\n    this.xp += pontos\n    return this\n  }\n}\n\nconst ana = new Aluno('Ana').ganharXp(20).ganharXp(15)\nconsole.log(ana.nome, ana.xp)\n",
  },
  'poo-pratica-conta': { title: 'Prática: ContaBancaria', type: 'pratica', duration: 15, exerciseId: 'conta-bancaria' },
  'poo-pilares': {
    title: 'Os quatro pilares',
    type: 'leitura',
    duration: 8,
    blocks: [
      { t: 'lead', text: 'A programação orientada a objetos assenta em quatro ideias. Não são regras para decorar: são ferramentas para organizar código que cresce.' },
      {
        t: 'steps',
        items: [
          { title: 'Encapsulamento', text: 'Esconder o estado interno e expor só o necessário. A conta bancária não deixa alterar o saldo diretamente.' },
          { title: 'Abstração', text: 'Mostrar o que um objeto faz, não como o faz. Chamas `levantar(30)` sem saber os detalhes.' },
          { title: 'Herança', text: 'Uma classe pode estender outra e reaproveitar comportamento (`class Poupanca extends ContaBancaria`).' },
          { title: 'Polimorfismo', text: 'Objetos diferentes respondem ao mesmo método à sua maneira (`forma.area()` num círculo ou num quadrado).' },
        ],
      },
      { t: 'callout', tone: 'note', title: 'Composição antes de herança', text: 'Hierarquias profundas tornam-se rígidas. Muitas vezes é mais simples um objeto ter outro como propriedade do que herdar dele.' },
    ],
  },
  'poo-quiz': {
    title: 'Verifica: POO',
    type: 'quiz',
    duration: 4,
    quiz: [
      { q: 'O que faz `new Aluno(\'Ana\')`?', options: ['Declara a classe', 'Cria uma instância e corre o constructor', 'Copia a classe', 'Chama um método estático'], answer: 1, explain: '`new` cria um objeto novo a partir da classe e executa o `constructor` com os argumentos dados.' },
      { q: 'Qual pilar descreve esconder o estado interno?', options: ['Herança', 'Polimorfismo', 'Encapsulamento', 'Abstração'], answer: 2, explain: 'Encapsulamento: o estado só muda através dos métodos da própria classe.' },
      { q: 'Dentro de um método, `this` refere-se…', options: ['À classe', 'Ao objeto em que o método foi chamado', 'À janela do browser', 'Ao último objeto criado'], answer: 1, explain: 'Em `ana.ganharXp()`, `this` é `ana`.' },
    ],
  },
  'poo-externa-loiane': {
    title: 'POO em Java com Loiane Groner',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'Java é uma das linguagens onde a orientação a objetos é mais explícita. O curso gratuito de Java Básico de Loiane Groner é uma boa forma de ver estes pilares noutra linguagem.' },
      { t: 'resources', ids: ['loiane-java-m1', 'loiane-java-repo'] },
    ],
  },

  /* ───────────── Cursos curados (externos) ───────────── */
  'jb-sobre': {
    title: 'Sobre o curso e onde o encontrar',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'O curso de Java Básico de Loiane Groner é gratuito e está dividido em dois módulos no loiane.training. O código-fonte e as listas de exercícios estão públicos no GitHub.' },
      { t: 'p', text: 'Segundo o repositório do curso, o Módulo I cobre as aulas 1 a 52 e o Módulo II continua a partir daí. O código está disponível em versões para Eclipse e NetBeans.' },
      { t: 'resources', ids: ['loiane-java-m1', 'loiane-java-m2', 'loiane-java-repo', 'loiane-java-exercicios'] },
    ],
  },
  'jb-resumo': {
    title: 'Java em poucos minutos (resumo Hello Dev)',
    type: 'leitura',
    duration: 8,
    blocks: [
      { t: 'lead', text: 'Este resumo original ajuda-te a chegar ao curso com o vocabulário certo. Não substitui as aulas da autora.' },
      { t: 'p', text: 'Java é **compilado** e **fortemente tipado**: declaras o tipo de cada variável e o compilador verifica os tipos antes de o programa correr.' },
      { t: 'code', lang: 'java', title: 'OlaMundo.java', code: 'public class OlaMundo {\n    public static void main(String[] args) {\n        String nome = "Hello Dev";\n        int ano = 2026;\n        System.out.println("Olá, " + nome + " " + ano);\n    }\n}' },
      { t: 'list', items: ['Todo o código vive dentro de classes', '`main` é o ponto de entrada do programa', 'Cada instrução termina com `;`', 'Tipos comuns: `int`, `double`, `boolean`, `String`'] },
      { t: 'callout', tone: 'note', title: 'Execução no Hello Dev', text: 'O playground executa JavaScript no browser. Os exercícios de Java nesta fase são de resposta fechada (avaliação simulada).' },
    ],
  },
  'jb-pratica-divisao': { title: 'Prática: divisão inteira', type: 'pratica', duration: 3, exerciseId: 'java-divisao' },
  'eda-playlist': {
    title: 'Playlist do curso',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'As aulas de Estrutura de Dados e Algoritmos com Java estão numa playlist pública no YouTube, ligada a partir do repositório oficial do curso.' },
      { t: 'video', listId: 'PLGxZ4Rq3BOBrgumpzz-l8kFMw2DLERdxi', resource: 'loiane-eda-playlist' },
      { t: 'resources', ids: ['loiane-eda-playlist', 'loiane-eda-repo'] },
    ],
  },
  'eda-mapa': {
    title: 'Mapa das estruturas (resumo Hello Dev)',
    type: 'leitura',
    duration: 6,
    blocks: [
      { t: 'lead', text: 'Antes da playlist, um mapa rápido das estruturas que os exercícios do curso cobrem: vetores e listas, pilhas, filas e listas encadeadas.' },
      {
        t: 'steps',
        items: [
          { title: 'Vetor', text: 'Posições contíguas e acesso por índice em O(1). Inserir no meio obriga a deslocar elementos.' },
          { title: 'Pilha', text: 'LIFO. Útil para desfazer ações, avaliar expressões, percorrer em profundidade.' },
          { title: 'Fila', text: 'FIFO. Útil para processar pedidos por ordem de chegada.' },
          { title: 'Lista encadeada', text: 'Cada nó aponta para o seguinte. Inserir e remover é barato; aceder por índice é O(n).' },
        ],
      },
    ],
  },
  'eda-exercicios': {
    title: 'Listas de exercícios',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'O repositório do curso inclui listas de exercícios em PDF para cada estrutura. Podes resolver as versões em JavaScript no playground livre do Hello Dev.' },
      { t: 'resources', ids: ['loiane-eda-ex-vetores', 'loiane-eda-ex-pilhas', 'loiane-eda-ex-filas', 'loiane-eda-ex-listas'] },
    ],
  },
  'cevhc-material': {
    title: 'Material das aulas',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Material público para o ensino básico de HTML5 e CSS3 a iniciantes, publicado pelo autor no GitHub.' },
      { t: 'resources', ids: ['cev-html-repo', 'cev-html-pdfs'] },
    ],
  },
  'cevhc-exercicios': {
    title: 'Exercícios e desafios',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Cada exercício do curso pode ser visto a funcionar diretamente no browser, e há uma pasta de desafios de HTML para resolver.' },
      { t: 'resources', ids: ['cev-html-exercicios', 'cev-html-desafios'] },
    ],
  },
  'cevjs-material': {
    title: 'Material das aulas',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Material público para o ensino básico de JavaScript a iniciantes: PDFs das aulas e o código de cada exercício.' },
      { t: 'resources', ids: ['cev-js-repo', 'cev-js-pdfs'] },
    ],
  },
  'cevjs-exercicios': {
    title: 'Exercícios e desafios',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Os exercícios correm diretamente no browser e os desafios estão organizados numa pasta própria do repositório.' },
      { t: 'resources', ids: ['cev-js-exercicios', 'cev-js-desafios'] },
    ],
  },
  'cevgit-material': {
    title: 'Material e projeto do curso',
    type: 'externa',
    duration: null,
    source: 'cev',
    blocks: [
      { t: 'lead', text: 'Material do Curso de Git e GitHub, disponível gratuitamente no canal do Curso em Vídeo no YouTube, e o projeto de site criado durante as aulas.' },
      { t: 'resources', ids: ['cev-git-repo', 'cev-git-projeto'] },
    ],
  },
  'ang-sobre': {
    title: 'Sobre o Modern Angular Course',
    type: 'externa',
    duration: null,
    source: 'loiane',
    blocks: [
      { t: 'lead', text: 'Curso gratuito de Loiane Groner sobre Angular moderno, em formato de vídeo e artigos. Na página da autora, aparece como "em progresso" no momento da verificação.' },
      { t: 'p', text: 'O código-fonte do curso está público. A autora também tem um curso de Angular gratuito em português (anterior), com código no GitHub.' },
      { t: 'resources', ids: ['loiane-angular', 'loiane-angular-repo', 'loiane-angular-pt'] },
    ],
  },
}
