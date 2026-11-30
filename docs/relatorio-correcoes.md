# Relatório de correções da auditoria

Revisão de 27/11/2026. Abrange a matemática dos módulos, o teclado da Científica, a inspeção no navegador e as inconsistências do README. Nenhuma dependência nova. Nenhum teste foi apagado.

## Método

1. O estado inicial foi registrado: `npm test` com 9 suítes aprovadas e o golden master com 269 entradas reproduzidas.
2. Os casos especiais foram sondados no motor pelo Node e no app real pelo Firefox headless via WebDriver.
3. Para cada defeito, o teste foi escrito antes da correção, em [`tests/correcoes-auditoria.test.js`](../tests/correcoes-auditoria.test.js) (Node) e em [`tests/correcoes-firefox.py`](../tests/correcoes-firefox.py) (Firefox real).
4. A versão final dos dois testes foi executada contra o código original (`git archive HEAD`):
   - Node: 23 de 24 reprovados. A única aprovada é a verificação de guarda, que confirma os exemplos da AP2, a porcentagem e o inverso, já corretos antes.
   - Firefox: todos os defeitos reprovados, e o teste aborta ao preencher a grade 3×3, que não existia na tela.
   Os registros estão em [`evidencias/log-correcoes-antes.txt`](evidencias/log-correcoes-antes.txt) e [`evidencias/log-correcoes-firefox-antes.txt`](evidencias/log-correcoes-firefox-antes.txt).
5. Depois de cada correção, o teste correspondente passou, e o mesmo padrão de erro foi procurado nos outros módulos. As ocorrências encontradas estão indicadas em "Mesmo erro em outro módulo".

## Estado inicial e final

| Verificação | Antes | Depois |
| :--- | :--- | :--- |
| `npm test` | 9 suítes aprovadas | 11 suítes aprovadas. Novas: `correcoes-auditoria.test.js` (24 verificações) e `documentacao-links.test.js` |
| Golden master | 269 entradas | 309 entradas: 269 originais e 40 casos das correções |
| `tests/correcoes-firefox.py` | 12 falhas e 4 guardas aprovadas, interrompido ao preencher o 3×3 | 19 verificações aprovadas, sem erros de JavaScript |
| `tests/teclado-firefox.py` | 42 cenários aprovados | 42 cenários aprovados, mesmos veredictos |
| `tests/interface-firefox.py` | não executado | T1–T6 e varredura dos 11 modos aprovados, console sem erros |

Registros finais: [`evidencias/log-correcoes-depois.txt`](evidencias/log-correcoes-depois.txt) (`npm test` e golden) e [`evidencias/log-correcoes-firefox-depois.txt`](evidencias/log-correcoes-firefox-depois.txt).

Os testes com Playwright (`test:ui`, `test:ui-integrais`, `test:aceitacao`, `test:abertura`, `test:cientifica`) não foram executados porque o Playwright não está instalado neste ambiente, e instalá-lo seria uma dependência nova. O Firefox real cobriu as mesmas telas.

### Mudanças no golden master

A referência registrava o comportamento anterior, inclusive os defeitos. Ela foi regravada com `--capturar` e o diff foi revisado caso a caso. Das 269 entradas originais, 100 mudaram:

- **80 entradas** da Científica só ganharam o campo numérico `valor`, usado por Ans e pela memória (B9, B10).
- **20 entradas** mudaram de conteúdo, todas por correções deste relatório:

| Entrada | Antes | Depois |
| :--- | :--- | :--- |
| `(2³)²`, `2^(3²)`, `(2/3)²·(3/2)²`, `√((-3)²)`, `ln(e³)` | Erro de sintaxe | 64, 512, 1, 3, 3 (B3) |
| `log(1000)` | Erro de domínio | 3 (B1) |
| `log_2(8)`, `log(8,2)`, `log(8,1/2)`, `log(3,2)·log(2,3)` | Erro | 3, 3, −3, 1 (B1) |
| `\|−5\|`, `−\|−3\|` | Erro de sintaxe | 5, −3 (B2) |
| lim x→∞ (3x²+2x)/(x²+1) | 3,0002 | 3 (B19) |
| lim x→2 (x+1)² | laterais 8,999 e 9,001 | 9 e 9 (B20) |
| 5 limites em ponto finito | marcador em y = 0,9999999983… | marcador no valor exato (B20) |
| ∫ x^(1/2) | sem primitiva | x^1,5/1,5 (B21) |

