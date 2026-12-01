<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/calclab-horizontal-fundo-escuro.svg">
    <img src="assets/logo/calclab-horizontal-fundo-claro.svg" alt="CalcLab — Laboratório de Cálculo" width="320">
  </picture>

  <h1>CalcLab — Laboratório de Cálculo</h1>
  <p>Calculadora científica e laboratório de Cálculo Diferencial e Integral.</p>
  <p><a href="https://matheushs1a-boop.github.io/CALCULADORA-CIENTIFICA/"><strong>Abrir CalcLab ao vivo (GitHub Pages)</strong></a> · <a href="docs/artigo/artigo-calclab-abnt.pdf">Artigo científico (PDF ABNT)</a></p>
</div>

![Tela inicial do CalcLab no tema escuro com a Calculadora Científica ativa e visor em zero](docs/assets/capturas/cientifica/depois-dark.png)

Projeto acadêmico do 1º período de **Engenharia de Software** — **UNICATÓLICA RN**.

- **Disciplina:** Cálculo Diferencial e Integral (CDI — AP2)
- **Integrante:** Matheus Honório Silva (trabalho individual)
- **Professora:** Flaviana Moreira de Souza Amorim

---

## Primeiros passos

Na primeira abertura da sessão, a marca aparece por cerca de dois segundos. Clique ou pressione uma tecla para pular. O link com `?sem-abertura` abre sem a animação. [Guia de uso](docs/guia-de-uso.md)

Abra o aplicativo e digite `2+3×4`. A Calculadora Científica começa com o visor em `0`. Pressione Enter para confirmar o resultado `14`. Use o teclado físico, o teclado da tela ou o menu **Exemplos**, que preenche a entrada e aguarda sua confirmação. Os demais modos começam sem dados. Use **Exemplo 1** em Funções, Limites, Derivadas ou Integrais para preencher um caso da AP2.

A marca e `Alt+H` voltam à Científica mantendo o trabalho da sessão. Recarregar limpa as entradas e o histórico da sessão, mantendo favoritos e preferências. Um novo acesso a `#limites` abre Limites. **Configurações → Limpar tudo** oferece **Desfazer** por oito segundos.

[Documentação](docs/README.md) · [Identidade visual](docs/identidade-visual.md) · [Imagem de pré-visualização social](assets/logo/social-preview.png)

