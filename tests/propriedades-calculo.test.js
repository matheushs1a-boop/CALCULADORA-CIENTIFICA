/* ============================================================================
   CALCLAB — CONTAS COMPLEXAS, PROPRIEDADES E CASOS-LIMITE
   Arquivo: tests/propriedades-calculo.test.js
   Execução: node tests/propriedades-calculo.test.js
             node tests/propriedades-calculo.test.js --relatorio   (tabela Markdown)
   Cada valor esperado foi calculado à parte (à mão ou por identidade matemática)
   e comparado com o que o motor do site devolve.
   ============================================================================ */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const contexto = vm.createContext({ Math, console });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src/js/motor-matematico.js'), 'utf8') + ';this.C = MathLabCalc;', contexto);
const C = contexto.C;

const casos = [];
const perto = (a, b, tol = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** Científica: valor numérico (ou 'ERRO') e, opcionalmente, o texto exibido. */
function sci(grupo, conta, esperado, { unidade = 'rad', exibido, rotulo } = {}) {
    const r = C.avaliarCientifica(conta, unidade, 'exato');
    const site = r.erro ? `Erro: ${r.tituloErro}` : r.vazio ? '(vazio)' : r.resultadoExibido;
    let ok;
    if (esperado === 'ERRO') ok = Boolean(r.erro);
    else ok = !r.erro && perto(r.valor, esperado) && (exibido === undefined || r.resultadoExibido === exibido);
    casos.push({ grupo, conta: conta + (unidade === 'grau' ? ' (GRAU)' : ''), esperado: rotulo ?? exibido ?? (esperado === 'ERRO' ? 'mensagem de erro' : C._eqNum(esperado)), site, ok });
}

/** Equações: conjunto solução exato como texto. */
function eq(grupo, conta, conjunto, { descartada } = {}) {
    const r = C.resolverEquacao(conta);
    const site = r.erro ? `Erro: ${r.mensagem}` : r.conjunto;
    let ok = conjunto === 'ERRO' ? Boolean(r.erro) : site === conjunto;
    if (ok && descartada !== undefined) ok = r.descartadas.some(d => d.texto === descartada);
    // Conferência independente: cada solução satisfaz a equação original.
    if (ok && !r.erro) ok = r.solucoes.every(s => perto(r.fnL(s.valor), r.fnR(s.valor), 1e-6));
    casos.push({ grupo, conta, esperado: conjunto === 'ERRO' ? 'mensagem de erro' : conjunto + (descartada ? ` (descarta ${descartada})` : ''), site: site + (r.descartadas?.length ? ` (descarta ${r.descartadas.map(d => d.texto).join(', ')})` : ''), ok });
}

function lim(grupo, funcao, ponto, esperado, campo = 'resBilateral') {
    const r = C.calcularLimiteGeral(funcao, ponto);
    const site = String(r[campo]);
    casos.push({ grupo, conta: `lim x→${ponto}${campo === 'resDireita' ? '⁺' : campo === 'resEsquerda' ? '⁻' : ''} ${funcao}`, esperado, site, ok: site === esperado });
}

function der(grupo, funcao, x, esperado, rotulo) {
    const r = C.analisarDerivadaExpressao(funcao);
    const v = (r.dfSimbolica || r.df1)(x);
    casos.push({ grupo, conta: `f'(${x}) de ${funcao}`, esperado: rotulo, site: C._eqNum(Number(v.toPrecision(8))), ok: perto(v, esperado, 1e-5) });
}

function derTexto(grupo, funcao, esperado) {
    const r = C.analisarDerivadaExpressao(funcao);
    casos.push({ grupo, conta: `d/dx de ${funcao} (texto)`, esperado, site: r.simb1, ok: r.simb1 === esperado });
}

function derNaoExiste(grupo, funcao, x, ordem, motivo) {
    const r = C.analisarDerivadaExpressao(funcao);
    const v = (ordem === 1 ? r.df1 : r.df2)(x);
    casos.push({ grupo, conta: `f${ordem === 1 ? '′' : '″'}(${x}) de ${funcao}`, esperado: `não existe (${motivo})`, site: Number.isFinite(v) ? C._eqNum(v) : 'não existe', ok: !Number.isFinite(v) });
}

function primitiva(grupo, funcao, regra) {
    const r = C.integrarElementar(funcao);
    const F = r && C.compilarFuncao(r.expressao), f = C.compilarFuncao(funcao);
    // A primitiva confere se F′ = f em pontos de teste.
    const ok = !!F && [0.4, 1.3, 2.2].every(x => perto((F(x + 1e-6) - F(x - 1e-6)) / 2e-6, f(x), 1e-5));
    casos.push({ grupo, conta: `∫ ${funcao} dx (${regra})`, esperado: 'F′ = f', site: r ? r.expressao : 'sem primitiva', ok });
}

function texto(grupo, conta, obter, esperado) {
    let site;
    try { site = obter(); } catch (e) { site = 'erro: ' + e.message; }
    casos.push({ grupo, conta, esperado, site, ok: site === esperado });
}

function integ(grupo, funcao, a, b, esperado, rotulo) {
    const r = C.calcularIntegral(funcao, a, b);
    casos.push({ grupo, conta: `∫ de ${a} a ${b} de ${funcao} dx`, esperado: rotulo, site: String(r.resultado), ok: perto(Number(r.resultado), esperado, 1e-6) });
}

/* -------------------- 1. Precedência e parênteses -------------------- */
const G1 = 'Precedência e parênteses';
sci(G1, '2+3×4', 14);
sci(G1, '(2+3)×4', 20);
sci(G1, '2^3^2', 512);                         // potência associa à direita: 2^(3^2)
sci(G1, '(2^3)^2', 64);
sci(G1, '-2^2', -4);                           // o expoente vem antes do sinal
sci(G1, '(-2)^2', 4);
sci(G1, '10÷4×2', 5);                          // mesma prioridade: da esquerda para a direita
sci(G1, '((2+3)×(4−1))^2 ÷ (5×3)', 15);
sci(G1, '2(3+4)(1+1)', 28);
sci(G1, '−(2)+(3)', 1);
sci(G1, '2−−2', 4);                            // sinais repetidos
sci(G1, '−−2', 2);
sci(G1, '2×(−3)^2', 18);
sci(G1, '1/3+1/6', 0.5, { exibido: '1/2' });
sci(G1, '2/3×3/2', 1);

/* -------------------- 2. Potências e inversos -------------------- */
const G2 = 'Potências, expoente negativo e recíproco';
sci(G2, '2^-1', 0.5, { exibido: '1/2' });
sci(G2, '(3/4)^(-2)', 16 / 9, { exibido: '16/9' });   // inverter e elevar: (4/3)²
sci(G2, '1/(2/3)', 1.5, { exibido: '3/2' });
sci(G2, '2^3×2^4', 128);                       // a^m·a^n = a^(m+n)
sci(G2, '2^10/2^7', 8);                        // a^m/a^n = a^(m−n)
sci(G2, '(2×3)^2', 36);                        // (ab)^n = a^n·b^n
sci(G2, '4^(1/2)', 2);
sci(G2, '27^(2/3)', 9);
sci(G2, '8^(-1/3)', 0.5);
sci(G2, '(-8)^(1/3)', -2);                     // raiz cúbica de negativo é real
sci(G2, '(-8)^(2/3)', 4);
sci(G2, '0.5^-2', 4);
sci(G2, '0^0', 'ERRO');
sci(G2, '0^(-1)', 'ERRO');

/* -------------------- 3. Raízes -------------------- */
const G3 = 'Raízes';
sci(G3, '√16', 4);
sci(G3, '√√16', 2);
sci(G3, '√2×√8', 4);                           // √a·√b = √(ab)
sci(G3, '√(9+16)', 5);
sci(G3, '√(2)^2', 2);
sci(G3, '3√4', 6);
sci(G3, '√(1/4)', 0.5, { exibido: '1/2' });
sci(G3, '√-4', 'ERRO');
sci(G3, '√(−4)', 'ERRO');

/* -------------------- 4. Logaritmos e exponenciais -------------------- */
const G4 = 'Logaritmos e exponenciais';
sci(G4, 'log(1000)', 3);
sci(G4, 'log(8,2)', 3);
sci(G4, 'log₂(32)', 5);
sci(G4, 'log_3(81)', 4);
sci(G4, 'ln(e^3)', 3);                         // ln desfaz a exponencial
sci(G4, 'e^(ln(5))', 5);
sci(G4, '10^(log(7))', 7);
sci(G4, 'log(2×5)', 1);                        // log(ab) = log a + log b
sci(G4, 'ln(2)+ln(3)−ln(6)', 0);
sci(G4, '2ln(3)', 2 * Math.log(3));            // k·ln a = ln(a^k)
sci(G4, 'e^2×e^3', Math.exp(5));
sci(G4, 'log(0)', 'ERRO');
sci(G4, 'ln(−1)', 'ERRO');
sci(G4, 'log(8,1)', 'ERRO');                   // base 1 não existe
sci(G4, 'log2(8)', 3);                         // base escrita colada ao log
sci(G4, 'log10(1000)', 3);
sci(G4, '2log2(8)', 6);
sci(G4, '3sen(π/2)', 3);                       // número antes de função multiplica
sci(G4, '2sqrt(9)', 6);
sci(G4, '2pi', 2 * Math.PI);                   // "pi" colado ao número
sci(G4, 'sen(pi)', 0);

/* -------------------- 5. Trigonometria -------------------- */
const G5 = 'Trigonometria';
sci(G5, 'sen(π/6)', 0.5);
sci(G5, 'sen(1)^2+cos(1)^2', 1);               // identidade fundamental
sci(G5, 'sen(π)', 0, { exibido: '0' });        // sem resíduo 1,2·10⁻¹⁶
sci(G5, 'cos(60)', 0.5, { unidade: 'grau' });
sci(G5, 'tg(180)', 0, { unidade: 'grau', exibido: '0' });
sci(G5, 'arcsen(1)', 90, { unidade: 'grau' });
sci(G5, 'tg(π/2)', 'ERRO');
sci(G5, 'arccos(2)', 'ERRO');

/* -------------------- 6. Fatorial, módulo e porcentagem -------------------- */
const G6 = 'Fatorial, módulo e porcentagem';
sci(G6, '5!/3!', 20);
sci(G6, '(2+1)!', 6);
sci(G6, '3!!', 720);
sci(G6, '2.5!', 'ERRO');
sci(G6, '|3−8|×2', 10);
sci(G6, '200×10%', 20);

/* -------------------- 7. Casos-limite e exibição -------------------- */
const G7 = 'Casos-limite e exibição';
sci(G7, '1/0', 'ERRO');
sci(G7, '0/0', 'ERRO');
sci(G7, '1e308*10', 'ERRO');
sci(G7, '10^400', 'ERRO');
sci(G7, '0.1+0.2', 0.3, { exibido: '3/10' });
sci(G7, '2,5+0,5', 3);
sci(G7, '10^15+1', 1e15 + 1, { exibido: '1000000000000001' });
sci(G7, '2^70', 2 ** 70, { exibido: '1,180592 × 10²¹' });
sci(G7, '123456789×987654321', 123456789 * 987654321, { exibido: '1,219326 × 10¹⁷' });
sci(G7, '10^-7', 1e-7, { exibido: '1 × 10⁻⁷' });
sci(G7, 'e^-10', Math.exp(-10), { exibido: '4,539993 × 10⁻⁵' });
sci(G7, '0.000123', 0.000123, { exibido: '0,000123' });
sci(G7, '1/1024', 1 / 1024, { exibido: '0,000977' });
sci(G7, '-7', -7, { exibido: '−7' });
sci(G7, '2+', 'ERRO');
sci(G7, '(2+3', 'ERRO');
sci(G7, '7 mod 2', 'ERRO');
{
    const r = C.avaliarCientifica('', 'rad', 'exato');
    casos.push({ grupo: G7, conta: '(campo vazio)', esperado: 'visor 0, sem erro', site: r.vazio ? 'visor 0, sem erro' : JSON.stringify(r), ok: r.vazio === true && r.erro === false });
}

/* -------------------- 8. Equações: passar para o outro lado -------------------- */
const E1 = 'Equação: passar para o outro lado';
eq(E1, '2x + 3 = 11', 'S = {4}');
eq(E1, '5 − x = 2', 'S = {3}');
eq(E1, '2x + 3 = x + 7', 'S = {4}');
eq(E1, '3(x − 2) = 12', 'S = {6}');
eq(E1, 'x/4 + 1 = 3', 'S = {8}');
eq(E1, '2(x + 3) = 5x − 9', 'S = {5}');
eq(E1, '5x − 3(2 − x) = 2(x + 1)', 'S = {4/3}');
eq(E1, 'x/3 − x/4 = 1', 'S = {12}');
eq(E1, '(2x − 1)/3 = (x + 2)/2', 'S = {8}');
eq(E1, '2,5x = 10', 'S = {4}');
eq(E1, '0.1x + 0.2 = 0.3', 'S = {1}');
eq(E1, 'x = x', 'S = ℝ (todo x do domínio)');
eq(E1, 'x + 1 = x', 'S = ∅ (sem solução real)');

/* -------------------- 9. Equações: inverter -------------------- */
const E2 = 'Equação: inverter (recíproco)';
eq(E2, '1/x = 4', 'S = {1/4}');
eq(E2, '4/(x − 1) = 2', 'S = {3}');
eq(E2, 'x^(−2) = 4', 'S = {−1/2; 1/2}');
eq(E2, '1/x^2 = 1/9', 'S = {−3; 3}');
eq(E2, '(x + 1)/(x − 2) = 3', 'S = {7/2}');
eq(E2, '1/x + 1/(x + 1) = 1', 'S = {(1 − √5)/2; (1 + √5)/2}');
eq(E2, '1/(x − 1) = 0', 'S = ∅ (sem solução real)');
eq(E2, '(x² − 4)/(x − 2) = 4', 'S = ∅ (sem solução real)', { descartada: '2' });

/* -------------------- 10. Equações: elevar e tirar a raiz -------------------- */
const E3 = 'Equação: elevar e tirar a raiz';
eq(E3, '√(x + 5) = 3', 'S = {4}');
eq(E3, 'x² = 49', 'S = {−7; 7}');
eq(E3, 'x² = 2', 'S = {−√2; √2}');
eq(E3, 'x³ = −8', 'S = {−2}');
eq(E3, '(x − 1)² = 9', 'S = {−2; 4}');
eq(E3, '(x + 1)^3 = 27', 'S = {2}');
eq(E3, 'x^(1/3) = 2', 'S = {8}');
eq(E3, 'x^(3/2) = 8', 'S = {4}');
eq(E3, '√(x + 7) = x + 1', 'S = {2}', { descartada: '−3' });   // solução estranha ao elevar ao quadrado
eq(E3, '√(x²) = 3', 'S = {−3; 3}');
eq(E3, '√x = −2', 'S = ∅ (sem solução real)');
eq(E3, 'x² + 1 = 0', 'S = ∅ (sem solução real)');

/* -------------------- 11. Equações: potências e logaritmos -------------------- */
const E4 = 'Equação: potências e logaritmos';
eq(E4, '2^x = 32', 'S = {5}');
eq(E4, '3·2^x = 24', 'S = {3}');
eq(E4, '3^(2x) = 81', 'S = {2}');
eq(E4, '2^(−x) = 8', 'S = {−3}');
eq(E4, '10^(x − 1) = 0.01', 'S = {−1}');
eq(E4, '2^x = 4^(x − 1)', 'S = {2}');
eq(E4, 'e^(2x) = 7', 'S = {ln(7)/2}');
eq(E4, 'e^x = −1', 'S = ∅ (sem solução real)');
eq(E4, 'ln(x) = 2', 'S = {e²}');
eq(E4, 'ln(x²) = 2', 'S = {−e; e}');
eq(E4, 'log(x) = 3', 'S = {1000}');
eq(E4, 'log₂(x) = 5', 'S = {32}');
eq(E4, 'log(x) + log(x − 3) = 1', 'S = {5}', { descartada: '−2' });
eq(E4, 'ln(x + 1) − ln(x) = ln(2)', 'S = {1}');
eq(E4, '2ln(x) = ln(9)', 'S = {3}');

/* -------------------- 12. Equações: módulo, trigonometria e polinômios -------------------- */
const E5 = 'Equação: módulo, trigonometria e polinômios';
eq(E5, '|2x − 1| = 5', 'S = {−2; 3}');
eq(E5, '|x − 3| = −1', 'S = ∅ (sem solução real)');
eq(E5, '|x − 1| = 2x', 'S = {1/3}', { descartada: '−1' });
eq(E5, '|x| = x', 'S = {x ∈ ℝ | x ≥ 0}');
eq(E5, 'sen(x) = 1/2', 'S = {π/6; 5π/6}');
eq(E5, 'tg(x) = 1', 'S = {π/4}');
eq(E5, 'cos(x) = 2', 'S = ∅ (sem solução real)');
eq(E5, 'x² − 5x + 6 = 0', 'S = {2; 3}');
eq(E5, 'x² + 2x + 1 = 0', 'S = {−1}');
eq(E5, 'x(x − 3) = 0', 'S = {0; 3}');
eq(E5, 'x^3 = 2x', 'S = {−√2; 0; √2}');
eq(E5, 'x³ − 6x² + 11x − 6 = 0', 'S = {1; 2; 3}');
eq(E5, 'x⁴ − 5x² + 4 = 0', 'S = {−2; −1; 1; 2}');
eq(E5, 'x·e^x = 0', 'S = {0}');
eq(E5, 'x^x = 4', 'S = {2}');

/* -------------------- 13. Equações: entradas inválidas -------------------- */
const E6 = 'Equação: entradas inválidas';
eq(E6, '', 'ERRO');
eq(E6, '2x + = 5', 'ERRO');
eq(E6, 'x + y = 3', 'ERRO');
eq(E6, 'x > 2', 'ERRO');
eq(E6, '= 5', 'ERRO');
eq(E6, 'x = 1 = 2', 'ERRO');
eq(E6, '(x + 1 = 3', 'ERRO');

/* -------------------- 14. Limites -------------------- */
const L1 = 'Limites';
lim(L1, '(x^2−4)/(x−2)', '2', '4');
lim(L1, 'sen(x)/x', '0', '1');
lim(L1, '(1−cos(x))/x^2', '0', '0,5');
lim(L1, '(1+1/x)^x', '∞', '2,7183');
lim(L1, '(3x^2+1)/(2x^2−5)', '∞', '1,5');
lim(L1, '√(x^2+x)−x', '∞', '0,5');
lim(L1, 'ln(x)', '∞', '+∞');
lim(L1, '√x', '∞', '+∞');
lim(L1, 'sen(x)', '∞', 'Não existe (oscila)');
lim(L1, 'sen(1/x)', '0', 'Não existe (oscila)');
lim(L1, '1/x', '0', 'NÃO EXISTE');
lim(L1, '1/x^2', '0', '+∞ (Diverge)');
lim(L1, '√x', '0', '0', 'resDireita');
lim(L1, 'x^x', '0', '1', 'resDireita');
lim(L1, 'x·ln(x)', '0', '0', 'resDireita');
lim(L1, 'ln(x)', '0', '−∞', 'resDireita');
lim(L1, 'x·sen(x)', '∞', 'Não existe (oscila)');        // amplitude cresce: não é +∞ nem −∞
lim(L1, 'x^2·sen(x)', '∞', 'Não existe (oscila)');
lim(L1, 'sen(1/x)/x', '0', 'Não existe (oscila)');
lim(L1, 'x·sen(1/x)', '0', '0');                       // confronto: |x·sen(1/x)| ≤ |x|
lim(L1, 'sen(x)/√x', '∞', '0');                        // oscila, mas a amplitude vai a 0
lim(L1, '(3x−1)/(2x+5)', '−∞', '1,5');
lim(L1, 'x^2', 'π', '9,87');                           // ponto escrito como π
lim(L1, 'x^2', '−2', '4');                             // ponto com o sinal − tipográfico
lim(L1, '|x|/x', '0', '−1', 'resEsquerda');
lim(L1, '|x|/x', '0', '1', 'resDireita');

/* -------------------- 15. Derivadas e integrais -------------------- */
const D1 = 'Derivadas';
der(D1, 'x^3', 2, 12, '12');
der(D1, 'sen(x^2)', 1, 2 * Math.cos(1), '2cos(1) ≈ 1,0806');
der(D1, '(x^2+1)^3', 1, 24, '24');
der(D1, 'x^2·e^x', 1, 3 * Math.E, '3e ≈ 8,1548');
der(D1, '(x+1)/(x−1)', 2, -2, '−2');
der(D1, '√(x^2+9)', 4, 0.8, '0,8');
der(D1, 'e^x^2', 2, 4 * Math.exp(4), '4e⁴ ≈ 218,39');          // e^x^2 = e^(x²), não (eˣ)²
der(D1, 'x^x', 2, 4 * (Math.log(2) + 1), '4(ln 2 + 1)');       // derivação logarítmica
der(D1, 'arctg(x)', 1, 0.5, '0,5');
derTexto(D1, 'x^2−4x−5', '2x − 4');
derTexto(D1, '(x^2+1)/(x+2)', '(x² + 4x − 1)/(x + 2)²');
derTexto(D1, 'x(x+1)', '2x + 1');
derTexto(D1, 'e^x^2', '2x·e^(x²)');
derTexto(D1, 'x^x', 'x^x·(ln(x) + 1)');
derTexto(D1, 'tg(x)', '1/cos²(x)');
derNaoExiste(D1, 'x^(1/3)', 0, 1, 'tangente vertical');
derNaoExiste(D1, '|x|', 0, 1, 'bico');
derNaoExiste(D1, 'x·|x|', 0, 2, 'f″ não existe');
const I1 = 'Integrais';
integ(I1, 'x^2', 0, 3, 9, '9');
integ(I1, 'sen(x)', 0, Math.PI, 2, '2');
integ(I1, '1/x', 1, Math.E, 1, '1');
integ(I1, 'x·e^x', 0, 1, 1, '1');
integ(I1, '1/(1+x^2)', 0, 1, Math.PI / 4, 'π/4 ≈ 0,7854');
integ(I1, 'x^2', 3, 0, -9, '−9 (limites invertidos)');
integ(I1, 'ln(x)', 1, Math.E, 1, '1 (por partes)');
integ(I1, '1/x^2', 1, 2, 0.5, '1/2');
integ(I1, '−x', 0, 2, -2, '−2');
integ(I1, 'e^(x/2)', 0, 2, 2 * (Math.E - 1), '2(e − 1)');
integ(I1, '2e^x', 0, 1, 2 * (Math.E - 1), '2(e − 1)');
integ(I1, '|x|', -1, 1, 1, '1');
integ(I1, 'cos(x)^2', 0, Math.PI, Math.PI / 2, 'π/2');
primitiva(I1, 'x·e^x', 'por partes');
primitiva(I1, '1/(1+x^2)', 'arctg');
primitiva(I1, 'ln(x)', 'por partes');

/* -------------------- 16. Demais módulos -------------------- */
const M1 = 'Funções, geometria, vetores, matrizes e estatística';
texto(M1, 'quadrática a = 0 vira afim', () => C.obterDadosTipoFuncao('quadratica', { a: 0, b: 2, c: -4 }).estudoCompleto.sinal, 'Negativa para x < 2; positiva para x > 2');
texto(M1, 'vértice com raízes 0,1 e 0,2', () => C.obterDadosTipoFuncao('fatorada', { a: 1, x1: 0.1, x2: 0.2 }).quadData.verticeTexto, 'V(0,15; −0,0025)');
texto(M1, 'sinal de −x² + 2x + 3', () => C.obterDadosTipoFuncao('quadratica', { a: -1, b: 2, c: 3 }).estudoCompleto.sinal, 'f(x) > 0 em (−1, 3); f(x) < 0 em (−∞, −1) ∪ (3, +∞); f(x) = 0 em x = −1 e x = 3');
texto(M1, 'raízes de 2sen(3x + π/6) + 1', () => C.obterDadosFuncaoParametrizada('trigonometrica', { A: 2, B: 3, C: Math.PI / 6, D: 1 }).estudoCompleto.raizes, 'x = −π/9 + 2kπ/3 ou x = π/3 + 2kπ/3, k ∈ ℤ');
texto(M1, 'lei da modular', () => C.obterDadosFuncaoParametrizada('modular', { a: 1, h: 2, k: -3 }).expressao, 'f(x) = |x − 2| − 3');
texto(M1, 'raízes de √(4 − x²)', () => C.analisarFuncaoCustomizada('√(4-x^2)').estudoCompleto.raizes, '−2; 2');
texto(M1, 'e^(−x²) não tem raízes', () => C.analisarFuncaoCustomizada('e^(-x^2)').estudoCompleto.raizes, 'Nenhuma em [−10, 10]');
texto(M1, 'raiz dupla de (x − 1,05)²', () => C.analisarFuncaoCustomizada('(x-1.05)^2').estudoCompleto.raizes, '1,05');
texto(M1, 'volume do cone r = h = 1', () => C.calcularGeometria('cone', { r: 1, h: 1 }, 'cm').resPrincipal, 'V = π/3 ≈ 1,05 cm³');
texto(M1, 'quadrado de lado 0,003', () => C.calcularGeometria('quadrado', { l: 0.003 }, 'cm').resSecundario, 'P = 0,012 cm');
texto(M1, 'ângulo de vetores paralelos', () => C.calcularVetores({ x: 1, y: 2 }, { x: -2, y: -4 }).textos.angulo, 'θ = 180°');
texto(M1, 'inversa de 10⁻⁷·I existe', () => String(C.calcularMatriz('inversa', [[1e-7, 0], [0, 1e-7]], [[0, 0], [0, 0]], 2).invertivel), 'true');
texto(M1, 'estatística rejeita "abc"', () => String(C.calcularEstatistica('1, abc, 3').valido), 'false');
texto(M1, 'moda de 1 1 2 2 3 3', () => C.calcularEstatistica('1 1 2 2 3 3').moda, 'Amodal');

/* -------------------- Saída -------------------- */
const falhas = casos.filter(c => !c.ok);
if (process.argv.includes('--relatorio')) {
    const celula = t => String(t).replace(/\|/g, '\\|');
    let grupo = '';
    for (const c of casos) {
        if (c.grupo !== grupo) { grupo = c.grupo; console.log(`\n**${grupo}**\n\n| Conta | Esperado | Site | Resultado |\n|---|---|---|---|`); }
        console.log(`| \`${celula(c.conta)}\` | ${celula(c.esperado)} | ${celula(c.site)} | ${c.ok ? 'Passou' : 'Falhou'} |`);
    }
    console.log(`\n${casos.length - falhas.length} de ${casos.length} aprovados.`);
} else {
    for (const c of falhas) console.log(`[FALHOU] ${c.grupo} — ${c.conta}: esperado ${c.esperado}, site ${c.site}`);
    console.log(falhas.length ? `\nFALHA: ${falhas.length} de ${casos.length} casos reprovados.` : `SUCESSO: ${casos.length} contas, propriedades e casos-limite conferidos.`);
}
process.exit(falhas.length ? 1 : 0);