As demais 169 entradas, incluindo os exemplos da AP2, ficaram idênticas.

## Defeitos corrigidos

### Calculadora Científica (`src/js/motor-matematico.js`, `avaliarCientifica`)

O tradutor de expressões foi reescrito em `traduzirCientifica` e `executarCientifica`. A tradução segue três etapas:

1. normalizar a grafia;
2. inserir a multiplicação implícita com os nomes do usuário;
3. trocar os nomes por funções internas sem dígitos no nome.

As funções internas registram a causa de um resultado indefinido: 0⁰, polo da tangente, logaritmo, raiz ou fatorial.

**B1. `log(x)` sempre dava "Erro de domínio".**
- **Causa:** `log(` virava `_log10(`, e a regra de multiplicação implícita `(\d)(\()` lia o `0(` do nome como "número seguido de parêntese". O resultado era `_log1*0(100)`, ou seja, NaN. A tecla **log** do teclado nunca funcionou.
- **Correção:** as funções internas não têm dígitos (`_log`), e a multiplicação implícita é inserida antes da tradução dos nomes. Como no motor Python, a vírgula dentro de `log( )` separa a base: `log(8,2)` = 3. Também foram adicionados `log_b(x)`, `log₂` e `log₃`, já aceitos pelo validador e pelo compilador de funções.
- **Teste:** B1. `log(100)` = 2, `log(8,2)` = 3, e `log(8,1)` dá erro com uma mensagem sobre a base.

**B2. `|x|` dava erro de sintaxe.**
- **Causa:** `|−3|` virava `Math.abs(−3)`, e a regra seguinte, `\babs\(` → `Math.abs(`, também casava dentro de `Math.abs`, gerando `Math.Math.abs`.
- **Correção:** as barras viram `abs(` e só depois `_abs(`.
- **Teste:** B2.

**B3. Expoentes sobrescritos (`3²`, `ln(e³)`) davam erro de sintaxe.**
- **Causa:** o validador aceitava `⁰¹²³⁴`, mas o avaliador da Científica não os convertia, ao contrário do compilador de funções. `√(` com parênteses internos também falhava.
- **Correção:** os sobrescritos viram `^n`, e `√(` vira `sqrt(` mantendo os parênteses do usuário.
- **Teste:** B3.

**B4. 0⁰ só era indeterminado quando escrito literalmente `0^0`.**
- **Causa:** a detecção era uma regex sobre o texto. `(0)^0`, `0^(0)`, `0⁰` e `0^(1−1)` davam 1. A regex também acusava `2.0^0`, que vale 1.
- **Correção:** a potência é avaliada por `_pow`, que acusa base 0 com expoente 0 em qualquer grafia. A mensagem é a mesma de antes.
- **Teste:** B4.

**B5. A tangente só recebia a mensagem da assíntota em π/2, 90°, 270° e −90°.**
- **Causa:** a detecção era uma regex sobre o texto. `tg(3π/2)`, `tg(π/2+π)` e `tg(450°)` exibiam "Verifique se há raiz quadrada de número negativo".
- **Correção:** `_tg` registra o polo (cos θ ≈ 0) durante a avaliação.
- **Teste:** B5.

**B6. A multiplicação implícita era incompleta.**
- **Causa:** a regra cobria apenas "dígito seguido de função ou parêntese". `2e`, `(1)(2)`, `(2)3` e `π(2)` davam erro. No compilador de funções, `πx` retornava `undefined`, porque `Math.PIx` é uma propriedade inexistente, e `xπ` retornava NaN.
- **Correção:** as regras passaram a cobrir `)`, π e `e`, preservando a notação científica (`1e3`, `2,5e2`). No compilador, π vira `(Math.PI)`, e as regras existentes de `2(`, `)x` e `x(` passam a valer.
- **Mesmo erro em outro módulo:** o compilador de funções, usado por Funções, Limites, Derivadas e Integrais.
- **Teste:** B6.

**B7. `arcsen`, `arccos` e `arctg` eram aceitos pelo validador, mas davam erro de sintaxe.**
- **Correção:** foram adicionadas as inversas com resultado na unidade escolhida (`arcsen(1)` = 90 em GRAU) e erro de domínio fora de [−1, 1].
- **Teste:** B7.

