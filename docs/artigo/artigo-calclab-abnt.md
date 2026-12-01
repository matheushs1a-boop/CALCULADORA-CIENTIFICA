# CalcLab: arquitetura, auditoria matemática e validação de um laboratório web para Cálculo Diferencial e Integral¹

**CalcLab: architecture, mathematical audit, and validation of a web laboratory for Differential and Integral Calculus**

Matheus Honório Silva²

---

¹ Artigo técnico-científico desenvolvido como trabalho individual no âmbito da disciplina de Cálculo Diferencial e Integral (Avaliação Parcial 2 — AP2, semestre 2026.2), sob orientação docente da Profa. Flaviana Moreira de Souza Amorim, no Centro Universitário Católica do Rio Grande do Norte (UNICATÓLICA RN). *Data de elaboração: 30 de novembro de 2026.*  
² Discente do 1º período do curso de Engenharia de Software do Centro Universitário Católica do Rio Grande do Norte (UNICATÓLICA RN), Mossoró/RN, Brasil. Repositório do projeto: `https://github.com/matheushs1a-boop/CALCULADORA-CIENTIFICA`. E-mail: `[inserir e-mail institucional]`.

---

## RESUMO

O ensino de Cálculo Diferencial e Integral frequentemente enfrenta barreiras conceituais quando estudantes obtêm respostas numéricas isoladas sem compreender o comportamento analítico e geométrico das funções envolvidas. Este artigo apresenta a concepção, a arquitetura em camadas, a implementação, as auditorias técnicas e a validação automatizada do CalcLab, um laboratório matemático e calculadora científica web desenvolvido em HTML5, CSS3, JavaScript puro, Canvas 2D e SVG, sem dependências externas obrigatórias em tempo de execução, complementado por um motor simbólico de referência em Python com SymPy. O sistema reúne onze ambientes especializados — Científica, Álgebra, Funções, Limites, Derivadas, Integrais, Geometria, Trigonometria, Vetores e Matrizes, Estatística e Modelagem — sob uma fonte única de estado que sincroniza continuamente os modos de entrada parametrizada e textual livre. Entre os resultados alcançados, destacam-se a validação cruzada por métodos independentes, a extrapolação de Richardson para limites laterais e no infinito, a derivação simbólica recursiva em seis regras, a integração analítica e numérica com sombreamento por sinal, um resolvedor algébrico de equações com descarte de raízes estranhas e uma identidade visual conforme as diretrizes internacionais de acessibilidade para conteúdo web. A bateria automatizada alcançou 100% de aprovação nas 12 suítes em Node.js, incluindo 800 funções aleatórias, 309 entradas de regressão *golden master*, 235 casos de propriedades e equações, 152 vínculos de documentação, 863 ações de teclado e mouse e 132 cenários de *layout* no Firefox.

**Palavras-chave:** Cálculo Diferencial e Integral; calculadora científica web; verificação numérica independente; engenharia de software; registros de representação semiótica.

---

## ABSTRACT

Students of Differential and Integral Calculus frequently face conceptual barriers when they obtain isolated numerical answers without understanding the analytical and geometric behavior of the underlying functions. This article presents the design, layered architecture, implementation, technical audits, and automated validation of CalcLab, a web-based mathematical laboratory and scientific calculator built with HTML5, CSS3, vanilla JavaScript, 2D Canvas, and SVG, requiring zero mandatory runtime dependencies and complemented by a reference symbolic engine written in Python with SymPy. The system integrates eleven specialized environments — Scientific, Algebra, Functions, Limits, Derivatives, Integrals, Geometry, Trigonometry, Vectors and Matrices, Statistics, and Modeling — governed by a single source of truth that continuously synchronizes parameterized and free-text input modes. Key results include cross-verification through independent computational methods, Richardson extrapolation for one-sided limits and limits at infinity, recursive symbolic differentiation across six executable rules, analytical and numerical integration with signed area shading, an algebraic equation solver with extraneous-root filtering, and a visual identity compliant with international web content accessibility guidelines. Automated quality assurance achieved a 100% pass rate across 12 Node.js suites, covering 800 randomized functions, 309 golden master regression entries, 235 calculation-property and equation cases, 152 documentation links, 863 keyboard and mouse interaction actions across 42 scenarios, and 132 browser layout combinations in Firefox.

**Keywords:** Differential and Integral Calculus; web scientific calculator; independent numerical verification; software engineering; registers of semiotic representation.

---

## 1 INTRODUÇÃO

A compreensão dos conceitos fundadores do Cálculo Diferencial e Integral — funções reais, limites, continuidade, derivadas e integrais — constitui um dos maiores desafios formativos nos semestres iniciais dos cursos de Engenharia e Computação. Quando o estudante recorre a calculadoras convencionais que exibem apenas um escalar final arredondado, perde-se a articulação entre a lei algébrica da função, suas restrições de domínio, sua interpretação geométrica no plano cartesiano e as etapas lógicas que sustentam o resultado. Nesse cenário, a mera obtenção de um valor numérico sem justificativa analítica favorece a memorização mecânica de procedimentos em detrimento do raciocínio matemático rigoroso.

Em resposta a essa problemática, desenvolveu-se o **CalcLab — Laboratório de Cálculo**, uma aplicação web elaborada como trabalho individual no 1º período do curso de Engenharia de Software do Centro Universitário Católica do Rio Grande do Norte (UNICATÓLICA RN), semestre 2026.2, para o Projeto Final da disciplina de Cálculo Diferencial e Integral (CDI — Avaliação Parcial 2 [AP2]). Em conformidade integral com o guia da disciplina, a solução cobre os quatro módulos matemáticos obrigatórios correspondentes às Aulas 1 a 4 — Funções, Limites, Derivadas e Integrais — e estende o ambiente para sete módulos complementares integrados. Diferentemente de ferramentas comerciais de código fechado ou dependentes de servidores remotos, o sistema foi projetado para operar integralmente no navegador do usuário, sem etapa obrigatória de compilação (*build*) nem bibliotecas de terceiros indispensáveis à execução, garantindo portabilidade acadêmica, funcionamento *off-line* e auditabilidade completa do código-fonte.

O objetivo geral deste trabalho é documentar, sob perspectiva científica e de engenharia de software, todo o ciclo de concepção, arquitetura, implementação matemática, evolução visual, auditoria de defeitos e verificação automatizada do CalcLab. Como objetivos específicos, busca-se:

a) explicitar a arquitetura em camadas que desacopla interface, gerenciamento de estado, motor matemático, renderização gráfica e suíte de testes;
b) detalhar as soluções algorítmicas adotadas para garantir rigor matemático em onze módulos funcionais, com ênfase na estabilidade numérica em ponto flutuante e na verificação cruzada por métodos independentes;
c) apresentar a evolução da identidade visual, da acessibilidade e da experiência de uso, desde o protótipo inicial (denominado *MathLab*) até a consolidação da marca CalcLab 2.0;
d) reportar quantitativamente os resultados das sucessivas rodadas de auditoria técnica, regressão *golden master* e aceitação automatizada em navegador real, registrando de maneira transparente tanto os avanços quanto as limitações remanescentes.

O restante deste artigo está organizado em cinco seções adicionais. A Seção 2 estabelece a fundamentação teórica nas áreas de educação matemática, análise numérica e engenharia de software. A Seção 3 descreve a metodologia iterativa, a arquitetura em camadas e o projeto de identidade visual e acessibilidade. A Seção 4 detalha a implementação dos onze módulos matemáticos e interativos. A Seção 5 consolida as auditorias técnicas, as evidências empíricas dos testes automatizados e as limitações conhecidas. Por fim, a Seção 6 apresenta as considerações finais e as perspectivas de trabalhos futuros.

---

## 2 FUNDAMENTAÇÃO TEÓRICA

O desenvolvimento de um laboratório matemático educacional de alta confiabilidade exige a convergência de três domínios disciplinares complementares: a teoria cognitiva das representações matemáticas, os fundamentos de análise numérica e aritmética computacional e as práticas consolidadas de engenharia de software, usabilidade e acessibilidade web.

### 2.1 Registros de representação semiótica no ensino de Cálculo

Segundo Duval (2003), a aprendizagem conceitual em matemática depende fundamentalmente da coordenação entre múltiplos registros de representação semiótica de um mesmo objeto matemático, pois os objetos matemáticos não são diretamente acessíveis à percepção física. Quando o aprendiz consegue realizar tratamentos internos a um registro — como fatorar um polinômio no registro algébrico — e conversões coerentes entre registros distintos — como relacionar a expressão analítica ao traçado gráfico, à tabela numérica de aproximações e à descrição em língua natural —, consolida-se a compreensão estrutural do conceito.

No âmbito do Cálculo Diferencial e Integral, essa articulação múltipla é indispensável. Stewart (2017) enfatiza que uma função pode ser investigada simultaneamente sob quatro perspectivas: verbal, numérica, visual e algébrica. De modo convergente, Guidorizzi (2018) estrutura o estudo rigoroso de funções reais, limites, continuidade, derivadas e integrais de Riemann, evidenciando a necessidade de analisar cuidadosamente o domínio, os limites laterais, as descontinuidades removíveis ou infinitas e a relação estabelecida pelo Teorema Fundamental do Cálculo entre antiderivadas e áreas orientadas. No CalcLab, esse embasamento fundamenta a arquitetura de três painéis simultâneos — entrada simbólico-parametrizada, laboratório gráfico em Canvas/SVG e painel de propriedades analíticas com resolução passo a passo —, assegurando que qualquer alteração de parâmetro atualize coordenadamente todos os registros semióticos.

