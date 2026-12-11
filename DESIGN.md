# Hello Dev — identidade visual e ergonomia

Este documento regista o diagnóstico feito antes da renovação visual, a direção escolhida e a forma como cada decisão responde a um princípio de ergonomia web. Serve de apoio à apresentação do projeto na cadeira de Sistemas de Informação e Multimédia.

## 1. Diagnóstico (antes)

| Área | Problema encontrado | Efeito no utilizador |
|---|---|---|
| Cor | Interface quase monocromática: um azul pastel (`#7fb0ff`) sobre cinzento-azulado, sem cores secundárias | Botões, cards e secções com o mesmo peso visual; nada guia o olhar |
| Saturação | Primária pouco saturada no tema escuro | As ações principais não se destacavam do resto |
| Identidade | Logótipo e tipografia genéricos (um único tipo de letra para tudo) | O site não tinha personalidade nem memória visual |
| Hierarquia | Títulos de página pequenos (≈2,4rem), rótulos de 13px em cinzento | Era difícil perceber a estrutura de cada página num relance |
| Navegação | Cursos, Trilhas, Desafios e Painel tinham exatamente o mesmo aspeto | O utilizador tinha de ler o título para saber onde estava |
| Multimédia | Landing feita só de texto e caixas; nenhum elemento gráfico com função | Pouco apelativa e pouco demonstrativa do produto |
| Responsividade | Na área de aula em telemóvel, blocos de código largos esticavam a coluna além do ecrã | Texto cortado à direita, obrigando a scroll horizontal |

Funcionalidades preservadas sem alterações: playground com testes num Web Worker, todos os tipos de aula, quiz, notas, progresso e conquistas em `localStorage`, filtros e pesquisa, tema claro/escuro e movimento reduzido.

## 2. Direção visual: "Oceano Digital"

Mantém-se a essência azul do projeto (pedida desde o início), mas com uma paleta construída com lógica, em vez de uma cor única.

### Paleta e regra 60 · 30 · 10

| Papel | Cor (escuro / claro) | Onde aparece |
|---|---|---|
| **60% Neutros "tinta"** | `#0b1121` · `#111a2e` / `#f6f8fc` · `#ffffff` | Fundos e superfícies. Levemente azulados, para pertencerem à marca e cansarem menos do que o preto ou o branco puros |
| **30% Primária — azul Hello** | `#6b98ff` / `#2556e8` | Botões principais, ligações, navegação ativa, foco |
| **10% Secundária — ciano** (análoga) | `#3ad3e3` / `#0b7686` | Trilhas, informação, segundo tom do gradiente |
| **10% Destaque — coral** (complementar) | `#ff9466` / `#b5461c` | Desafios, sequência de dias, conquistas. Usado pouco, para atrair atenção quando importa |
| Semânticas | verde, âmbar, vermelho | Sucesso, aviso, erro. Independentes da marca para não confundir significado |

- O azul e o ciano são **análogos** (vizinhos no círculo cromático): juntos dão harmonia e sugerem tecnologia.
- O coral é **complementar** do azul: o contraste de temperatura (frio/quente) faz com que se destaque sem precisar de ser grande.
- O **gradiente azul → ciano** só aparece em momentos de identidade: logótipo, palavra de destaque no título, chamada final e o "próximo passo" do painel.
- Todas as combinações de texto foram medidas e cumprem **WCAG AA** (≥ 4,5:1) nos dois temas. No tema claro, a primária escurece para `#2556e8` porque o azul claro sobre branco não teria contraste suficiente.

### Cor por secção

Cada secção tem um ícone e uma cor, repetidos na navegação, no cabeçalho da página e nos blocos que levam até ela (`src/data/sections.js`):

| Secção | Cor | Ícone |
|---|---|---|
| Cursos | Azul | Livro |
| Trilhas | Ciano | Percurso |
| Desafios | Coral | Alvo |
| Painel | Verde | Painel |

### Tipografia

- **Sora** (títulos): geométrica, com ar tecnológico e boa presença em tamanhos grandes.
- **IBM Plex Sans** (texto): desenhada para interfaces, muito legível em parágrafos longos.
- **IBM Plex Mono** (código e rótulos): os rótulos de secção passam a maiúsculas em mono, com espaçamento, o que os separa claramente dos títulos.
- Escala com mais contraste: títulos de página até 3rem e herói até 4,1rem, contra 1rem no corpo.

### Forma e profundidade

- Raios maiores e consistentes: 10px nos botões, 12–16px nos cards.
- Sombras em três níveis (`--shadow-sm/md/lg`), mais suaves no tema claro.
- Cards interativos levantam 2px e ganham a cor da secção na borda (`.card-interactive`).

## 3. Ergonomia: princípio → decisão

| Princípio | Decisão aplicada |
|---|---|
| **Consistência** | Cabeçalho de página único (`PageHeader`) em Cursos, Trilhas e Desafios; os mesmos tokens de cor, raio e sombra em todo o site |
| **Reconhecimento em vez de memorização** | Ícone e cor por secção; a ligação ativa na navegação mostra a cor da secção |
| **Hierarquia visual** | Escala tipográfica maior, rótulos em mono maiúsculo, um só botão primário por zona |
| **Legibilidade** | Contraste AA medido, linhas de 60–70 caracteres, altura de linha 1,6 no corpo |
| **Feedback** | Estados de hover e foco visíveis em todos os elementos interativos; testes com esperado vs. obtido; animação de erro (abanar) e de sucesso |
| **Prevenção de erros** | Confirmação antes de ver a solução ou apagar o progresso (mantido) |
| **Flexibilidade** | Tema claro/escuro, tamanho do editor, movimento reduzido, navegação por teclado (incluindo setas no passo-a-passo da landing) |
| **Acessibilidade** | Alvos de toque ≥ 44px, skip link, `aria-selected`/`role="tab"`, `prefers-reduced-motion` respeitado |

## 4. Multimédia com função

| Elemento | Função |
|---|---|
| Playground no herói | Demonstra o produto: o visitante corrige um erro real antes de se inscrever |
| Passo-a-passo interativo "Quatro passos em cada aula" | Mostra o ecrã de cada fase (Ler, Experimentar, Resolver, Progredir); funciona com rato, toque e teclado |
| Brilho de fundo e grelha | Marcam o início de cada página (herói e cabeçalhos) e separam-no do conteúdo; desvanecem para não competir com o texto |
| Ícones de linguagem com a cor oficial | Permitem identificar a tecnologia de um curso sem ler |
| Faixa de cor nos cards de curso | Liga visualmente cada curso à sua linguagem |
| Transições curtas (150–400 ms) | Dão continuidade entre estados; desligam-se com movimento reduzido |

Evitou-se de propósito: animações em loop, parallax, efeitos em cada scroll e imagens pesadas. O único elemento gráfico em vetor é o logótipo (SVG inline, menos de 1 KB).

## 5. Responsividade

Verificado a 1440, 1024, 768 e 390 px. A navegação passa a um painel lateral com ícones grandes no telemóvel; o passo-a-passo mostra só a descrição da fase ativa; os cards de curso passam de 3 colunas para 1. Nenhuma página tem scroll horizontal.