**B8. Fatorial de decimal dava resultado errado.**
- **Causa:** a regex `(\d+)!` lia só o "5" de `3,5!`, e o resultado era `3.120` = 78/25. `(3)!` dava erro.
- **Correção:** o operando do `!` é o número inteiro, com casas decimais, ou o grupo entre parênteses. Um operando não inteiro dá erro de domínio com mensagem própria.
- **Teste:** B8.

Também foi corrigido, sem número próprio: `1 1/2` voltaria a ser `11/2` se os espaços fossem removidos, então números separados só por espaço continuam sendo erro de sintaxe, como antes. As mensagens de domínio passaram a nomear a causa real: logaritmo ≤ 0 ou base inválida, raiz de negativo, fatorial ou inversa fora de [−1, 1].

### Teclado da Científica (`src/js/app.js`)

**B9. A memória acumulava erro de ponto flutuante e guardava o valor arredondado.**
- **Causa:** M+ convertia o texto exibido, então π era guardado como 3,1416, e as somas não eram limpas: M+ 0,1 e depois M+ 0,2 faziam MR inserir `0,30000000000000004`.
- **Correção:** M+ e M− usam o novo campo numérico `valor` do resultado, e a soma é limpa a 12 algarismos significativos. MR insere `fmtCompleto(memória)`, e um valor negativo vem entre parênteses.
- **Teste:** B9 em Node e no Firefox.

**B10. Ans perdia precisão.**
- **Causa:** Ans inseria o texto do visor, então π virava `3,1416`.
- **Correção:** `textoExatoParaAns` insere a fração quando ela representa o valor (`1/3`) e, caso contrário, o decimal com 12 algarismos (`3,14159265359`).
- **Teste:** B10.

**B11. `±` quebrava expressões com parênteses separados.**
- **Causa:** a regex `^−\((.+)\)$` tratava `−(2)+(3)` como `−( … )` e removia o primeiro e o último parênteses, deixando `2)+(3`.
- **Correção:** `alternarSinal` só remove o sinal externo quando o primeiro parêntese fecha no último caractere. Assim, `−(2)+(3)` vira `−(−(2)+(3))`, e repetir a tecla desfaz a mudança.
- **Teste:** B11 em Node e no Firefox.

Os casos `200+10%` = 220, `200−10%` = 180, `200*15%` = 30, `50%` = 0,5, `1/x` (inclusive o inverso de zero) e o histórico estavam corretos e ficaram protegidos pelo teste de guarda.

### Geometria

**B12. O cubo ficava em "Aguardando entrada" para sempre.**
- **Causa:** `entradaIncompleta` conferia `params.l` (lado do quadrado), mas o campo do cubo é a aresta `a`. Se o quadrado tivesse sido preenchido antes, o cubo passava como completo mesmo sem aresta.
- **Correção:** `cubo: ['a']`.
- **Teste:** B12 em Node e no Firefox.

**B13. Medidas nulas ou negativas eram trocadas em silêncio.**
- **Causa:** o campo fazia `Math.max(0.1, parseFloat(v) || 1)`, então r = 0 virava 1 e r = −2 virava 0,1. O motor ainda fazia `Number(p.r) || 5`, e qualquer medida positiva menor que 0,1 também era alterada.
- **Correção:** o campo guarda o número digitado (`lerMedidaGeometria`). O motor recusa medidas ausentes, nulas, negativas ou não numéricas com "… deve ser um número maior que zero", e a tela mostra o aviso no lugar do resultado.
- **Teste:** B13 em Node e no Firefox.

### Vetores e Matrizes

O cálculo saiu do `app.js` para `calcularVetores` e `calcularMatriz` no motor, onde é testável.

**B14. Vetores e matrizes exibiam resíduo de ponto flutuante.**
- **Causa:** o código interpolava números crus, então u + v aparecia como `(0.30000000000000004, 0)`.
- **Correção:** `fmtCompleto`, com 12 algarismos, vírgula decimal e `−`.
- **Teste:** B14 e B17.

**B15. O ângulo com vetor nulo aparecia como 90°.**
- **Causa:** com |u|·|v| = 0, o cosseno era fixado em 0.
- **Correção:** o ângulo é exibido como indefinido, porque um vetor nulo não tem direção.
- **Teste:** B15.

**B16. O botão "Aumentar para 3×3" travava o módulo.**
- **Causa:** o botão mudava `dimMatriz` e acrescentava células vazias, mas a grade e os cálculos eram fixos em 2×2. A validação passava a exigir células que não estavam na tela.
- **Correção:** grades n×n e operações 3×3: determinante por Laplace, produto, soma, transposta e inversa pela adjunta.
- **Teste:** B16 em Node, com det = 1 e a inversa inteira conferida, e no Firefox, com as 9 células e o det.