### 2.2 Precisão numérica, aritmética de ponto flutuante e verificação independente

Todo software matemático executado em navegadores modernos opera nativamente sobre a aritmética binária de ponto flutuante de precisão dupla (64 bits), padronizada pelo *Institute of Electrical and Electronics Engineers* — IEEE (2019). Embora o padrão IEEE 754 ofereça desempenho elevado e faixa dinâmica ampla, frações decimais simples — como $0,1$ e $0,2$ — não possuem representação binária finita exata, originando resíduos numéricos clássicos como $0,1 + 0,2 = 0,30000000000000004$. Além disso, operações ingênuas podem desencadear cancelamento catastrófico, situação em que a subtração de grandezas quase iguais destrói algarismos significativos relevantes, como ocorre na aplicação direta da fórmula quadrática quando $b^2 \gg 4|ac|$ (Burden; Faires; Burden, 2016).

Conforme demonstram Burden, Faires e Burden (2016), o tratamento rigoroso desses fenômenos requer algoritmos numericamente estáveis e métodos de aceleração de convergência. Entre essas técnicas destacam-se a racionalização para cálculo estável da raiz de menor magnitude em equações quadráticas, a diferenciação numérica por quociente incremental central, a quadratura composta pela Regra de Simpson e a extrapolação de Richardson, capaz de eliminar o termo de erro de primeira ordem na aproximação de limites e derivadas. A adoção dessas estratégias no CalcLab permite ainda estruturar um protocolo de verificação cruzada: o selo visual *Verificado* somente é concedido quando dois procedimentos matematicamente independentes convergem dentro de uma tolerância explícita, rejeitando `NaN`, valores infinitos ou meras comparações textuais.

### 2.3 Engenharia de software, usabilidade e acessibilidade na web

Na perspectiva de Sommerville (2018), sistemas de software confiáveis dependem de modularidade arquitetural, separação de responsabilidades, controle sistemático de versões e verificação contínua orientada a testes automatizados. Em especial, testes de regressão garantem que correções em um componente não introduzam falhas silenciosas em funcionalidades previamente validadas, enquanto a rastreabilidade entre defeito reportado, causa-raiz e caso de teste impede a reincidência de erros críticos durante a evolução do projeto.

No plano da interação humano-computador, Nielsen (1993) destaca princípios essenciais de usabilidade aplicáveis a ferramentas analíticas, como visibilidade do estado do sistema, correspondência entre o sistema e a linguagem do domínio, prevenção de erros, controle e liberdade do usuário (incluindo ações de desfazer e refazer) e consistência visual. Complementarmente, as Diretrizes de Acessibilidade para Conteúdo Web — *Web Content Accessibility Guidelines* (WCAG) 2.1 —, estabelecidas pelo *World Wide Web Consortium* — W3C (2018), definem critérios objetivos para contraste cromático mínimo de $4,5:1$ em texto normal e $3,0:1$ em componentes gráficos, operabilidade integral por teclado, indicadores visíveis de foco e respeito à preferência do usuário por movimento reduzido. Essas diretrizes orientaram diretamente as revisões de interface, o teclado científico acessível e a identidade visual do CalcLab.

---

## 3 METODOLOGIA E ENGENHARIA DO SISTEMA

Esta seção descreve o percurso metodológico adotado no desenvolvimento e nas auditorias do sistema, detalha a arquitetura em camadas implementada e documenta as decisões de identidade visual e acessibilidade.

### 3.1 Abordagem metodológica e processo evolutivo de desenvolvimento

O projeto caracteriza-se como uma pesquisa aplicada de engenharia de software com abordagem iterativa, incremental e orientada a evidências verificáveis. O ciclo de desenvolvimento registrado no repositório Git compreendeu 42 *commits* consolidados na ramificação principal (`main`), acrescidos de duas rodadas abrangentes de auditoria matemática, de teclado e de resolução de equações concluídas entre 27 e 30 de novembro de 2026.

O processo evolutivo estruturou-se em seis marcos técnicos documentados:

a) **estruturação inicial e auditoria de garantia da qualidade (QA — 11/11/2026):** organização da base original (*MathLab*), criação da suíte aleatória de 800 funções, identificação de 25 apontamentos técnicos e correção de falhas críticas de *parser*, sincronização de estado e validação numérica;
b) **revisão do módulo de Integrais e cascata CSS (12/11/2026):** correção da sobreposição da legenda flutuante no gráfico, implementação de `ResizeObserver` com suporte a alta densidade de pixels (*Device Pixel Ratio* — DPR), sombreamento por sinal e validação cruzada com Regra de Simpson e Soma de Riemann;
c) **revisão de Trigonometria e alinhamento global dos onze modos (14/11/2026):** execução das etapas T1 a T6 em Trigonometria, correção de quatro defeitos visuais pontuais e varredura automatizada no Firefox real em 132 combinações de modo, resolução e zoom nativo;
d) **auditoria integral do teclado científico e da tecla de inverso (14–19/11/2026):** reformulação contextual das teclas `1/x`, `±`, `%`, memória e `Ans`, validada por 863 ações reais de mouse e teclado no Firefox;
e) **identidade visual CalcLab, abertura animada e entrada direta na Científica (20/11/2026):** consolidação da marca vetorial *FIEL*, remoção de fricções na entrada inicial da Calculadora Científica, implementação da abertura animada de dois segundos e adoção da referência de regressão *golden master*;
f) **auditoria matemática B1–B23, resolvedor de equações e suíte de propriedades (27–30/11/2026):** reescrita do tradutor científico em três etapas, incorporação da extrapolação de Richardson em limites, suporte a matrizes $3 \times 3$, criação do resolvedor simbólico-numérico de equações (`resolverEquacao`), expansão do *golden master* para 309 entradas, verificação automática dos vínculos de documentação (142 vínculos nos 15 documentos técnicos originais, totalizando 152 vínculos em 16 arquivos `.md` com a inclusão deste artigo) e validação de 235 contas e propriedades conferidas manualmente.

Em conformidade com as boas práticas de integridade acadêmica e com os requisitos de entrega da AP2, o uso assistido de ferramentas de inteligência artificial (IA) durante a construção, refatoração e criação de testes foi registrado formalmente em `docs/registro-de-prompts.md` e reproduzido no Apêndice A deste artigo, separando explicitamente verificações automatizadas da validação humana presencial prevista no roteiro de homologação (`docs/roteiro-validacao-humana.md`). Todo o código-fonte, a documentação e o histórico progressivo de *commits* encontram-se versionados no repositório GitHub (`https://github.com/matheushs1a-boop/CALCULADORA-CIENTIFICA`).

Quanto às instruções de instalação e execução, a aplicação web não exige dependências externas obrigatórias nem etapa de compilação: basta abrir o arquivo `index.html` diretamente em qualquer navegador moderno ou iniciar um servidor HTTP local na raiz do repositório por meio de `npm start` (ou `python3 -m http.server 8000`) e acessar `http://localhost:8000`. A bateria automatizada executa-se via Node.js com `npm test` (12 suítes) e `npm run test:golden` (309 entradas), enquanto o motor simbólico complementar em Python requer opcionalmente a instalação de `SymPy` via `python3 -m pip install -r requirements.txt`.

### 3.2 Arquitetura em camadas e organização do código-fonte

Para garantir manutenibilidade e testabilidade independente da interface gráfica, o CalcLab foi estruturado em quatro camadas logicamente desacopladas, conforme ilustrado na Figura 1.

Figura 1 – Arquitetura em camadas e fluxo de dados do sistema CalcLab

![Arquitetura em camadas e fluxo de dados do sistema CalcLab](figuras/fig01-arquitetura-calclab.png)

Fonte: Elaborado pelo autor (2026).

A **Camada 1 (Apresentação)** concentra a marcação semântica em `index.html`, o sistema de *design tokens* em variáveis CSS (`src/css/estilos.css`), os componentes da abertura animada (`src/css/componentes/abertura.css` e `src/js/interface/abertura.js`) e os ativos vetoriais da identidade visual em `assets/logo/`. A **Camada 2 (Controle e Estado)**, encapsulada em `MathLabApp` (`src/js/app.js`), mantém uma fonte única de verdade (`MathLabApp.state`) para todos os módulos, sincroniza os modos *Fórmula pronta* e *Normal*, gerencia histórico de sessão, pilha de desfazer/refazer (*undo/redo*), persistência seletiva em `localStorage` (favoritos e preferências), navegação pelo histórico do navegador via fragmentos de URL (`#limites`, `#derivadas`, `#integrais`) e exportação nos formatos texto, LaTeX, PNG, PDF e *link* compartilhável.

