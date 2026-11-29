# Hello Dev

Plataforma de aprendizagem de programação, só com frontend. O estudante lê um conceito, experimenta-o num editor, escreve a solução, executa testes reais no browser e vê o progresso atualizado. Funciona tudo no browser, sem backend: o progresso fica guardado no `localStorage`.

```bash
npm install
npm run dev      # http://localhost:5180
npm run build
```

## O que está implementado

| Área | Rota | Notas |
|---|---|---|
| Landing | `/` | Herói com um playground que funciona (com um bug de propósito para mostrar o feedback), ciclo de aprendizagem, cursos em destaque, trilhas, benefícios, projetos e fontes |
| Explorar cursos | `/cursos` | Pesquisa (atalho `/`), filtros por linguagem, nível, categoria e fonte, separadores de estado (destaque, gratuitos, iniciados, concluídos, favoritos) e ordenação. O estado fica no URL |
| Detalhe do curso | `/cursos/:id` | Objetivos, competências, módulos que abrem e fecham com o estado de cada aula, projeto, pré-requisitos, trilhas e materiais externos. Inscrição → pede o nome → vai para o painel |
| Área de aprendizagem | `/aprender/:curso/:aula` | Ecrã focado, com cinco layouts conforme o tipo de aula: leitura, conceito + editor "Experimenta", prática (playground), quiz e fonte externa. Sidebar (gaveta no mobile), apontamentos com gravação automática, navegação anterior/seguinte e botão para concluir |
| Desafios | `/desafios`, `/desafios/:id` | Filtros por dificuldade, estado, tema, tipo e linguagem. Ao resolver, passa ao próximo desafio por fazer |
| Painel | `/painel` | Responde primeiro a "qual é o próximo passo?". Depois: semana vs. objetivo, exercícios pendentes, cursos, recomendações por trilha, conquistas e atividade |
| Trilhas | `/trilhas` | 6 trilhas com uma progressão visual e um botão para continuar |
| Perfil | `/perfil` | Edição com validação, estatísticas, conquistas, exercícios resolvidos, preferências (tamanho do editor, movimento, dicas, objetivo semanal), carregar dados de demonstração e apagar o progresso (com confirmação) |

## Code Playground

- **Editor:** CodeMirror 6. Escolhi-o em vez do Monaco porque é muito mais leve (o Monaco pesa vários MB), funciona bem no telemóvel e é modular. Tem realce de sintaxe, números de linha, fecho automático de parênteses, histórico e `⌘/Ctrl + Enter` para executar.
- **Execução isolada:** cada execução cria um **Web Worker dedicado**, que é terminado no fim (`src/workers/sandbox.worker.js`). O worker não tem acesso ao DOM, ao `localStorage` nem ao estado da app. Antes de correr o código, desliga `fetch`, `XMLHttpRequest`, `WebSocket`, `indexedDB`, `importScripts` e `postMessage`. Ao fim de 2,5 s a execução é interrompida, por isso um ciclo infinito não bloqueia a página.
- **Avaliação:** os testes estão definidos localmente em `src/data/exercises.js`. Cada teste mostra o esperado vs. o obtido. Os erros mais comuns são traduzidos (`x is not defined`, ler uma propriedade de `undefined`, erro de sintaxe com o número da linha…).
- **Tipos de avaliação, sempre indicados na interface:**
  - *Execução real*: JavaScript corrido no worker.
  - *Análise estrutural*: o HTML/CSS é lido com `DOMParser` (que não executa scripts) e a pré-visualização corre num `iframe sandbox` sem scripts.
  - *Resposta fechada*: avaliação simulada, para Git e Java, que não correm no browser.
- **Formatos:** escrever uma função, completar código, corrigir bugs, preencher espaços (`___`), lógica, HTML/CSS e classes (POO). Os temas incluem condições, ciclos, strings, arrays, objetos e algoritmos.
- Ver a solução antes de resolver pede confirmação e reduz o XP para metade.

## Fontes externas: o que foi verificado

O site cursoemvideo.com recusou o acesso automático (HTTP 403). Por isso **todos os links externos vêm dos repositórios oficiais dos autores no GitHub** e das páginas públicas deles, verificados em novembro de 2026:

- **Curso em Vídeo (Gustavo Guanabara):** `github.com/gustavoguanabara/html-css`, `/javascript`, `/git-github` e `/projeto-site` (PDFs, exercícios executáveis e desafios).
- **Loiane Groner:** `loiane.com/courses` ("all free"), `github.com/loiane/curso-java-basico` (que liga para o loiane.training, Módulo I com as aulas 1–52), `estrutura-dados-algoritmos-java` (playlist do YouTube e PDFs de exercícios), `javascript-datastructures-algorithms`, `modern-angular` e `curso-angular`.