**B17. A inversa era incoerente com o determinante.**
- **Causa:** a tela usava `|det| > 1e−9` para calcular e `det !== 0` para anunciar. Com det = 10⁻¹³, mostrava "invertível" com uma matriz de zeros.
- **Correção:** um único critério, |det| ≤ 10⁻¹²·escala.
- **Teste:** B17.

**B18. A aba Matrizes mostrava o resultado dos vetores.**
- **Causa:** o cartão do painel direito usava a expressão dos vetores (`u=(0,0), v=(1,1)`) e um `.result-primary` que a aba de matrizes não tinha. Esse era o estado vazando entre abas.
- **Correção:** `obterExpressaoTextoAtual` e `obterResumoVetoresMatrizes` descrevem a aba ativa.
- **Teste:** B18 em Node e no Firefox.

Um defeito apareceu só no navegador durante a correção: com os campos de vetor ainda vazios, `'' + ''` concatenava texto e a renderização falhava. Agora campo vazio é ausência de dado, e há um teste para isso no B14.

### Limites (`calcularLimiteGeral`)

**B19. Limites no infinito exibiam f(10⁴) como se fosse o limite.**
- **Causa:** o valor era a amostra em x = 10⁴. lim 1/x aparecia como 0,0001, (3x²+2x)/(x²+1) como 3,0002, (1+1/x)^x como 2,7181, e lim 1000/x ficava "não confirmado".
- **Correção:** a amostragem vai até 10⁶ e usa a extrapolação de Richardson em t = 1/x, R = (10·f(10x) − f(x))/9, que cancela o termo c/x. Há também a regra de decaimento a zero para c/√x e a estabilização simples como último recurso. Sem convergência, o resultado mostra "Não confirmado", e não uma amostra.
- **Teste:** B19.

**B20. Limites laterais exibiam f(a ± 10⁻⁴).**
- **Causa:** o mesmo erro do B19, em ponto finito: lim x→3 x² mostrava 8,999 e 9,001.
- **Correção:** Richardson entre δ = 10⁻³, 10⁻⁴ e 10⁻⁵. Quando as duas estimativas não concordam (oscilação ou cancelamento numérico), o código mantém f(a ± 10⁻⁴). A detecção de assíntota não mudou.
- **Mesmo erro em outro módulo:** o mesmo erro, no ramo do limite no infinito (B19).
- **Teste:** B20, incluindo `lim (x²−4)/(x−2) = 4` da AP2, 1/x, |x|/x, sen(x)/x, (1−cos x)/x² e sen(1/x).

### Integrais (`integrarElementar`)

**B21. √x e expoentes fracionários não tinham primitiva.**
- **Causa:** ∫₀⁴ √x dx caía no Simpson, que perde precisão perto de x = 0, e saía 5,33325 marcado como verificado (o valor exato é 16/3 ≈ 5,33333).
- **Correção:** `sqrt(x)`, `√x` e `x^(p/q)` seguem a regra da potência. A fração só vale entre parênteses: `x^2/3` continua sendo (x²)/3. Esse caso apareceu durante a correção e tem teste próprio.
- **Teste:** B21, incluindo `∫₀³ x² dx = 9` da AP2.

### Estatística (`calcularEstatistica`)

**B22. A vírgula decimal virava separador de dados.**
- **Causa:** `1,5; 2,5; 3` virava cinco dados (1, 5, 2, 5, 3), e uma vírgula final (`4, 6, 8,`) acrescentava um 0, porque `Number('')` vale 0.
- **Correção:** com `;` no texto, a vírgula é decimal. Sem `;`, a vírgula separa os dados, como diz o rótulo, que foi atualizado. Itens vazios são ignorados.
- **Teste:** B22.

**B23. A variância amostral de um único dado era 0.**
- **Causa:** o divisor n − 1 era trocado por n quando n = 1.
- **Correção:** a variância amostral fica indefinida (NaN, exibida como "Indefinido").
- **Teste:** B23.

## Itens revisados sem defeito