A **Camada 3 (Motores)** separa integralmente a computação matemática da renderização visual. O arquivo `src/js/motor-matematico.js` (`MathLabCalc`) reúne 85 funções (36 métodos públicos e 49 rotinas auxiliares) independentes do *Document Object Model* (DOM), executáveis diretamente em Node.js. O arquivo `src/js/motor-grafico.js` (`MathLabGraph` e `MathLabVisuals`) implementa a plotagem interativa em HTML5 Canvas 2D com suporte a alta densidade de pixels (DPR), zoom, arrasto (*pan*), inspeção de coordenadas, detecção de assíntotas verticais e geração vetorial em SVG para geometria, ciclo trigonométrico, vetores e histogramas. Adicionalmente, `src/python/motor_simbolico.py` oferece uma implementação complementar em Python baseada em SymPy, mantida como referência simbólica *off-line*. Por fim, a **Camada 4 (Garantia da Qualidade)** reúne 22 arquivos de testes automatizados em JavaScript e Python na pasta `tests/`.

A distribuição quantitativa de linhas de código do projeto, aferida diretamente na árvore de arquivos da versão consolidada, é apresentada na Tabela 1.

Tabela 1 – Distribuição quantitativa do código-fonte e das suítes de testes automatizados do projeto CalcLab

| Camada / Componente | Arquivo(s) principal(is) | Linhas de código | Participação (%) |
| :--- | :--- | ---: | ---: |
| Controle e estado da aplicação | `src/js/app.js` | 5.647 | 30,48 |
| Motor matemático puro (JS) | `src/js/motor-matematico.js` | 3.665 | 19,78 |
| Testes automatizados (22 arquivos) | `tests/*.js`, `tests/*.py`, `tests/regressao/golden/conferir.js` | 3.167 | 17,09 |
| Sistema de design e estilos (CSS) | `src/css/estilos.css` | 2.926 | 15,79 |
| Motor simbólico complementar (Python) | `src/python/motor_simbolico.py` | 1.390 | 7,50 |
| Motor gráfico Canvas 2D e SVG | `src/js/motor-grafico.js` | 1.272 | 6,87 |
| Estrutura semântica HTML | `index.html` | 311 | 1,68 |
| Abertura animada (CSS + JS) | `src/css/componentes/abertura.css`, `src/js/interface/abertura.js` | 149 | 0,80 |
| **Total geral do projeto** | **30 arquivos de código e testes** | **18.527** | **100,00** |

Nota: A soma das participações percentuais individuais pode diferir de 100,00% em razão de arredondamentos.  
Fonte: Elaborado pelo autor (2026).

Observa-se na Tabela 1 que o código dedicado a testes automatizados corresponde a 17,09% de todo o repositório (3.167 linhas em 22 scripts), superando em extensão a camada de estilização CSS e demonstrando o foco sistemático em confiabilidade e prevenção de regressões. Ressalta-se também que identificadores internos históricos — como `MathLabApp`, `MathLabCalc` e chaves de armazenamento — foram preservados propositalmente após a transição da marca para CalcLab, assegurando retrocompatibilidade com scripts de teste e preferências salvas.

### 3.3 Identidade visual, abertura animada e acessibilidade

Na transição do protótipo inicial (*MathLab*) para a identidade definitiva **CalcLab — Laboratório de Cálculo**, elaboraram-se duas propostas comparativas em SVG (*FIEL* e *CHAPADA*), optando-se pelo modelo *FIEL*, cujo símbolo combina dois eixos cartesianos a uma poligonal ascendente-descendente de dois picos nas cores azul e verde, acompanhada pela tipografia *Lato* (distribuída sob a *SIL Open Font License* — OFL 1.1). Na primeira abertura de cada sessão, a marca é animada em SVG *inline* por cerca de dois segundos enquanto a Calculadora Científica é montada em segundo plano, conforme retratado na Figura 2.

Figura 2 – Identidade visual oficial CalcLab (modelo FIEL) na tela de abertura animada

![Identidade visual oficial CalcLab na tela de abertura animada](figuras/fig02-identidade-abertura.png)

Fonte: Elaborado pelo autor (2026).

A camada de abertura foi construída com atributo `aria-hidden`, sem captura de foco e com descarte imediato ao primeiro clique, toque ou tecla pressionada: em computadores, digitar um dígito como `7` fecha a abertura e já insere o caractere no visor da Científica. Quando a opção *Reduzir animações* do aplicativo ou a preferência `prefers-reduced-motion` do sistema operacional está ativa, a marca é apresentada estaticamente por cerca de $0,6\text{ s}$. Em medições locais executadas em navegador Brave pela suíte `test:abertura` ($n = 10$ navegações por variante), a duração observada foi de $2.000,3\text{ ms}$ no modo normal e $600,4\text{ ms}$ em movimento reduzido, com índice de deslocamento cumulativo de *layout* (*Cumulative Layout Shift* — CLS) igual a $0$ durante a saída (preservando o mesmo deslocamento inicial de $0,226$ na montagem em ambas as variantes) e mediana de $60,2\text{ ms}$ entre a navegação e o foco no campo principal (ante $56,0\text{ ms}$ com o parâmetro `?sem-abertura`).

Para assegurar legibilidade em ambos os temas, os tons de verde amostrados no logotipo original (`#06E708` e `#1EF130`) foram escurecidos na versão de fundo claro (`#087C15` e `#138721`), atendendo integralmente aos patamares de contraste WCAG 2.1 nível AA (W3C, 2018), conforme sintetizado na Tabela 2.

Tabela 2 – Menor contraste cromático medido na identidade visual oficial CalcLab (modelo FIEL) segundo as diretrizes WCAG 2.1

| Categoria do elemento | Tema claro (sobre `#FFFFFF`) | Tema escuro (sobre `#111B2E`) | Mínimo WCAG 2.1 AA | Situação |
| :--- | ---: | ---: | ---: | :--- |
| Texto da marca e subtítulo | 6,01:1 | 5,20:1 | 4,50:1 | Aprovado |
| Símbolo gráfico (eixos e traços) | 3,46:1 | 3,38:1 | 3,00:1 | Aprovado |

Fonte: Elaborado pelo autor (2026).

---

## 4 IMPLEMENTAÇÃO DOS MÓDULOS MATEMÁTICOS E INTERATIVOS

Esta seção apresenta a organização funcional dos onze ambientes integrados do CalcLab e aprofunda os mecanismos matemáticos, gráficos e ergonômicos implementados em cada módulo.

### 4.1 Visão integrada dos onze ambientes especializados

A interface organiza-se em um cabeçalho enxuto — contendo a marca (com retorno imediato à Científica e atalho `Alt+H`), busca global (`Ctrl+K`), *Favoritos*, menu *Compartilhar* (cópia do resultado, LaTeX, PNG, PDF e *link*) e menu *Configurações* (tema claro/escuro, escala tipográfica, painel visual, unidade angular, casas decimais, estados de exemplo e limpeza da sessão com opção *Desfazer* por oito segundos) — seguido por uma barra horizontal de onze módulos especializados.

Nos módulos orientados a fórmulas e parâmetros, o usuário pode alternar livremente entre **Fórmula pronta** (campos editáveis coloridos inseridos na própria notação matemática, com dicas contextuais ao focar e navegação por `Tab`) e **Modo Normal** (entrada textual em fonte monoespaçada). Ambos leem e atualizam a mesma estrutura de estado em `MathLabApp.state`, preservando a precisão integral dos coeficientes na conversão bidirecional. O Quadro 1 sintetiza o escopo funcional de todos os onze ambientes implementados.

Quadro 1 – Síntese arquitetural dos onze módulos funcionais do CalcLab e seus recursos matemáticos