Para repetir a aceitação em um navegador com Playwright instalado, use `npm run test:aceitacao`. Informe `CALCLAB_URL=http://localhost:8000/index.html` com o servidor local ativo para incluir uma cópia real pela área de transferência. Use `CALCLAB_CAPTURAS` para indicar a pasta onde salvar as capturas. As variáveis de ambiente estão descritas em [Variáveis de ambiente dos testes](#34-variáveis-de-ambiente-dos-testes).

## 1. Problema e Objetivos

Uma resposta numérica isolada não explica o comportamento analítico e geométrico de uma função. O **CalcLab** integra entrada parametrizada e livre, motor de cálculo, visualização gráfica interativa em Canvas/SVG, tabelas de valores, resolução passo a passo e verificação cruzada por métodos independentes.

O objetivo é relacionar expressões algébricas às suas propriedades analíticas (domínio, imagem, raízes, vértices, limites laterais, derivadas e integrais), mantendo rigor matemático e tratamento explícito de casos especiais e restrições de domínio.

### Tecnologias

- HTML5, CSS3 e JavaScript puro, sem framework e sem etapa de build; gráficos em Canvas 2D e SVG.
- Node.js para a suíte automatizada (`npm test`).
- Playwright e Firefox com geckodriver (Python, biblioteca padrão) para os testes em navegador real.
- Python 3 com SymPy no motor simbólico complementar (`src/python/motor_simbolico.py`).

---

## 2. Estrutura do Projeto

A aplicação web, os ativos, os testes e a documentação ficam em pastas próprias.

```text
.
├── index.html                  # Entrada da aplicação web
├── package.json                # Scripts de execução e testes
├── requirements.txt           # SymPy para o motor complementar em Python
├── CHANGELOG.md                # Alterações por etapa
├── assets/logo/                # Marca, ícones e imagem social
├── src/
│   ├── css/                    # Temas, layout e animação de abertura
│   ├── js/                     # Interface e motores web
│   └── python/                 # Motor simbólico complementar
├── tests/
│   └── regressao/golden/       # Referência de regressão matemática
└── docs/
    ├── README.md               # Índice de guias, relatórios e capturas
    ├── assets/capturas/        # Capturas organizadas por etapa
    └── evidencias/             # Evidências de auditorias anteriores
```

[Índice da documentação](docs/README.md) · [Histórico de mudanças](CHANGELOG.md)

---

## 3. Como Executar

### 3.1. Aplicação Web (HTML / CSS / JS)

A aplicação não exige etapa de build nem dependências externas obrigatórias. Basta abrir o arquivo [`index.html`](index.html) diretamente em qualquer navegador moderno, ou iniciar um servidor HTTP local:

```bash
npm start
# Ou diretamente com Python:
python3 -m http.server 8000
# Acesse http://localhost:8000
```

### 3.2. Suíte de Testes Automatizados

Para executar as 12 suítes de validação matemática, estado, layout, propriedades de cálculo, regressão das correções e links da documentação no Node.js:

```bash
npm test
# Ou diretamente:
node tests/executar-testes.js
```

Use a referência de regressão do motor para comparar as 309 entradas registradas. Depois de uma mudança intencional no motor, regrave a referência com `--capturar` e revise o diff de `saidas.json` antes de confirmar.

```bash
npm run test:golden
# Ou diretamente:
node tests/regressao/golden/conferir.js
```

Os dois comandos imprimem as contagens que conferem, e os números desta seção seguem essas saídas. A regressão das correções da auditoria também pode ser rodada isoladamente com `npm run test:correcoes`. Causa, correção e teste de cada defeito estão no [relatório de correções](docs/relatorio-correcoes.md).

[Registro de uma execução antiga (8 suítes, anterior às auditorias)](docs/evidencias/log-execucao-testes.txt)

### 3.3. Testes Visuais em Navegador Real (Opcional — Playwright)

Em um ambiente que permita inicialização de sockets/navegador headless:

```bash
npm run test:ui
npm run test:ui-integrais
npm run test:aceitacao
npm run test:abertura
npm run test:cientifica
```

### 3.3.1. Aceitação em Firefox

Com o CalcLab servido por `npm start` (porta 8000) e o geckodriver instalado, execute em terminais separados:

```bash
npm start
geckodriver --port 4444 --allow-system-access
npm run test:firefox
npm run test:teclado
npm run test:correcoes-firefox
```

Os testes usam apenas a biblioteca padrão do Python e o Firefox, em perfil temporário. `CALCLAB_URL` e `CALCLAB_WEBDRIVER` permitem alterar a URL e o controlador. `npm run test:firefox` copia as capturas novas para `docs/evidencias/`. Inclui T1–T6, os 11 modos em três resoluções e zoom nativo de 90% a 125%, alinhamento dos controles, propriedades e o seletor de Álgebra. Consulte o [relatório com antes e depois](docs/relatorio-trigonometria-interface.md), o [log Node da auditoria](docs/evidencias/log-testes-trigonometria.txt) e o [log Firefox](docs/evidencias/log-firefox-trigonometria.txt).

### 3.4. Variáveis de Ambiente dos Testes

Os nomes `CALCLAB_*` são os atuais. Os nomes antigos `MATHLAB_*` continuam aceitos, e quando os dois estão definidos vale o `CALCLAB_*`.

| Variável | Uso | Padrão |
| :--- | :--- | :--- |
| `CALCLAB_URL` | Endereço do app nos testes de navegador | `http://127.0.0.1:8000/index.html` (Firefox) ou o `index.html` local (Playwright) |
| `CALCLAB_WEBDRIVER` | Endereço do geckodriver | `http://127.0.0.1:4444` |
| `CALCLAB_BROWSER` | Executável do navegador para o Playwright | Navegador do Playwright |
| `CALCLAB_SESSION` | Arquivo para reaproveitar a sessão WebDriver em `interface-firefox.py` | Nova sessão |
| `CALCLAB_CAPTURAS`, `CALCLAB_CAPTURAS_ABERTURA`, `CALCLAB_CAPTURAS_CIENTIFICA` | Pastas das capturas da aceitação, da abertura e da Científica | Sem capturas |
| `CALCLAB_CAPTURA_ANTES` | `1` grava só a captura inicial em `interface-integrais.test.js` | Desligado |
| `PLAYWRIGHT_MODULE` | Caminho de uma instalação existente do Playwright | `playwright` |

### 3.5. Motor Simbólico Complementar em Python

O arquivo [`src/python/motor_simbolico.py`](src/python/motor_simbolico.py) implementa um motor simbólico de referência utilizando `SymPy`:

```bash
python3 -m pip install -r requirements.txt
```

---

## 4. Arquitetura e Fluxo de Usabilidade

O código está dividido em camadas: `index.html` (estrutura) → `src/js/app.js` (`MathLabApp`: estado, eventos e sincronização da interface) → `src/js/motor-matematico.js` (`MathLabCalc`: cálculo puro, sem interface, testado em Node) → `src/js/motor-grafico.js` (`MathLabGraph`: desenho em Canvas/SVG). Os nomes internos `MathLab*` foram mantidos por compatibilidade com os testes.

- **Cabeçalho enxuto:** Reúne identificação da marca, busca global (`Ctrl+K`), **Favoritos**, menu **Compartilhar** (Copiar resultado, LaTeX, PNG, PDF e Link) e menu **Configurações** (tema escuro/claro, escala tipográfica, painel visual, unidade de ângulo e casas decimais).
- **Dois modos de entrada nos módulos de fórmulas (`Fórmula pronta` e `Normal`):**
  - **Fórmula pronta (padrão):** Exibe a estrutura matemática montada com campos editáveis coloridos (slots), dicas contextuais ao focar, navegação por `Tab`/setas e atualização em tempo real.
  - **Modo Normal:** Campo em fonte monoespaçada para digitação livre (`x^2 - 4x - 5`, `2*sen(pi/6)`, `sqrt(x)`), sincronizado com a mesma fonte de estado (`MathLabApp.state`).

---

## 5. Módulos e Justificativas Matemáticas

### 5.1. Estudo Completo de Funções (8 Tipos)

| Tipo e Exemplo | Propriedades Analisadas e Interpretação |
| :--- | :--- |
| **Constante** `f(x) = 5` | Domínio $\mathbb{R}$, imagem $\{5\}$, taxa de variação nula, função par. |
| **Afim** `f(x) = 2x + 1` | Domínio e imagem $\mathbb{R}$, raiz $x = -1/2$, intercepto $(0,1)$, estritamente crescente ($a > 0$). |
| **Linear** `f(x) = 3x` | Caso particular da função afim com $b = 0$; passa pela origem $(0,0)$ e é função ímpar. |
| **Quadrática** `f(x) = x^2 - 4x - 5` | $\Delta = 36$, raízes $-1$ e $5$, vértice $V(2, -9)$ conferido por quatro formas equivalentes, imagem $[-9, +\infty)$. |
| **Modular** `f(x) = \|x\|` | Imagem $[0, +\infty)$, função par, decrescente em $(-\infty, 0]$ e crescente em $[0, +\infty)$, ponto anguloso em $x = 0$. |
| **Exponencial** `f(x) = C · a^x` | Exige base $a > 0$ e $a \neq 1$; intercepto $(0, C)$, assíntota horizontal $y = 0$, imagem $(0, +\infty)$ se $C > 0$ e $(-\infty, 0)$ se $C < 0$; com $C > 0$, crescente se $a > 1$ e decrescente se $0 < a < 1$. |
| **Logarítmica** `f(x) = log_a(x)` | Domínio $(0, +\infty)$, imagem $\mathbb{R}$, raiz $x = 1$, assíntota vertical $x = 0$, crescente se $a > 1$ e decrescente se $0 < a < 1$, inversa da exponencial. |
| **Trigonométrica** `A·sen(Bx + C) + D` | Imagem $[D - \|A\|, D + \|A\|]$, amplitude $\|A\|$, período $2\pi/\|B\|$ e deslocamento de fase $-C/B$. |

### 5.2. Limites e Continuidade

O limite $\lim_{x\to a} f(x) = L$ significa que $f(x)$ fica tão próximo de $L$ quanto se queira para $x$ suficientemente próximo de $a$, com $x \neq a$. O limite bilateral existe se, e somente se, os limites laterais existem e são iguais. A substituição direta vale quando $f$ é contínua em $a$; quando ela gera $0/0$, a expressão precisa ser transformada (fatoração, racionalização ou limite fundamental).

- **Descontinuidade removível:** $\lim_{x \to 2} \frac{x^2 - 4}{x - 2} = 4$, com fatoração $(x-2)(x+2)/(x-2) = x+2$ para $x \neq 2$ e representação de ponto vazado (buraco) em $(2, 4)$.
- **Limites no infinito:** $\lim_{x \to +\infty} \frac{3x^2+2x}{x^2+1} = 3$ e $\lim_{x \to +\infty} \left(1+\frac{1}{x}\right)^x = e$. O motor amostra até $x = 10^6$ e aplica a extrapolação de Richardson em vez de exibir $f(10^4)$. Esse valor é uma aproximação numérica: quando as estimativas não concordam, o aplicativo não o declara como limite.
- **Limite bilateral inexistente:** $\lim_{x \to 0} \frac{1}{x}$ apresenta limites laterais divergentes ($-\infty$ à esquerda e $+\infty$ à direita). Como os laterais diferem, o limite bilateral não existe; $x = 0$ está fora do domínio e a reta $x = 0$ é assíntota vertical.
- **Oscilação:** $\lim_{x \to 0} \operatorname{sen}(1/x)$ não existe, porque a função assume todos os valores de $[-1, 1]$ em qualquer vizinhança de $0$; o aplicativo informa "Não existe (oscila)".

### 5.3. Derivadas (6 Regras Executáveis)

A derivada é $f'(a) = \lim_{h\to 0} \frac{f(a+h)-f(a)}{h}$, quando o limite existe; ela é a inclinação da reta tangente $y = f(a) + f'(a)(x-a)$. Em $|x|$, os quocientes laterais em $0$ tendem a $-1$ e $+1$, por isso a derivada não existe nesse ponto.

Validado em [`tests/calculo-regras.test.js`](tests/calculo-regras.test.js) por derivação simbólica recursiva, fórmula algébrica independente e quociente incremental:
1. **Constante:** $\frac{d}{dx}[7] = 0$
2. **Potência:** $\frac{d}{dx}[x^4] = 4x^3$
3. **Soma / Subtração:** $\frac{d}{dx}[x^3 - 3x] = 3x^2 - 3$
4. **Produto:** $\frac{d}{dx}[x^3 \operatorname{sen}(x)] = 3x^2\operatorname{sen}(x) + x^3\cos(x)$
5. **Quociente:** $\frac{d}{dx}\left[\frac{x^2+1}{x+2}\right] = \frac{2x(x+2) - (x^2+1)}{(x+2)^2} = \frac{x^2+4x-1}{(x+2)^2}$, para $x \neq -2$
6. **Cadeia:** $\frac{d}{dx}[\operatorname{sen}(2x+1)] = 2\cos(2x+1)$

### 5.4. Integrais Definidas e Indefinidas (6 Regras Executáveis)

Pelo Teorema Fundamental do Cálculo, se $f$ é contínua em $[a,b]$ e $F' = f$, então $\int_a^b f(x)\,dx = F(b)-F(a)$. A integral definida é o limite das somas de Riemann; a integral líquida difere da área geométrica quando $f$ muda de sinal: $\int_0^{2\pi}\operatorname{sen}x\,dx = 0$, mas a área entre a curva e o eixo é $4$.

Validado em [`tests/calculo-regras.test.js`](tests/calculo-regras.test.js) e [`tests/integrais-modulo.test.js`](tests/integrais-modulo.test.js) derivando a primitiva $F(x)$ e comparando $\int_a^b f(x)\,dx = F(b) - F(a)$ com a Regra de Simpson e Soma de Ponto Médio ($n = 4, 10, 100$):
1. **Constante:** $\int 3\,dx = 3x + C$
2. **Potência:** $\int_0^3 x^2\,dx = \left[\frac{x^3}{3}\right]_0^3 = 9$
3. **Soma / Subtração:** $\int (x^2 + 2x - 1)\,dx = \frac{x^3}{3} + x^2 - x + C$
4. **Exponencial:** $\int e^{2x}\,dx = \frac{e^{2x}}{2} + C$
5. **Trigonométrica:** $\int \operatorname{sen}(x)\,dx = -\cos(x) + C$
6. **Substituição:** $\int 2x\cos(x^2)\,dx = \operatorname{sen}(x^2) + C$

### 5.5. Ambientes Complementares

- **Científica:** Expressões trigonométricas, fatoriais, raízes, logaritmos e suporte a Graus/Radianos (`2 · sen(π/6) + √16 = 5`).
- **Álgebra:** **Resolver equação** resolve equações em x passo a passo, indicando a propriedade usada em cada passo e descartando por substituição as soluções estranhas (ver 5.6). Há também equações de 1º e 2º grau (Bhaskara), sistemas lineares 2×2, fatoração, expansão, simplificação racional e produtos notáveis.
- **Geometria Plana e Espacial:** 11 figuras (círculo, quadrado, retângulo, triângulo, trapézio, losango, cubo, paralelepípedo, esfera, cilindro e cone) com fórmulas dimensionais e desenho proporcional em SVG. Toda medida precisa ser maior que zero; valores nulos ou negativos exibem erro em vez de serem trocados por um padrão.
- **Trigonometria:** Ciclo trigonométrico interativo, conversão grau $\leftrightarrow$ radiano e identidades fundamentais.
- **Vetores e Matrizes:** Soma vetorial, produto escalar e ângulo, que é indefinido com vetor nulo. Matrizes 2×2 e 3×3 com soma, subtração, produto, determinante, transposta e inversa passo a passo.
- **Estatística e Modelagem:** Média, mediana, moda, variância, desvio padrão, histograma e modelos exponenciais/quadráticos aplicados. Os dados são separados por vírgula (`4, 6, 8`). Para decimais com vírgula, separe por ponto e vírgula (`1,5; 2,5`). A variância amostral de um único dado é indefinida.

### 5.6. Resolver equação (Álgebra)

A ferramenta **Resolver equação** aceita uma equação em x e mostra cada passo com a propriedade usada: passar um termo para o outro lado, aplicar a operação inversa, elevar ao quadrado ou extrair a raiz, aplicar logaritmo, separar os casos do módulo, anular um produto, multiplicar em cruz, aplicar Bhaskara ou Briot-Ruffini. Quando nenhuma dessas transformações se aplica, faz uma busca numérica em $[-100, 100]$ e marca o resultado como aproximado.

Elevar ao quadrado ou multiplicar em cruz pode criar soluções que não satisfazem a equação original. Por isso cada candidata é substituída na equação de partida, e as que falham aparecem como descartadas:

- $\sqrt{x+7} = x+1$: elevando ao quadrado, $x^2 + x - 6 = 0$, com candidatas $2$ e $-3$. A substituição mantém $x = 2$ e descarta $x = -3$, porque $\sqrt{4} \neq -2$.
- $x^3 - 6x^2 + 11x - 6 = 0$: Briot-Ruffini a partir da raiz $1$, com solução $\{1, 2, 3\}$.
- $\frac{x+1}{x-2} = 3$, com $x \neq 2$: multiplicação cruzada, $x = 7/2$.
- $|2x-1| = 5$: dois casos, $x = 3$ ou $x = -2$.

### 5.7. Capturas dos quatro conteúdos da AP2

| Funções | Limites | Derivadas | Integrais |
|---|---|---|---|
| ![Exemplo de Funções](docs/assets/capturas/depois/exemplo-funcoes.png) | ![Exemplo de Limites](docs/assets/capturas/depois/exemplo-limites.png) | ![Exemplo de Derivadas](docs/assets/capturas/depois/exemplo-derivadas.png) | ![Exemplo de Integrais](docs/assets/capturas/depois/exemplo-integrais.png) |

---

## 6. Documentação Complementar

- [**Guia de Defesa e Perguntas da Apresentação**](docs/guia-defesa-projeto.md)
- [**Relatório de Auditoria Matemática e QA**](docs/relatorio-auditoria-qa.md)
- [**Relatório Técnico da Revisão de Integrais**](docs/relatorio-revisao-integrais.md)
- [**Comparativo de Evolução da Interface (Antes / Depois)**](docs/comparativo-evolucao-ui.md)
- [**Roteiro de Validação Manual e Homologação Humana**](docs/roteiro-validacao-humana.md)

- [Revisão de Trigonometria e alinhamento: causas, capturas e testes](docs/relatorio-trigonometria-interface.md)
- [**Relatório de Correções da Auditoria (causa, correção e teste de cada defeito)**](docs/relatorio-correcoes.md)

---

## 7. Uso de Inteligência Artificial e Registro de Prompts

O projeto usou ferramentas de IA (Codex e Claude Code). Cada pedido está registrado em [docs/registro-de-prompts.md](docs/registro-de-prompts.md) com ferramenta, data, objetivo, texto do prompt (ou resumo, quando o texto não foi preservado), resultado, ajustes feitos pelo autor e validação humana.

Os resultados gerados com IA foram validados por:

- testes automatizados com valores calculados à parte (`npm test`, 12 suítes, incluindo 235 casos em `tests/propriedades-calculo.test.js`);
- referência de regressão com 309 entradas (`node tests/regressao/golden/conferir.js`), cujo diff é revisado antes de qualquer regravação;
- conferência no navegador dos exemplos dos quatro conteúdos (roteiro em [docs/roteiro-validacao-humana.md](docs/roteiro-validacao-humana.md)).

---

## 8. Teclado da Calculadora

Na Científica, o teclado aparece abaixo do visor. Em Funções, Limites, Derivadas e Integrais, escolha **Normal** e abra **Teclado**. Use Tab para navegar e Enter ou Espaço para acionar uma tecla. Depois da ação, o foco volta à expressão.

- **Inverso.** `1/x` usa a seleção, o último resultado confirmado ou a expressão inteira, nessa ordem. Com o campo vazio, insere `1/(` na Científica e `1/x` nos modos de função. O inverso de zero exibe uma mensagem de divisão por zero.
- **Porcentagem.** `50%` vale `0,5` e `200*15%` vale `30`. Um percentual ao fim de uma soma ou subtração incide sobre a expressão à esquerda. `200+10%` vale `220` e `200−10%` vale `180`. A Científica mostra a interpretação junto à resolução.
- **Sinal.** `±` troca o sinal da seleção ou do valor inteiro quando o cursor está no fim. Assim, `4` vira `−4` e `2+3` vira `−(2+3)`. Com o cursor no meio e sem seleção, a tecla insere o sinal no cursor.
- **Potências e constantes.** Uma expressão composta recebe parênteses ao servir de base, como em `(2+3)^2`. Na Científica, 0⁰ gera a mensagem de indeterminação em qualquer grafia (`0^0`, `(0)^0`, `0⁰`, `0^(1−1)`). `2π`, `2e` e `(1)(2)` são multiplicações implícitas, e a tecla de Euler insere `2·e` após um número. `1e3` continua sendo notação científica (1000).
- **Logaritmos.** `log(x)` é o logaritmo decimal, e `log(x, b)`, `log_b(x)` ou `log₂(x)` usam a base b. Assim, `log(8,2)` = 3. Dentro de `log( )`, a vírgula separa a base, como no motor Python. Fora dele, a vírgula é decimal (`0,5`).
- **Memória e histórico.** M+ e M− operam sobre o valor completo de uma expressão com resultado numérico, não sobre o texto arredondado do visor. Somas sucessivas não acumulam resíduo de ponto flutuante: 0,1 e 0,2 dão MR = `0,3`. O indicador M aparece quando a memória contém um valor diferente de zero. MR insere a memória no cursor, MC zera a memória e Ans insere o último resultado confirmado na Científica: a fração exata quando ela existe (`1/3`), ou o decimal com 12 algarismos (π → `3,14159265359`). `=` registra a expressão no histórico. `C` pede confirmação se a expressão passar de 500 caracteres.

Com o geckodriver em execução, rode `npm run test:teclado` para a regressão com Firefox real, ou `npm run test:teclado -- --matriz` para registrar as ações por tecla e cenário.