- **Divisão por zero:** `1/0` e `0^(−1)` dão "Divisão por zero / Assíntota", e `0/0` dá erro de domínio.
- **`0.1+0.2`:** dá 3/10 (0,3). A limpeza a 12 algarismos já existia em `fmt` e `paraFracao`.
- **Função exponencial:** base ≤ 0 ou igual a 1 é recusada com "A base deve ser positiva e diferente de 1". A logarítmica segue a mesma regra.
- **Trigonométrica:** com B = 0, a função vira a constante A·sen(C) + D, sem período. Na Trigonometria, tg com B = 0 e cos C = 0 é inválida, e os polos acompanham B negativo. A suíte existente cobre 243 combinações.
- **Graus e radianos:** a Científica converte o argumento (`sen(30)` = 1/2 em GRAU) e agora também o resultado das inversas. A Trigonometria guarda graus e converte na exibição.
- **Derivadas:** as derivadas simbólicas de 27 expressões conferiram com fórmulas de referência em três pontos.
- **Integrais:** 21 integrais conferiram com valores exatos, exceto √x (B21).
- **Listeners:** depois de três voltas pelos 11 modos, só cresceram os listeners com `signal` do seletor de Álgebra, que são abortados a cada nova montagem, e um único `resize` protegido no gráfico. Não há listeners duplicados.
- **Console:** sem erros no carregamento nem na navegação entre os 11 modos, antes e depois das correções.
- **Estado entre modos:** a expressão da Científica sobrevive à ida e volta por Funções e Limites. O único vazamento encontrado foi o do B18.

## README

| Item | Situação | Correção |
| :--- | :--- | :--- |
| Título solto `# CALCULADORA-CIENTIFICA` | Um H1 no meio do arquivo, antes do teclado | Virou a seção `## 7. Teclado da Calculadora` |
| `MATHLAB_*` e `CALCLAB_*` misturados | 5 nomes antigos e 3 novos nos testes | Todos os testes aceitam os dois nomes, e `CALCLAB_*` prevalece quando ambos existem. Tabela na seção 3.4 do README |
| Portas 8000 e 5500 | `npm start` usava 8000, e o README do Firefox, `interface-firefox.py` e `interface-integrais.test.js` usavam 5500 | Padrão único na 8000, também no roteiro de validação humana |
| "9 suítes" e "269 entradas" | Batiam com a versão original e ficaram desatualizados com as correções | 11 suítes e 309 entradas, as contagens impressas pelos próprios comandos |
| "11 modos", "11 figuras", "8 tipos", "6 regras" | Conferidos no código | Mantidos |
| Links quebrados | Um verificador de links e âncoras (com as regras de slug do GitHub) percorreu os 14 arquivos `.md` e não encontrou nenhum link quebrado | Nenhuma correção necessária. O verificador virou a suíte `tests/documentacao-links.test.js`, dentro do `npm test`, para que um link ou âncora quebrados voltem a falhar. Ela também cobre a nova âncora `#34-variáveis-de-ambiente-dos-testes` |

Os relatórios antigos em `docs/` (por exemplo, "9 suítes" em `relatorio-teclado.md` e a porta 5500 em `relatorio-trigonometria-interface.md`) registram o estado da época e não foram reescritos.

## Pendências e limites conhecidos

- **Motor Python (`src/python/motor_simbolico.py`):** o SymPy não está instalado aqui e não pode ser acrescentado, então o motor não foi executado. A leitura do código mostra duas divergências em relação ao app web, que ficaram registradas, mas não corrigidas, porque não há como testá-las neste ambiente:
  1. a porcentagem é sempre X/100 (`200+10%` = 200,1);
  2. o SymPy avalia `0**0` como 1 já na leitura, então a indeterminação não é acusada.
- **Formatação:** inteiros negativos saem com hífen ASCII (`-3`) e frações com `−` (`−1/4`). A convenção foi mantida, porque o golden e o teclado dependem dela.
- **Área exata do círculo com raio muito pequeno:** com r = 0,05, aparece "0π ≈ 0,01 cm²", porque r² = 0,0025 é formatado com 2 casas decimais. A medida em si está correta.
- **Raiz ímpar de negativo:** `(−8)^(1/3)` continua sendo erro de domínio, porque 1/3 não é exato em ponto flutuante. Em ℝ, a raiz cúbica real é −2. O comportamento é o mesmo de antes e está registrado no golden.

## Como repetir

```bash
npm test                              # 11 suítes, incluindo correções e links
npm run test:golden                   # 309 entradas
npm start                             # em outro terminal, porta 8000
geckodriver --port 4444 --allow-system-access
npm run test:correcoes-firefox        # correções no Firefox real
npm run test:teclado                  # regressão do teclado
```