| Módulo | Escopo matemático principal | Visualização e recursos de apoio |
| :--- | :--- | :--- |
| 1. Científica | Aritmética exata e decimal, trigonometria direta e inversa (RAD/GRAU), logaritmos em base arbitrária, raízes, potências, módulo, fatorial, porcentagem contextual e memória | Entrada direta com teclado físico e virtual de 43 teclas, histórico de sessão, `Ans` exato/12 algarismos e explicação passo a passo |
| 2. Álgebra | Resolvedor simbólico-numérico de equações (`resolverEquacao`), equações de 1º e 2º graus (Bhaskara), sistemas lineares $2 \times 2$, fatoração, expansão, simplificação racional e produtos notáveis | Seletor acessível customizado com 7 ferramentas, descarte automático de raízes estranhas e gráfico de raízes em Canvas |
| 3. Funções | Estudo completo de 8 famílias (constante, afim, linear, quadrática, modular, exponencial, logarítmica e trigonométrica) e expressões livres | Domínio, imagem, raízes, vértice validado por 4 formas, paridade, monotonicidade, assíntotas, tabela de valores e gráfico interativo |
| 4. Limites | Limites bilaterais, laterais ($x \to a^-$ e $x \to a^+$) e no infinito ($x \to \pm\infty$) com extrapolação de Richardson e detecção de indeterminações e oscilações | Representação de ponto vazado em descontinuidades removíveis, assíntotas verticais tracejadas e tabela lateral de aproximações |
| 5. Derivadas | Derivação simbólica recursiva em 6 regras (constante, potência, soma/subtração, produto, quociente e cadeia), 1ª e 2ª ordem e detecção de pontos angulosos | Sobreposição de $f(x)$, $f'(x)$ e reta tangente em $x_0$, conferência por quociente incremental central e detalhamento das regras aplicadas |
| 6. Integrais | Integração definida e indefinida em 6 regras executáveis, potências fracionárias ($\sqrt{x}$, $x^{p/q}$), Teorema Fundamental do Cálculo, Regra de Simpson e Ponto Médio ($n = 4, 10, 100$) | Sombreamento diferenciado por sinal (verde positivo, vermelho negativo), distinção entre integral líquida e área geométrica e controle interativo de partições |
| 7. Geometria | Cálculo de áreas, perímetros e volumes de 11 figuras (6 planas: círculo, quadrado, retângulo, triângulo, trapézio, losango; 5 espaciais: cubo, paralelepípedo, esfera, cilindro, cone) | Desenho vetorial proporcional em SVG com cotas dimensionais, fórmulas exatas em múltiplos de $\pi$ e recusa rigorosa de medidas nulas ou negativas |
| 8. Trigonometria | Família geral $f(x) = A \cdot \operatorname{fn}(Bx + C) + D$ para seno, cosseno e tangente, conversão grau $\leftrightarrow$ radiano e identidades trigonométricas verificadas | Gráfico com eixo graduado em múltiplos de $\pi/2$, assíntotas dinâmicas de $\operatorname{tg}(x)$, ciclo trigonométrico interativo em SVG e tabela de 17 ângulos notáveis |
| 9. Vetores e Matrizes | Operações em $\mathbb{R}^2$ (soma, subtração, produto escalar, norma e ângulo) e álgebra matricial $2 \times 2$ e $3 \times 3$ (soma, subtração, produto, determinante por Laplace, transposta e inversa pela adjunta) | Representação vetorial em SVG, grade dinâmica $n \times n$, formatação sem resíduo de ponto flutuante e critério unificado de invertibilidade |
| 10. Estatística | Estatística descritiva: média aritmética, mediana, moda, variância e desvio-padrão populacionais e amostrais, amplitude e quartis | Histograma, gráfico de barras, gráfico de linhas e tabela de frequências em SVG; suporte a decimais com vírgula via `;` |
| 11. Modelagem | Modelos matemáticos aplicados de crescimento/decaimento exponencial e otimização quadrática contextualizada | Controles deslizantes (*sliders*) parametrizados, curva interativa e interpretação aplicada dos coeficientes |

Fonte: Elaborado pelo autor (2026).

### 4.2 Calculadora Científica, entrada direta e teclado acessível

A Calculadora Científica foi definida como porta de entrada do CalcLab, abrindo com o visor zerado (`0`) e sem modais intrusivos, permitindo digitação imediata pelo teclado físico ou pelo teclado virtual de 43 teclas. A Figura 3 ilustra a interface consolidada nos temas escuro e claro em computadores e sua adaptação responsiva para telas móveis ($390 \times 844\text{ px}$), nas quais o cabeçalho exibe apenas o símbolo compacto da marca.

Figura 3 – Interface da Calculadora Científica nos temas escuro, claro e responsivo móvel (390 × 844 px)

![Interface da Calculadora Científica nos temas escuro, claro e responsivo móvel](figuras/fig03-cientifica-temas-responsivo.png)

Fonte: Elaborado pelo autor (2026).

No plano computacional, o avaliador científico (`avaliarCientifica`) utiliza um tradutor em três estágios (`traduzirCientifica` e `executarCientifica`) que, antes de qualquer execução, valida a expressão contra uma lista restrita de identificadores permitidos (`validarSintaxeSegura`), bloqueando injeção de código JavaScript. Na etapa 1, normalizam-se grafias matemáticas naturais — vírgula decimal, operadores `×`, `÷` e `−`, expoentes sobrescritos (`3²`, `ln(e³)`), barras de módulo (`|x|`) e funções inversas (`arcsen`, `arccos`, `arctg`). Na etapa 2, insere-se a multiplicação implícita abrangendo números, parênteses, funções e constantes (`2pi`, `2e`, `3sen(π/2)`, `2sqrt(9)`, `(1)(2)`), sem corromper notação científica (`1e3`, `2,5e2`). Na etapa 3, mapeiam-se os identificadores para funções internas sem dígitos no nome (`_log`, `_ln`, `_tg`, `_pow`, `_abs`, `_fatorial`), prevenindo colisões léxicas e permitindo diagnosticar a causa exata de cada erro de domínio.

Entre as propriedades matemáticas implementadas nessa camada, destacam-se:

a) **potências e indeterminações:** associação à direita ($2^{3^2} = 512$), precedência correta de sinal unário ($-2^2 = -4$ e $(-2)^2 = 4$), avaliação real de raízes ímpares de bases negativas via `_potenciaReal` ($(-8)^{1/3} = -2$) e detecção semântica de $0^0$ como indeterminação em qualquer grafia (`0^0`, `(0)^0`, `0⁰`, `0^(1−1)`);
b) **logaritmos e trigonometria:** suporte unificado a `log(x)` (base 10), `log(x, b)`, `log_b(x)`, `log₂(x)` e `log2(8)`, com validação explícita de $b > 0$ e $b \neq 1$; detecção de polos da tangente em todo $\pi/2 + k\pi$ ($k \in \mathbb{Z}$) durante a avaliação de `_tg`; conversão angular consistente tanto nos argumentos diretos quanto nos retornos das inversas em graus e radianos;
c) **ergonomia de teclado e precisão de memória:** a tecla `1/x` opera contextualmente sobre a seleção, o último resultado confirmado ou a expressão inteira, inserindo `1/(` na Científica ou `1/x` nos modos de função quando o campo está vazio; a porcentagem interpreta `200+10%` como $220$ e `200−10%` como $180$, explicitando a leitura ao usuário; a tecla `±` preserva agrupamentos com parênteses separados (`−(2)+(3)`); e as operações `M+`, `M−`, `MR` e `Ans` utilizam o valor numérico integral limpo a 12 algarismos significativos, evitando o acúmulo de resíduos binários ($0,1 + 0,2 \to \text{MR} = 0,3$).

### 4.3 Estudo completo de funções e limites

O módulo de **Funções** implementa o estudo analítico parametrizado de oito famílias fundamentais — constante, afim, linear, quadrática, modular, exponencial ($f(x) = C \cdot a^x$, com $a > 0$ e $a \neq 1$), logarítmica ($\log_a(x)$ por mudança de base $\ln(x)/\ln(a)$, com $x > 0$) e trigonométrica — além de aceitar expressões livres. Para a função quadrática $f(x) = ax^2 + bx + c$, o motor trata explicitamente os casos degenerados ($a = 0$, incluindo a função identicamente nula, na qual todo $x \in \mathbb{R}$ é raiz), aplica uma variante numericamente estável da fórmula de Bhaskara para evitar cancelamento catastrófico em raízes de pequena magnitude (Burden; Faires; Burden, 2016) e valida a ordenada do vértice $y_v$ em $x_v = -b/(2a)$ por até quatro expressões independentes, conforme as Equações (1) a (4), em que $r_1$ e $r_2$ representam as raízes reais de $f(x) = 0$:

$$y_v = -\frac{\Delta}{4a} \tag{1}$$

$$y_v = f(x_v) = a x_v^2 + b x_v + c \tag{2}$$

$$y_v = c - \frac{b^2}{4a} \tag{3}$$

$$y_v = -\frac{a(r_2 - r_1)^2}{4}, \quad \text{para } \Delta \ge 0 \tag{4}$$

A Figura 4 exibe o estudo da função quadrática clássica $f(x) = x^2 - 4x - 5$, com discriminante $\Delta = 36$, raízes $(-1, 0)$ e $(5, 0)$, intercepto $(0, -5)$, vértice $V(2, -9)$, eixo de simetria $x = 2$ e emissão do selo *Verificado*. Do ponto de vista interpretativo exigido pela Aula 1 da disciplina, os oito tipos implementados superam o mínimo de cinco funções distintas: na constante $f(x) = 5$ (domínio $\mathbb{R}$, imagem $\{5\}$), a taxa de variação é nula; na afim $f(x) = 2x + 1$ (domínio e imagem $\mathbb{R}$, raiz $x = -1/2$), o coeficiente angular positivo indica crescimento uniforme; na linear $f(x) = 3x$, há proporcionalidade direta passando pela origem; na quadrática $f(x) = x^2 - 4x - 5$, a concavidade voltada para cima ($a > 0$) assegura mínimo global em $V(2, -9)$ e imagem $[-9, +\infty)$; na modular $f(x) = |x|$ (imagem $[0, +\infty)$), o ponto anguloso em $x = 0$ marca inversão de monotonicidade; na exponencial $f(x) = C \cdot a^x$, observa-se crescimento ou decaimento percentual com assíntota horizontal $y = 0$; na logarítmica $f(x) = \log_a(x)$ (domínio $(0, +\infty)$, assíntota vertical $x = 0$), modela-se a inversa da exponencial; e na trigonométrica $A\operatorname{sen}(Bx + C) + D$, descrevem-se fenômenos periódicos com amplitude $|A|$, período $2\pi/|B|$ e fase $-C/B$.

