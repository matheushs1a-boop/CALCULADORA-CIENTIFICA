# Histórico de mudanças

## Revisão geral da AP2 (30/11/2026)

- **Científica:**
  - `2pi`, `3pi` e `log2(8)`/`log_2(8)` passaram a ser reconhecidos;
  - porcentagem encadeada (`100 + 20% + 10%` = 132) aplicada da esquerda para a direita;
  - `±` sem seleção troca o sinal do número sob o cursor;
  - Ans e memória guardam o valor completo;
  - o selo de verificação do exemplo pronto voltou a aparecer.
- **Funções:**
  - raízes de expressões livres por busca em grade, bisseção e mínimos de |f|, sem confundir polos com raízes (`√(4 − x²)`, `(x − 1,05)²`, `e^(−x²)`);
  - quadrática com a = 0 vira afim ou constante, com aviso;
  - estudo de sinal completo para a < 0, Δ = 0 e Δ < 0;
  - leis legíveis (`|x − 2| − 3`, `log₂(x)`, `2sen(3x + π/6) + 1`);
  - famílias de raízes trigonométricas com π.
- **Limites:**
  - oscilação detectada (`sen(1/x)` → "Não existe (oscila)") e `x·sen(1/x)` → 0;
  - descontinuidade de salto com os dois valores laterais;
  - ponto aceita π e expressões;
  - verificação por segundo método (f avaliada a 10⁻⁶ do ponto), também para "não existe".
- **Derivadas:**
  - derivada simbólica simplificada no estilo de livro (`2x·sen(x) + x²·cos(x)`, `(x² + 4x − 1)/(x + 2)²`), conferida numericamente;
  - tangente vertical e bico reconhecidos como não deriváveis;
  - reta tangente na forma ponto-inclinação.
- **Integrais:** primitivas de `ln x`, `1/x²`, `k/x`, `−f`, `f/k`, `e^(x/2)`, `x·eˣ`, `1/(1 + x²)`, `|x|`, `sen² x` e `cos² x`; o integrando é exibido simplificado.
- **Geometria:**
  - valores exatos com π (`V = π/3 ≈ 1,05 cm³`);
  - medidas pequenas com três algarismos significativos;
  - trapézio exige B ≥ b;
  - perímetro do triângulo indicado como isósceles.
- **Vetores e Matrizes:**
  - paralelos dão 0° ou 180° exatos;
  - coordenadas decimais separadas por `;`;
  - singularidade relativa à escala da matriz;
  - fatores negativos entre parênteses.
- **Estatística:**
  - itens inválidos geram erro explicado em vez de serem descartados;
  - `1,5 2,5` ambíguo é recusado;
  - "Amodal" quando todas as frequências são iguais;
  - rol e tabela sem arredondar;
  - interpretação que distingue população e amostra.
- **Trigonometria e Modelagem:**
  - concordância ("tangente positiva");
  - domínio da tangente com π;
  - MUV descrito como movimento retilíneo;
  - tempo de duplicação e meia-vida (ln 2 / k).
- **Interface:**
  - resultados negativos ("não existe") em laranja, não em verde;
  - módulos sem segundo método mostram "Cálculo direto pela fórmula";
  - aba ativa legível no tema claro;
  - gráfico de Integrais sem selos sobre os rótulos e com margem para a barra de zoom;
  - coordenadas do cursor só aparecem sobre o gráfico.
- **Formatação:**
  - sinal "−" em todo o motor;
  - `;` separa pares só quando há vírgula decimal;
  - números pequenos não viram 0.
- **Testes:**
  - `propriedades-calculo.test.js` com 235 casos;
  - referência de regressão regravada após revisão do diff (309 entradas).

## Auditoria de correções (27/11/2026)

Detalhes, causas e testes em [docs/relatorio-correcoes.md](docs/relatorio-correcoes.md).

- **Científica:**
  - `log(x)` voltou a funcionar, e a tecla **log** dava sempre erro de domínio;
  - `log(x, b)`, `log_b(x)` e `log₂(x)` usam a base;
  - `|x|`, os expoentes sobrescritos (`3²`, `ln(e³)`) e `arcsen`/`arccos`/`arctg` passaram a ser avaliados;
  - 0⁰ é indeterminação em qualquer grafia, e a mensagem da tangente vale em todo polo π/2 + kπ;
  - multiplicação implícita com `e`, π e parênteses;
  - fatorial só de inteiros.
- **Teclado:**
  - M+ e M− usam o valor completo e não acumulam resíduo (0,1 + 0,2 → MR = 0,3);
  - Ans mantém a precisão;
  - `±` não quebra `−(2)+(3)`.
- **Geometria:** o cubo é validado pela aresta, e medidas nulas ou negativas exibem erro em vez de um valor padrão.
- **Vetores e Matrizes:**
  - resultados sem resíduo de ponto flutuante, e o ângulo com vetor nulo é indefinido;
  - a grade 3×3 funciona;
  - a inversa é coerente com o determinante, e o resumo descreve a aba ativa.
- **Limites:** o valor no infinito e os limites laterais usam extrapolação de Richardson. lim 1/x = 0, e não 0,0001.
- **Integrais:** √x e x^(p/q) têm primitiva exata.
- **Estatística:** vírgula decimal com dados separados por `;`, separador final não vira 0, e variância amostral de um dado é indefinida.
- **Testes:**
  - novas suítes `correcoes-auditoria.test.js` (24 verificações) e `documentacao-links.test.js`, e aceitação `correcoes-firefox.py`;
  - golden master com 309 entradas;
  - variáveis `CALCLAB_*` com os nomes antigos `MATHLAB_*` aceitos, e porta padrão 8000.
- **README:** seção do teclado sem o título solto, contagens atualizadas, uma única porta e tabela de variáveis de ambiente.

## Entrada da Científica (20/11/2026)

- Campo de digitação e teclado direto na Científica. O menu fechado de exemplos preenche sem confirmar o cálculo.
- Demonstrações centralizadas em Estados de exemplo, com retorno à entrada anterior. A preferência de editor dos demais módulos foi preservada.

## Abertura CalcLab (20/11/2026)

- Logo animada de cerca de dois segundos na primeira abertura da sessão. Clique, toque ou pressione uma tecla para pular.
- Ajuda com opção para rever a abertura, suporte a movimento reduzido e parâmetro `?sem-abertura`.

## Identidade CalcLab (20/11/2026)

- Marca FIEL com versões vetoriais para os dois temas, ícones locais e imagem social.
- Abertura na Científica com visor zerado. Entradas e histórico duram a sessão. Favoritos e preferências persistem.
- Exemplos sob demanda, link direto para cada módulo, atalhos de início e limpeza, C/AC e cópia de resultado.