Regras aplicadas: o conteúdo externo está sempre identificado (autor, tipo e domínio). O Hello Dev escreve guias e resumos originais e não reproduz as aulas. Durações e números de aulas externos aparecem como "Na fonte", a menos que estejam escritos lá. O vídeo usa uma "fachada": nada é carregado do YouTube até o estudante clicar.

## Design

Construído com as referências indicadas, usadas como bibliotecas e não reescritas à mão:

- **shadcn/ui + Tailwind CSS v4.** Base de toda a UI (`src/components/ui/*.jsx`: button, dialog, sheet, select, tooltip, checkbox, progress, etc.). Os tokens estão em `src/styles/index.css` (paleta azul escuro, azul claro e branco, com modo claro e escuro). `src/components/ui/index.jsx` junta-os nas primitivas que as páginas usam.
- **React Bits** (instalado pelo registo oficial, `npx shadcn add https://reactbits.dev/r/<Nome>-JS-TW`), em `src/components/reactbits/`:
  - `FaultyTerminal`: o único efeito da landing, no herói, com a cor do tema;
  - `RotatingText` e `DecryptedText`: as linguagens no herói e o fecho tipográfico (o "momento" da página);
  - `MagicBento`: os seis passos de uma aula, cada cartão com um fragmento da UI real;
  - `SpotlightCard`, `StarBorder`, `LogoLoop` (ícones reais das tecnologias), `Counter` (XP e sequência), `StatusMark` (estado de cada aula e desafio), `ClickSpark` (só quando um exercício passa) e `SquishSwitch` (interruptores).
- **transitions.dev** (skill `transitions-dev`): os snippets CSS estão em `src/styles/transitions.css`, copiados tal como estão, e os tokens de movimento do `_root.css` regem tudo. Em uso: tabs deslizantes (navegação, filtros, separadores do playground), acordeão (módulos, dicas, FAQ), revelação de texto (entradas de página), toast, abanão de erro (testes falhados, campos inválidos), visto de sucesso, shimmer ("A executar…") e as receitas de modal, dropdown, tooltip e painel aplicadas às camadas Radix do shadcn.
- **Taste Skill** (`design-taste-frontend` 2.5): página do tipo "software". Herói sozinho no primeiro ecrã com o produto real a funcionar (o playground com um bug de propósito); uma secção por ecrã; app-frame grande com lista, código e testes; bento; secção calma de FAQ; fecho tipográfico. Um só efeito e um momento. Ícones reais das tecnologias, nas cores da marca. Nada de violeta, nada de fade-in em cada secção, cartões com ligação levantam 2px, botões sobem e carregam, sublinhados desenham-se. Tipografia do catálogo da skill para software: **Funnel Display / Funnel Sans + JetBrains Mono**, e raio "sharp" para ferramentas de developer.
- **Movimento reduzido:** `prefers-reduced-motion` e a opção "Reduzido" do perfil desligam as transições. Os componentes React Bits respeitam a mesma preferência.

## Arquitetura

```
src/
├── components/   ui (shadcn) · reactbits · navigation · course · lesson · playground · quiz · progress
├── context/      ProgressContext (reducer + localStorage + conquistas) · ToastContext
├── data/         courses · lessons · exercises · achievements · sources · demo
├── hooks/        useMediaQuery · useDocumentTitle
├── layouts/      MainLayout · BareLayout (aprendizagem e desafios em ecrã inteiro)
├── pages/        Home · Explore · CourseDetails · Learning · Dashboard · Challenges · Tracks · Profile · NotFound
├── routes/       router (lazy + pré-carregamento quando o browser está livre)
├── utils/        runner (ponte para o worker) · stats · errors
├── workers/      sandbox.worker.js
├── lib/          utils (cn)
└── styles/       index.css (Tailwind + tokens) · transitions.css (transitions.dev)
```

Estilos em Tailwind CSS v4 com os tokens do shadcn/ui num só ficheiro (`src/styles/index.css`). Já não há CSS Modules.

## Limitações conhecidas

- Java e Git não correm no browser. Os exercícios dessas linguagens são de resposta fechada e estão marcados como tal.
- O isolamento por Web Worker protege o estado da app, mas não é uma fronteira de segurança contra código hostil. Para executar código de terceiros, o próximo passo seria um `iframe` com origem separada.
- O tempo de estudo é contado enquanto uma aula ou desafio está aberto e visível (de 30 em 30 s).