Figura 4 – Módulo de Estudo Completo de Funções exibindo a função quadrática f(x) = x² − 4x − 5 com raízes, vértice, eixo de simetria e selo de verificação

![Módulo de Estudo Completo de Funções com função quadrática](figuras/fig04-modulo-funcoes.png)

Fonte: Elaborado pelo autor (2026).

No módulo de **Limites e Continuidade** (`calcularLimiteGeral`), o motor calcula limites laterais em pontos finitos ($x \to a^-$ e $x \to a^+$) e limites no infinito ($x \to \pm\infty$), distinguindo convergência finita, divergência para $\pm\infty$, inexistência por divergência lateral (como $\lim_{x \to 0} 1/x$), inexistência por ausência de domínio real em um dos lados (como $\sqrt{x}$ para $x \to 0^-$) e oscilação persistente (como $\operatorname{sen}(x)$ para $x \to +\infty$ ou $\operatorname{sen}(1/x)$ para $x \to 0$).

Para eliminar o erro residual de amostras finitas simples — que faziam, por exemplo, $\lim_{x \to +\infty} 1/x$ aparecer como $0,0001$ —, implementou-se a extrapolação de Richardson (Burden; Faires; Burden, 2016) em $t = 1/x$ com amostragem até $x = 10^6$, dada pela Equação (5):

$$R(x) = \frac{10 \cdot f(10x) - f(x)}{9} \tag{5}$$

Em pontos finitos, a mesma técnica combina aproximações em $\delta \in \{10^{-3}, 10^{-4}, 10^{-5}\}$, revertendo de forma segura para $f(a \pm 10^{-4})$ quando há cancelamento numérico ou oscilação. A Figura 5 apresenta o caso emblemático da descontinuidade removível $\lim_{x \to 2} (x^2 - 4)/(x - 2) = 4$, evidenciando o ponto vazado (buraco) exatamente em $(2, 4)$ sem interpolação artificial da indefinição $0/0$. Na interpretação prática da Aula 2, esse resultado demonstra que o comportamento tendencial na vizinhança de $x = 2$ converge a um valor finito estável mesmo quando a expressão original não está definida no ponto, em contraste direto com $\lim_{x \to 0} 1/x$, no qual a divergência lateral ($-\infty$ à esquerda e $+\infty$ à direita) comprova a inexistência do limite bilateral e alerta para uma barreira assintótica vertical em $x = 0$, e com $\lim_{x \to +\infty} (3x^2 + 2x)/(x^2 + 1) = 3$, que revela o patamar de saturação de longo prazo do modelo racional.

Figura 5 – Módulo de Limites e Continuidade ilustrando a descontinuidade removível em lim(x → 2) (x² − 4)/(x − 2) = 4

![Módulo de Limites e Continuidade ilustrando descontinuidade removível](figuras/fig05-modulo-limites.png)

Fonte: Elaborado pelo autor (2026).

### 4.4 Derivadas simbólicas, integrais e métodos numéricos

O módulo de **Derivadas** (`derivarElementar` e `analisarDerivadaExpressao`) implementa um diferenciador simbólico recursivo capaz de decompor expressões em árvore sintática externa (`separarOperadorExterno`) e aplicar seis regras executáveis (superando o mínimo de cinco regras exigido pela Aula 3), todas verificadas em `tests/calculo-regras.test.js`: (i) constante, $\frac{d}{dx}[7] = 0$; (ii) potência, $\frac{d}{dx}[x^4] = 4x^3$; (iii) soma/subtração, $\frac{d}{dx}[x^3 - 3x] = 3x^2 - 3$; (iv) produto, $\frac{d}{dx}[x^3 \operatorname{sen}(x)] = 3x^2\operatorname{sen}(x) + x^3\cos(x)$; (v) quociente, $\frac{d}{dx}[(x^2 + 1)/(x + 2)] = (x^2 + 4x - 1)/(x + 2)^2$; e (vi) regra da cadeia, $\frac{d}{dx}[\operatorname{sen}(2x + 1)] = 2\cos(2x + 1)$. Cada derivada simbólica $f'(x)$ é conferida independentemente pelo quociente incremental central com passo $h > 0$ suficientemente pequeno, conforme a Equação (6):

$$f'(x_0) \approx \frac{f(x_0 + h) - f(x_0 - h)}{2h} \tag{6}$$

Adicionalmente, o motor compara as derivadas laterais à esquerda e à direita para identificar pontos angulosos nos quais a derivada não existe — como em $f(x) = |x|$ no ponto $x = 0$, em que as derivadas laterais assumem $-1$ e $+1$. Na interpretação prática e geométrica, $f'(x_0)$ fornece a taxa de variação instantânea e o coeficiente angular da reta tangente, permitindo determinar intervalos de crescimento ($f' > 0$), decrescimento ($f' < 0$) e pontos críticos estacionários ($f' = 0$). No laboratório gráfico, exibem-se simultaneamente a função original $f(x)$ em verde, a função derivada $f'(x)$ em vermelho e a reta tangente no ponto de análise $x_0$ em azul tracejado, conforme demonstra a Figura 6 para $f(x) = x^3 \cdot \operatorname{sen}(x)$ em $x_0 = 1$, cujo resultado $f'(1) = 3\operatorname{sen}(1) + \cos(1) \approx 3,0647$ recebe o selo *Verificado*.

Figura 6 – Módulo de Derivadas com sobreposição de f(x) = x³ · sen(x), sua derivada simbólica f'(x) e a reta tangente em x₀ = 1

![Módulo de Derivadas com função original, derivada e reta tangente](figuras/fig06-modulo-derivadas.png)

Fonte: Elaborado pelo autor (2026).

No módulo de **Integrais** (`integrarElementar` e `calcularIntegral`), o sistema oferece suporte a integrais definidas e indefinidas, contemplando seis regras analíticas executáveis (superando o mínimo de cinco regras exigido pela Aula 4), todas validadas em `tests/calculo-regras.test.js` e `tests/integrais-modulo.test.js`: (i) constante, $\int 3\,dx = 3x + C$; (ii) potência (incluindo expoentes fracionários $x^{p/q}$, com $p/q \neq -1$, e $\sqrt{x}$), $\int_0^3 x^2\,dx = [x^3/3]_0^3 = 9$; (iii) soma/subtração, $\int (x^2 + 2x - 1)\,dx = x^3/3 + x^2 - x + C$; (iv) exponencial, $\int e^{2x}\,dx = e^{2x}/2 + C$; (v) trigonométrica, $\int \operatorname{sen}(x)\,dx = -\cos(x) + C$; e (vi) substituição simples, $\int 2x\cos(x^2)\,dx = \operatorname{sen}(x^2) + C$, além de primitivas adicionais incorporadas na revisão final ($\ln x$, $1/x^2$, $k/x$, $x e^x$, $1/(1 + x^2)$, $|x|$, $\operatorname{sen}^2 x$ e $\cos^2 x$). Obtida a primitiva $F(x)$, aplica-se o Teorema Fundamental do Cálculo (Stewart, 2017), expresso na Equação (7):

$$\int_a^b f(x)\,dx = F(b) - F(a) \tag{7}$$

A concessão do selo *Verificado* nesse módulo exige dupla confirmação independente: (i) a derivada numérica da primitiva $F'(x)$ deve coincidir com o integrando $f(x)$ em nove pontos de controle no intervalo; e (ii) o valor analítico $F(b) - F(a)$ deve concordar com a quadratura composta pela Regra de Simpson (Burden; Faires; Burden, 2016) dentro de erro absoluto menor ou igual a $10^{-6}$. A aba *Métodos* compara explicitamente a Soma de Riemann pelo Ponto Médio para $n \in \{4, 10, 100\}$ partições frente à Regra de Simpson, exibindo os respectivos erros numéricos. Visualmente, regiões acima do eixo horizontal recebem sombreamento verde (contribuição positiva) e regiões abaixo recebem sombreamento vermelho (contribuição negativa), distinguindo integral líquida e área geométrica total — propriedade verificada em $\int_0^{2\pi} \operatorname{sen}(x)\,dx = 0$ com área geométrica igual a $4$. A Figura 7 mostra a integral definida $\int_0^3 x^2\,dx = 9$, com limites coloridos, área sombreada e controle de partições.

Figura 7 – Módulo de Integrais apresentando ∫₀³ x² dx = 9 com área sombreada, limites coloridos e controle de partições de Riemann

![Módulo de Integrais apresentando integral definida de x² de 0 a 3](figuras/fig07-modulo-integrais.png)

Fonte: Elaborado pelo autor (2026).

### 4.5 Trigonometria e ambientes complementares

O módulo de **Trigonometria** passou por uma reformulação completa em seis etapas (T1 a T6), unificando o estado canônico para a família transformada $f(x) = A \cdot \operatorname{fn}(Bx + C) + D$, com graduação do eixo horizontal em múltiplos de $\pi/2$, cálculo dinâmico dos polos de $\operatorname{tg}(Bx + C)$ em $(\pi/2 + k\pi - C)/B$ ($k \in \mathbb{Z}$, $B \neq 0$) mesmo após zoom ou arrasto, tratamento de casos degenerados ($A = 0$ ou $B = 0$), tabela de 17 ângulos notáveis e ciclo trigonométrico interativo em SVG com valores exatos e decimais. A Figura 8 documenta a evolução visual antes e depois dessa revisão, incluindo o traçado assintótico sem segmentos espúrios em $\operatorname{tg}(x)$ e o ciclo unitário.

Figura 8 – Evolução da auditoria visual e matemática no módulo de Trigonometria (antes, após correções T1–T6 e comportamento assintótico de tg(x))

![Evolução visual e matemática no módulo de Trigonometria](figuras/fig08-trigonometria-evolucao.png)

Fonte: Elaborado pelo autor (2026).

Os demais ambientes complementam a formação básica de engenharia sob o mesmo padrão visual e arquitetural (Figura 9):

a) **Álgebra:** além das sete ferramentas algébricas acessíveis por um seletor personalizado com navegação integral por teclado (substituindo o elemento nativo do navegador, que rompia a coesão visual), incorporou-se um resolvedor de equações (`resolverEquacao`) que combina análise léxica/sintática, isolamento algébrico, fatoração polinomial, resolução de equações racionais, radicais, exponenciais, logarítmicas, modulares, trigonométricas e busca numérica para casos transcendentes (como $x^x = 4$). Todas as soluções candidatas são revalidadas na equação original, descartando automaticamente raízes estranhas introduzidas ao elevar ambos os membros ao quadrado (como $x = -3$ em $\sqrt{x + 7} = x + 1$) ou ao eliminar denominadores (como $x = 2$ em $(x^2 - 4)/(x - 2) = 4$);
b) **Geometria:** calcula áreas, perímetros e volumes de 11 sólidos e figuras planas com diagramas proporcionais em SVG, recusando explicitamente qualquer medida nula, negativa ou não numérica em vez de substituí-la silenciosamente por um padrão;
c) **Vetores e Matrizes:** realiza operações vetoriais no plano $\mathbb{R}^2$ (declarando indefinido o ângulo quando há vetor nulo) e suporta matrizes $2 \times 2$ e $3 \times 3$ completas, incluindo determinante por expansão de Laplace e inversa pela matriz adjunta com critério unificado de singularidade ($|\det| \le 10^{-12} \cdot \text{escala}$);
d) **Estatística e Modelagem:** computa medidas de tendência central e dispersão com histograma em SVG, diferenciando corretamente vírgula decimal quando os dados são separados por ponto e vírgula (`1,5; 2,5; 3`), ignorando separadores finais vazios e classificando a variância amostral de um único elemento ($n = 1$) como indefinida; o módulo de Modelagem aplica modelos exponenciais e quadráticos a contextos práticos.

Figura 9 – Módulos complementares de Álgebra, Geometria, Vetores e Estatística com renderização vetorial em SVG e Canvas

![Módulos complementares de Álgebra, Geometria, Vetores e Estatística](figuras/fig09-modulos-complementares.png)

Fonte: Elaborado pelo autor (2026).

---

## 5 AUDITORIAS TÉCNICAS, RESULTADOS E DISCUSSÃO

A robustez do CalcLab resultou de uma disciplina rigorosa de auditorias iterativas orientadas pelo ciclo *reprodução do defeito → criação de teste que falha → correção da causa-raiz → busca de padrões análogos nos demais módulos → regressão global*. Esta seção analisa as principais correções efetuadas, apresenta os resultados quantitativos da bateria de testes e discute com transparência as limitações conhecidas.

### 5.1 Correções matemáticas, de estado e de interface

Ao longo das auditorias conduzidas entre 11 e 30 de novembro de 2026, dezenas de falhas sutis de alta gravidade — capazes de exibir um valor incorreto sob aparência de rigor — foram diagnosticadas e erradicadas. O Quadro 2 reúne os casos tecnicamente mais representativos, evidenciando causa-raiz, solução arquitetural e impacto na confiabilidade matemática.

Quadro 2 – Principais defeitos críticos identificados nas auditorias técnicas e suas respectivas soluções arquiteturais

| ID / Ciclo | Módulo | Defeito reproduzido | Causa-raiz identificada | Solução implementada e teste de regressão |
| :--- | :--- | :--- | :--- | :--- |
| QA-9 | Funções | Raiz menor em $x^2 + 10^9x + 1$ perdia precisão por cancelamento | Subtração direta de grandezas próximas na fórmula de Bhaskara | Racionalização numericamente estável em `calcularQuadratica` (`regressoes-matematicas.test.js`) |
| QA-10 / 11 | Verificação | `NaN` comparado a `NaN` ou amostragem simples autorizava selo *Verificado* | Comparação frouxa e *flags* estáticas em expressões livres | Validação estrita em `verificarResultadoDuplo` exigindo finitude e segundo método real |
| D1 / CSS | Gráficos | Legenda flutuante cobria quase todo o gráfico de Funções e Integrais | Cascata CSS atribuía quatro âncoras simultâneas (`top`, `right`, `bottom`, `left`) | Cancelamento explícito de `top: auto` e `right: auto` + teste estrutural `graficos-layout.test.js` |
| T1–T6 | Trigonometria | Fórmula incompleta sem $C$ e $D$; campos perdiam foco ao digitar | Renderização completa recriava nós do DOM; assíntotas restritas à janela inicial | Estado canônico em `state.trigonometria`, atualização sem recriar *inputs* e polos dinâmicos |
| TEC-1 | Teclado | Botão `1/x` com valor `4` gerava `41/(` e descartava o foco | Concatenação literal `data-key-ins="1/("` seguida de rerrenderização | Operação contextual sobre seleção/resultado/expressão e devolução de foco (863 ações no Firefox) |
| B1 | Científica | `log(x)` e a tecla **log** sempre retornavam erro de domínio | `_log10(` sofria regra `(\d)(\()`, virando `_log1*0(x)` | Tradutor em 3 etapas com funções internas sem dígitos (`_log`) e suporte a base arbitrária |
| B4 / B5 | Científica | `0⁰` só era acusado na grafia literal `0^0`; polos da tangente só em 4 ângulos | Detecção feita por expressão regular sobre o texto bruto | Verificação semântica em tempo de avaliação dentro de `_pow` e `_tg` |
| B9 / B10 | Memória / Ans | `0,1 + 0,2` na memória resultava em `0,30000000000000004`; `Ans` arredondava $\pi$ | Leitura do texto formatado do visor em vez do valor numérico completo | Armazenamento do campo numérico `valor`, limpeza a 12 algarismos e `textoExatoParaAns` |
| B16 / B17 | Matrizes | Botão *Aumentar para 3×3* travava o módulo; inversa divergia do determinante | Grade fixa em $2 \times 2$ e dois limiares distintos para $\det = 0$ | Grade dinâmica $n \times n$, Laplace, adjunta e limiar unificado $\|\det\| \le 10^{-12}\cdot\text{escala}$ |
| B19 / B20 | Limites | $\lim_{x \to \infty} 1/x$ exibia $0,0001$; $\lim_{x \to 3} x^2$ exibia laterais $8,999$ e $9,001$ | Exibição direta de amostra fixa $f(10^4)$ ou $f(a \pm 10^{-4})$ | Amostragem até $10^6$ e extrapolação de Richardson em infinito e pontos finitos |
| B21 | Integrais | $\int_0^4 \sqrt{x}\,dx$ retornava $5,33325$ (erro de Simpson na singularidade da derivada) | Ausência de regra de potência para radicais e expoentes fracionários | Primitiva analítica exata para $\sqrt{x}$ e $x^{p/q}$, preservando precedência de `x^2/3` |
| B22 / B23 | Estatística | `1,5; 2,5; 3` virava cinco dados; variância amostral com $n = 1$ retornava $0$ | Separação irrestrita por vírgula e troca do divisor $n - 1$ por $n$ | Reconhecimento de `;` para vírgula decimal e retorno explícito de *Indefinido* para $n = 1$ |

Fonte: Elaborado pelo autor (2026).

Paralelamente às correções algorítmicas, a arquitetura visual evoluiu substancialmente para eliminar redundâncias de interface e atender aos princípios de usabilidade de Nielsen (1993) e de acessibilidade do W3C (2018). O Quadro 3 compara o estado inicial do protótipo com a versão consolidada.

Quadro 3 – Comparativo das principais evoluções de interface e usabilidade entre o protótipo inicial (MathLab) e a versão consolidada (CalcLab 2.0)

| Dimensão de interface | Protótipo inicial (MathLab) | Versão consolidada (CalcLab 2.0) |
| :--- | :--- | :--- |
| Cabeçalho e ações globais | Dez controles concorrendo por espaço; exportações dispersas em três áreas | Cinco grupos coesos: marca, busca (`Ctrl+K`), favoritos, menu *Compartilhar* (5 formatos) e *Configurações* |
| Primeira abertura e Científica | Visor pré-preenchido com editor de fórmulas competindo com o teclado | Abertura animada de 2 s (com descarte imediato), entrada direta na Científica com visor `0` e exemplos sob demanda |
| Alinhamento e controles | Alturas variadas (25 a 37 px), emojis mistos, rótulo *Intuição* invertido ao expandir detalhes | Ícones SVG padronizados (16 px), abas de 36 px, botão principal simétrico de 44 px e rotação exclusiva da seta |
| Seletor de Álgebra e propriedades | `<select>` nativo cinza desalinhado ao tema; propriedades encostadas na borda | *Combobox* acessível em tema azul com navegação por setas/Home/End/Esc; margem de 12 px e números tabulares |
| Responsividade e persistência | Foco perdido em ações de teclado; sem tratamento específico para telas de 390 px | Foco preservado em 100% das teclas; símbolo compacto em telas estreitas; histórico de sessão separado de favoritos |

Fonte: Elaborado pelo autor (2026).

### 5.2 Evidências da suíte de testes automatizados e regressão

A execução integral dos comandos `npm test`, `npm run test:golden` e `node tests/propriedades-calculo.test.js` na versão consolidada confirmou 100% de aprovação em todas as verificações, sem qualquer erro de execução em JavaScript. Complementarmente, os registros das baterias em navegador real (Firefox *headless* via WebDriver, utilizando exclusivamente a biblioteca padrão do Python) validaram o comportamento visual, o teclado e a geometria de tela em 132 combinações de interface de usuário (UI): 11 modos $\times$ 3 resoluções ($1366 \times 768$, $1536 \times 864$ e $1920 \times 1080$) $\times$ 4 níveis de zoom nativo (90%, 100%, 110% e 125%). O Quadro 4 consolida os resultados dessas verificações em ambos os ambientes.

Quadro 4 – Resultados consolidados da bateria automatizada de verificação matemática, estado, documentação e regressão (Node.js e Firefox)

| Suíte / Ferramenta de verificação | Ambiente | Volume verificado | Aprovação (%) | Escopo principal coberto |
| :--- | :--- | :--- | ---: | :--- |
| `modulos-gerais.test.js` | Node.js | 15 casos | 100,0 | Exemplos integrados de Científica, Funções, Limites, Derivadas, Geometria e Estatística |
| `sincronizacao-estado.test.js` | Node.js | 13 casos | 100,0 | Sincronização bidirecional *Fórmula pronta* $\leftrightarrow$ *Normal*, precisão e *undo/redo* |
| `funcoes-auditoria.test.js` | Node.js | 800 funções (4.000 comparações) | 100,0 | 100 funções aleatórias por família (semente `20261111`), identidades e marcadores |
| `regressoes-matematicas.test.js` | Node.js | 20 casos | 100,0 | Estabilidade numérica de Bhaskara, segurança do *parser*, selos e limites |
| `calculo-regras.test.js` | Node.js | 14 blocos | 100,0 | 6 regras de derivação, 6 de integração, quina em $\|x\|$ e singularidades |
| `graficos-renderizacao.test.js` | Node.js | 4 cenários | 100,0 | Separação de ramos em assíntotas ($1/x$, $\operatorname{tg} x$) e área líquida de polígonos |
| `integrais-modulo.test.js` | Node.js | 6 blocos | 100,0 | Janela, Ponto Médio, Simpson, áreas com sinal e limites invertidos |
| `graficos-layout.test.js` | Node.js | 1 verificação estrutural | 100,0 | Cascata CSS de `.graph-legend-floating` e pílula de coordenadas |
| `trigonometria-modulo.test.js` | Node.js | 7 blocos + 243 combinações | 100,0 | Parâmetros $A, B, C, D$, polos de $\operatorname{tg}(x)$, 17 ângulos notáveis e tabela |
| `correcoes-auditoria.test.js` | Node.js | 24 verificações | 100,0 | Regressão completa dos defeitos B1–B23 e guarda dos exemplos da AP2 |
| `propriedades-calculo.test.js` | Node.js | 235 casos | 100,0 | Precedência, raízes, logaritmos, equações algébricas/transcendentes e cálculo |
| `documentacao-links.test.js` | Node.js | 152 vínculos em 16 `.md` | 100,0 | Integridade de caminhos relativos e âncoras segundo regras de *slug* |
| `regressao/golden/conferir.js` | Node.js | 309 entradas | 100,0 | Referência *golden master* (269 entradas originais + 40 casos de auditoria) |
| `interface-firefox.py` | Firefox | 132 combinações de UI + T1–T6 | 100,0 | *Layout*, zoom nativo (90%–125%), console sem erros e aceitação nos 11 modos |
| `teclado-firefox.py` | Firefox | 863 ações (42 cenários) | 100,0 | Todas as 43 teclas em 5 contextos de edição, mouse e Enter, com foco preservado |
| `correcoes-firefox.py` | Firefox | 19 verificações | 100,0 | Validação visual dos defeitos B1–B23, grade $3 \times 3$ e abas em navegador real |

Fonte: Elaborado pelo autor (2026).

A progressão histórica da maturidade de testes ao longo do projeto é sintetizada visualmente na Figura 10, evidenciando a expansão contínua de 6 suítes iniciais para 12 suítes integradas ao comando `npm test`, acompanhada pela ampliação da rede de proteção *golden master* e pelos testes de aceitação no navegador.

Figura 10 – Evolução histórica da cobertura de testes automatizados e auditorias de qualidade no projeto CalcLab

![Evolução da cobertura de suítes automatizadas e marcos de qualidade](figuras/fig10-evolucao-testes-auditorias.png)

Fonte: Elaborado pelo autor (2026).

Em particular, na auditoria de 27/11/2026, a execução da suíte `correcoes-auditoria.test.js` contra o código anterior (`git archive HEAD`) produziu falha em 23 das 24 verificações (aprovando exclusivamente a verificação de guarda dos recursos já funcionais), enquanto todas as 24 verificações passaram após as correções. No *golden master*, das 269 entradas originais, 169 permaneceram idênticas, 80 ganharam apenas o campo numérico `valor` (usado por `Ans` e memória) e 20 tiveram seus resultados corrigidos — como `log(1000)` passando de erro de domínio para `3`, $\lim_{x \to \infty} (3x^2 + 2x)/(x^2 + 1)$ passando de `3,0002` para `3` e $\int x^{1/2}\,dx$ recebendo primitiva simbólica exata.

Para facilitar a conferência docente segundo a rubrica oficial da disciplina (total de 6,00 pontos), o Quadro 5 correlaciona cada critério avaliativo às respectivas evidências executáveis presentes no CalcLab.

Quadro 5 – Matriz de atendimento aos critérios de avaliação do Projeto Final de CDI (AP2 — 2026.2)

| Critério da rubrica (peso) | Requisito mínimo exigido | Evidência executável entregue no CalcLab |
| :--- | :--- | :--- |
| Funções — Aula 1 (1,00 pt) | Pelo menos 5 tipos distintos com domínio, imagem, entradas/saídas e gráfico ou tabela | 8 tipos parametrizados + expressões livres, vértice validado por 4 formas, gráfico Canvas, tabela e 800 funções aleatórias em `funcoes-auditoria.test.js` |
| Limites — Aula 2 (1,00 pt) | Cálculo de limites, propriedades, laterais/infinitos, inexistência e interpretação | Descontinuidade removível com buraco vazado, assíntotas verticais, extrapolação de Richardson em infinito/finito e detecção de oscilação (`sen(1/x)`) |
| Derivadas — Aula 3 (1,00 pt) | Pelo menos 5 regras distintas de derivação e demonstração dos resultados | 6 regras executáveis (constante, potência, soma/subtração, produto, quociente e cadeia), simplificação simbólica, reta tangente e quociente incremental |
| Integrais — Aula 4 (1,00 pt) | Pelo menos 5 regras distintas de integração (definidas ou indefinidas) | 6 regras executáveis + primitivas adicionais ($\sqrt{x}$, $\ln x$, $x e^x$, $1/(1+x^2)$), definidas e indefinidas, Simpson ($\le 10^{-6}$), Riemann e áreas com sinal |
| Funcionamento e validação (0,67 pt) | Aplicação executável, resultados verificáveis, testes e tratamento de erros | Aplicação *off-line* em `index.html`, 12 suítes Node.js (100%), 235 propriedades, 309 entradas *golden master*, Firefox WebDriver e tratamento rigoroso de domínio |
| GitHub e documentação (0,67 pt) | Repositório com *commits* progressivos, README/relatório, execução e registro de prompts | Repositório GitHub com 42 *commits*, README completo, guias, relatórios de auditoria, 157 vínculos verificados e registro de prompts (Apêndice A) |
| Clareza, criatividade e organização (0,67 pt) | Interface utilizável, código organizado/legível, criatividade e adequação | Identidade visual CalcLab (WCAG 2.1 AA), arquitetura em 4 camadas (18.527 linhas), entrada *Fórmula pronta* $\leftrightarrow$ *Normal*, temas claro/escuro e 11 módulos |

Fonte: Elaborado pelo autor (2026).

### 5.3 Limitações conhecidas e transparência acadêmica

O rigor científico exige explicitar as fronteiras técnicas do sistema sem atribuir-lhe capacidades não demonstradas. Quatro limitações principais permanecem documentadas no projeto:

a) **motor simbólico complementar em Python (`src/python/motor_simbolico.py`):** embora sua sintaxe tenha sido conferida via `ast.parse`, a biblioteca `SymPy` não estava instalada no ambiente local sem rede, razão pela qual o módulo Python não foi executado funcionalmente nem utilizado para certificar o motor JavaScript. A inspeção estática revelou duas divergências conhecidas frente à versão web: a porcentagem no módulo Python equivale sempre a $X/100$ (`200+10%` resulta em $200,1$) e o SymPy avalia `0**0` como $1$ na própria leitura;
b) **aritmética compartilhada nas verificações em JavaScript:** ainda que os testes confrontem implementações algorítmicas independentes (por exemplo, derivação simbólica versus quociente incremental, ou primitiva versus Regra de Simpson), ambos os métodos compartilham a aritmética IEEE 754 e as funções elementares do motor JavaScript, não configurando dois sistemas de álgebra computacional externos distintos;
c) **limites de generalidade simbólica:** o diferenciador e o integrador elementares cobrem com rigor os subconjuntos e regras implementados, não oferecendo solução analítica universal para integrais impróprias, substituições arbitrárias ou primitivas não elementares (como a integral definida de $e^{-x^2}$, tratada explicitamente como aproximação numérica). Da mesma forma, em expressões livres sem modelo parametrizado, não se declara prova global de domínio, imagem ou paridade por amostragem finita;
d) **distinção entre automação e homologação humana:** as baterias em Node.js e Firefox não substituem a inspeção visual e pedagógica realizada por avaliadores humanos em diferentes navegadores, dispositivos físicos e leitores de tela, etapa formalizada em `docs/roteiro-validacao-humana.md`.

---

## 6 CONSIDERAÇÕES FINAIS

Este artigo apresentou a concepção, a arquitetura, a implementação matemática, o refinamento visual e a verificação automatizada do CalcLab, um laboratório web completo desenvolvido para apoiar o estudo de Cálculo Diferencial e Integral e disciplinas correlatas na graduação em Engenharia de Software. Ao integrar onze módulos especializados em uma arquitetura em camadas de 18.527 linhas, sem dependências obrigatórias em tempo de execução, o projeto superou a limitação das calculadoras convencionais ao articular simultaneamente os registros algébrico, gráfico, tabular e descritivo sob uma fonte única de estado.

Os resultados empíricos demonstram que a combinação de métodos numéricos estáveis — como a racionalização na fórmula quadrática, a extrapolação de Richardson em limites, o quociente incremental central em derivadas e a dupla conferência por Regra de Simpson em integrais — com uma disciplina sistemática de testes automatizados elevou substancialmente a confiabilidade do sistema. A aprovação integral nas 12 suítes Node.js, nas 309 entradas do *golden master*, nos 235 casos de propriedades e equações, nos 152 vínculos de documentação e nas baterias de navegador real no Firefox (863 ações de teclado e mouse e 132 combinações de *layout* e zoom) comprova a solidez da engenharia empregada, ao mesmo tempo em que o registro transparente de limitações e do uso assistido de IA assegura integridade acadêmica.

Como trabalhos futuros, vislumbram-se quatro frentes prioritárias: (i) execução do motor simbólico em Python diretamente no navegador via WebAssembly (*Pyodide*) para validação cruzada entre motores verdadeiramente heterogêneos; (ii) expansão do laboratório para conteúdos de Cálculo Multivariável (derivadas parciais, gradientes e superfícies tridimensionais em WebGL); (iii) realização de testes formais de acessibilidade com leitores de tela reais (NVDA e VoiceOver); e (iv) aplicação de estudos empíricos de usabilidade e aprendizagem com turmas de graduação em Engenharia para mensurar o impacto pedagógico do CalcLab em sala de aula.

---

## REFERÊNCIAS

BURDEN, Richard L.; FAIRES, J. Douglas; BURDEN, Annette M. **Análise numérica**. 3. ed. São Paulo: Cengage Learning, 2016.

DUVAL, Raymond. Registros de representações semióticas e funcionamento cognitivo da compreensão em matemática. In: MACHADO, Silvia Dias Alcântara (org.). **Aprendizagem em matemática**: registros de representação semiótica. Campinas: Papirus, 2003. p. 11-33.

GUIDORIZZI, Hamilton Luiz. **Um curso de cálculo**. 6. ed. Rio de Janeiro: LTC, 2018. v. 1.

INSTITUTE OF ELECTRICAL AND ELECTRONICS ENGINEERS. **IEEE Std 754-2019**: IEEE Standard for Floating-Point Arithmetic. New York: IEEE, 2019.

NIELSEN, Jakob. **Usability engineering**. San Francisco: Morgan Kaufmann, 1993.

SOMMERVILLE, Ian. **Engenharia de software**. 10. ed. São Paulo: Pearson Education do Brasil, 2018.

STEWART, James. **Cálculo**. Tradução da 8. ed. norte-americana por Helena Maria Ávila de Castro. São Paulo: Cengage Learning, 2017. v. 1.

WORLD WIDE WEB CONSORTIUM. **Web Content Accessibility Guidelines (WCAG) 2.1**. [S. l.]: W3C, 5 jun. 2018. W3C Recommendation. Disponível em: https://www.w3.org/TR/2018/REC-WCAG21-20180605/. Acesso em: 30 nov. 2026.

---

## APÊNDICE A – REGISTRO DE USO DE FERRAMENTAS DE INTELIGÊNCIA ARTIFICIAL E PROMPTS

Em atendimento às diretrizes de transparência acadêmica do Projeto Final de Cálculo Diferencial e Integral (AP2 — 2026.2), o Quadro 6 consolida o registro dos prompts utilizados com ferramentas de inteligência artificial durante o desenvolvimento, a refatoração e a auditoria do CalcLab, conforme documentado em `docs/registro-de-prompts.md`. Quando o texto literal do pedido foi preservado, ele é transcrito entre aspas; nos demais casos, apresenta-se o resumo fiel da solicitação.

Quadro 6 – Registro cronológico de uso assistido de ferramentas de IA, resultados obtidos, ajustes e validação humana

| Nº | Data | Ferramenta | Objetivo | Texto do prompt (ou resumo) | Resultado obtido | Ajustes e validação humana |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 20/11/2026 | Codex | Identidade CalcLab e primeira abertura | Resumo: propor FIEL e CHAPADA, aplicar a escolhida e abrir a Científica zerada com atalhos e exemplos sob demanda | Propostas em SVG, rede de segurança e implementação na ramificação de identidade | Autor aprovou o plano e escolheu FIEL; conferência visual manual registrada no roteiro |
| 2 | 20/11/2026 | Codex | Abertura curta da CalcLab | Resumo: animar a logo por cerca de dois segundos, permitir descarte sem perder a tecla e respeitar movimento reduzido | Camada SVG local, comando para rever, testes de navegador e capturas | Autor aprovou o plano; conferência manual nos dois temas e no celular prevista no roteiro |
| 3 | 20/11/2026 | Codex | Entrada direta na Científica | Resumo: retirar o editor de fórmulas da Científica, oferecer exemplos sob demanda e centralizar demonstrações | Interface com teclado direto, menu de exemplos, testes e capturas | Autor aprovou o plano; validação presencial em desktop e celular prevista no roteiro |
| 4 | 30/11/2026 | Claude Code | Testes de cálculo e limpeza visual | "quero que realize diversos testes nesse site. caso encontre falhas, corrija imediatamente. Faça testes com perguntas complexas e propriedades [...] além disso, quero que melhore o design, deixando menos poluído" | Suíte `propriedades-calculo.test.js`, resolvedor de equações em Álgebra, correções de limites laterais, formatação numérica e refinamento visual | Revisão dos resultados automatizados e conferência presencial conforme roteiro humano |
| 5 | 30/11/2026 | Claude Code | Especificação dos testes e entregáveis | Lista de casos (passar para o outro lado, elevar e tirar raiz, inverter frações/expoentes, propriedades de potência e logaritmo, divisão por zero, raiz de negativo, log de 0, limites extremos) sem novas bibliotecas | Tabela de 189 casos iniciais gerada por `propriedades-calculo.test.js --relatorio`, sem novas dependências | Verificação de aderência às regras sem bibliotecas externas e conferência manual |
| 6 | 30/11/2026 | Claude Code | Finalização da AP2 e revisão geral | Correções na Científica (`log(1000)`, `3sen(π/2)`, `2sqrt(9)`, `2pi`, `log2(8)`), registro de prompts, checagem do regulamento e "revise imaginando ser um professor universitário [...] faça revisão geral" | Revisão por módulo (Funções, Limites, Derivadas simplificadas, novas primitivas em Integrais, Geometria, Vetores, Matrizes, Estatística, Trigonometria e Modelagem), 235 casos de propriedades e *golden master* atualizado (309 entradas) | Revisão de diff, execução das 12 suítes Node.js (100%) e conferência sem erros de console no Firefox |

Fonte: Elaborado pelo autor (2026).

---

## AGRADECIMENTOS

Agradece-se ao Centro Universitário Católica do Rio Grande do Norte (UNICATÓLICA RN) pelo espaço formativo proporcionado no curso de Engenharia de Software e à Profa. Flaviana Moreira de Souza Amorim pela orientação acadêmica e pela proposição dos desafios conceituais na disciplina de Cálculo Diferencial e Integral.
