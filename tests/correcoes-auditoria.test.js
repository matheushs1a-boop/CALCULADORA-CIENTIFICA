/* ============================================================================
   CALCLAB — REGRESSÃO DAS CORREÇÕES DA AUDITORIA (B1–B23)
   Arquivo: tests/correcoes-auditoria.test.js
   Execução: node tests/correcoes-auditoria.test.js
   Cada bloco foi escrito antes da correção e falhava com o código anterior.
   O número do bug corresponde a docs/relatorio-correcoes.md.
   ============================================================================ */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Campo de texto mínimo com a mesma API de seleção do <input>.
function criarCampo(id) {
    return {
        id, value: '', selectionStart: 0, selectionEnd: 0,
        focus() {}, closest() { return null; },
        setSelectionRange(inicio, fim) { this.selectionStart = inicio; this.selectionEnd = fim; },
        setRangeText(texto, inicio, fim) {
            this.value = this.value.slice(0, inicio) + texto + this.value.slice(fim);
            this.selectionStart = this.selectionEnd = inicio + texto.length;
        },
        dispatchEvent(evento) { if (evento.type === 'input') app.state.cientifica.expressao = this.value; return true; }
    };
}
const campos = { 'sci-expr-input': criarCampo('sci-expr-input') };
const contexto = vm.createContext({
    console, Math, setTimeout, clearTimeout,
    Event: class { constructor(type) { this.type = type; } },
    KeyboardEvent: class { constructor(type, o = {}) { this.type = type; Object.assign(this, o); } },
    document: {
        addEventListener() {}, execCommand() { return false; },
        getElementById: id => campos[id] ?? null,
        querySelector: () => null, querySelectorAll: () => []
    },
    localStorage: { setItem() {}, getItem() { return null; } }
});
for (const arquivo of ['src/js/motor-matematico.js', 'src/js/app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', arquivo), 'utf8'), contexto);
}
const C = vm.runInContext('MathLabCalc', contexto);
const app = vm.runInContext('MathLabApp', contexto);
// Somente a pintura é substituída; estado, teclas e cálculo são os da aplicação.
app.atualizarVisorCientifico = () => {};
app.atualizarMemoriaCientifica = () => {};
app.salvarHistorico = () => {};
app.atualizarTeclaLimpar = () => {};

let total = 0;
const falhas = [];
function testar(nome, teste) {
    total++;
    try { teste(); console.log(`[OK] ${total}. ${nome}`); }
    catch (erro) { falhas.push(nome); console.log(`[FALHOU] ${total}. ${nome}\n         ${String(erro.message).split('\n')[0]}`); }
}
const sci = (expr, unidade = 'rad') => C.avaliarCientifica(expr, unidade);
const exato = (expr, unidade) => {
    const r = sci(expr, unidade);
    assert.strictEqual(r.erro, false, `${expr}: ${r.tituloErro} — ${r.mensagemErro}`);
    return r.resultadoExato;
};
const titulo = (expr, unidade) => sci(expr, unidade).tituloErro;
// Arrays criados no contexto vm têm outro protótipo; compara-se o conteúdo.
const igual = (atual, esperado, msg) => assert.deepStrictEqual(JSON.parse(JSON.stringify(atual)), esperado, msg);
const perto = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} ≠ ${b}`);

// Teclado: digita no campo falso e aciona uma tecla do controlador real.
const campo = campos['sci-expr-input'];
function digitar(texto, cursor = texto.length) {
    campo.value = texto;
    campo.setSelectionRange(cursor, cursor);
    app.state.cientifica.expressao = texto;
    app.state.cientifica.aguardaConfirmacao = false;
    app._resultadoNoVisor = null;
}
const tecla = dados => app.executarTeclaCalculadora(campo, dados);

/* ---------------------------- Calculadora Científica ---------------------------- */
testar('B1. log(x) decimal: a multiplicação implícita não corrompe a função', () => {
    assert.strictEqual(exato('log(100)'), '2');
    assert.strictEqual(exato('log(1000)'), '3');
    assert.strictEqual(exato('log(0.01)'), '−2');
    // Como no motor Python, log(x, b) usa a vírgula como separador da base.
    assert.strictEqual(exato('log(8,2)'), '3');
    assert.strictEqual(exato('log(8,1/2)'), '−3');
    assert.strictEqual(exato('log(3,2)·log(2,3)'), '1');
    assert.strictEqual(exato('log_2(8)'), '3');
    // Dentro de log(), só a primeira vírgula de nível superior separa: log(2,5+7,5) = log na base 12,5 de 2.
    perto(Number(sci('log(2,5+7,5)').resultadoDecimal.replace(',', '.')), Math.log(2) / Math.log(12.5), 1e-4);
    assert.strictEqual(titulo('log(8,1)'), 'Erro de domínio');
    assert.match(sci('log(8,1)').mensagemErro, /base/);
    assert.strictEqual(exato('2log(100)'), '4');
    perto(Number(sci('log(2)').resultadoDecimal.replace(',', '.')), 0.301, 1e-4);
    assert.strictEqual(titulo('log(-5)'), 'Erro de domínio');
    assert.strictEqual(titulo('log(0)'), 'Erro de domínio');
});

testar('B2. Barras de módulo |x| na Científica', () => {
    assert.strictEqual(exato('|−3|'), '3');
    assert.strictEqual(exato('|−5|'), '5');
    assert.strictEqual(exato('−|−3|'), '−3');
    assert.strictEqual(exato('|2−5|+1'), '4');
    assert.strictEqual(exato('abs(-3)'), '3');
});

testar('B3. Expoentes sobrescritos aceitos pelo validador são avaliados', () => {
    assert.strictEqual(exato('3²'), '9');
    assert.strictEqual(exato('(2³)²'), '64');
    assert.strictEqual(exato('2^(3²)'), '512');
    assert.strictEqual(exato('√((-3)²)'), '3');
    assert.strictEqual(exato('(2/3)² · (3/2)²'), '1');
    assert.strictEqual(exato('ln(e³)'), '3');
});

testar('B4. 0⁰ é indeterminação em qualquer grafia, não 1', () => {
    for (const e of ['0^0', '(0)^0', '0^(0)', '0⁰', '(1−1)^0', '0^(1-1)', '2·0^0']) {
        assert.strictEqual(titulo(e), 'Indeterminação Matemática (0⁰)', e);
    }
    assert.strictEqual(exato('2^0'), '1');
    assert.strictEqual(exato('0^2'), '0');
    assert.strictEqual(exato('10^0'), '1');
    assert.strictEqual(titulo('0^(-1)'), 'Divisão por zero / Assíntota');
});

testar('B5. Tangente em qualquer polo π/2 + kπ recebe a mensagem da assíntota', () => {
    for (const [e, u] of [['tg(π/2)'], ['tg(3π/2)'], ['tg(π/2+π)'], ['tg(-π/2)'], ['tg(90)', 'grau'], ['tg(270)', 'grau'], ['tg(-90)', 'grau'], ['tg(450)', 'grau']]) {
        assert.strictEqual(titulo(e, u), 'Erro de domínio (Assíntota da Tangente)', e);
    }
    assert.strictEqual(exato('tg(π/4)'), '1');
    assert.strictEqual(exato('tg(45)', 'grau'), '1');
    assert.strictEqual(exato('tg(180)', 'grau'), '0');
});

testar('B6. Multiplicação implícita com e, π e parênteses', () => {
    assert.strictEqual(sci('2e').resultadoDecimal, '5,4366');
    assert.strictEqual(exato('1e3'), '1000');
    assert.strictEqual(exato('2,5e2'), '250');
    assert.strictEqual(exato('(1)(2)'), '2');
    assert.strictEqual(exato('(2)3'), '6');
    assert.strictEqual(exato('2(3)'), '6');
    assert.strictEqual(sci('π(2)').resultadoDecimal, '6,2832');
    assert.strictEqual(sci('2π').resultadoDecimal, '6,2832');
    assert.strictEqual(sci('2·e').resultadoDecimal, '5,4366');
    // Mesmo defeito no compilador de f(x): πx e xπ.
    const f = e => C.compilarFuncao(e);
    perto(f('πx')(1), Math.PI);
    perto(f('xπ')(2), 2 * Math.PI);
    perto(f('2πx')(1), 2 * Math.PI);
    perto(f('sen(πx)')(0.5), 1);
    perto(f('pi*x')(1), Math.PI);
});

testar('B7. Funções inversas arcsen, arccos e arctg na Científica (RAD e GRAU)', () => {
    assert.strictEqual(sci('arcsen(1)').resultadoDecimal, '1,5708');
    assert.strictEqual(exato('arcsen(1)', 'grau'), '90');
    assert.strictEqual(exato('arccos(0,5)', 'grau'), '60');
    assert.strictEqual(exato('arctg(1)', 'grau'), '45');
    assert.strictEqual(titulo('arcsen(2)'), 'Erro de domínio');
    assert.strictEqual(exato('sen(arcsen(0,5))'), '1/2');
});

testar('B8. Fatorial só de inteiros não negativos, inclusive entre parênteses', () => {
    assert.strictEqual(titulo('3.5!'), 'Erro de domínio');
    assert.strictEqual(titulo('3,5!'), 'Erro de domínio');
    assert.strictEqual(exato('(3)!'), '6');
    assert.strictEqual(exato('(2+1)!'), '6');
    assert.strictEqual(exato('0!'), '1');
    assert.strictEqual(exato('5!'), '120');
    assert.strictEqual(exato('2^3!'), '64');
});

/* ------------------------------ Teclado da Científica ------------------------------ */
testar('B9. Memória sem erro de ponto flutuante e sem arredondar o valor guardado', () => {
    tecla({ keyMem: 'mc' });
    digitar('0.1'); tecla({ keyMem: 'm+' });
    digitar('0.2'); tecla({ keyMem: 'm+' });
    digitar(''); tecla({ keyMem: 'mr' });
    assert.strictEqual(campo.value, '0,3');
    tecla({ keyMem: 'mc' });
    digitar('π'); tecla({ keyMem: 'm+' });
    perto(app.state.cientifica.memoria, Math.PI, 1e-11, 'M+ π');
    digitar('5'); tecla({ keyMem: 'm-' });
    perto(app.state.cientifica.memoria, Math.PI - 5, 1e-11, 'M− 5');
    digitar(''); tecla({ keyMem: 'mr' });
    assert.match(campo.value, /^\(−\d/, 'MR negativo vem entre parênteses');
    perto(C.compilarFuncao(campo.value)(0), Math.PI - 5, 1e-10, 'MR');
    tecla({ keyMem: 'mc' });
    assert.strictEqual(app.state.cientifica.memoria, 0);
});

testar('B10. Ans reaproveita o último resultado com precisão total', () => {
    // O visor arredonda; o texto inserido por Ans precisa manter o valor.
    const valorInserido = () => C.compilarFuncao(campo.value)(0);
    digitar('π'); app.confirmarCientifica();
    digitar(''); tecla({ keyAct: 'ans' });
    perto(valorInserido(), Math.PI, 1e-10, `Ans após π (${campo.value})`);
    digitar('√2'); app.confirmarCientifica();
    digitar(''); tecla({ keyAct: 'ans' });
    perto(valorInserido(), Math.SQRT2, 1e-10, `Ans após √2 (${campo.value})`);
    digitar('1/3'); app.confirmarCientifica();
    digitar(''); tecla({ keyAct: 'ans' });
    assert.strictEqual(campo.value, '(1/3)');
    digitar('2+3×4'); app.confirmarCientifica();
    assert.strictEqual(app.state.historico[0].resultado, '14');
});

testar('B11. ± preserva expressões com parênteses separados', () => {
    const sinal = texto => { digitar(texto); tecla({ keyAct: 'sign' }); return campo.value; };
    assert.strictEqual(sinal('−(2)+(3)'), '−(−(2)+(3))');
    assert.strictEqual(sinal('−(−(2)+(3))'), '−(2)+(3)');
    assert.strictEqual(sinal('−(2+3)'), '2+3');
    assert.strictEqual(sinal('2+3'), '−(2+3)');
    assert.strictEqual(sinal('4'), '−4');
    assert.strictEqual(sinal('−4'), '4');
    assert.strictEqual(sinal('(1)−(2)'), '−((1)−(2))');
});

testar('Teclado: porcentagem, inverso e exemplos da AP2 continuam corretos', () => {
    const valor = texto => { digitar(texto); return app.avaliarEntradaCientifica().resultadoExato; };
    assert.strictEqual(valor('200+10%'), '220');
    assert.strictEqual(valor('200−10%'), '180');
    assert.strictEqual(valor('200*15%'), '30');
    assert.strictEqual(valor('50%'), '1/2');
    assert.strictEqual(valor('2+3×4'), '14');
    assert.strictEqual(valor('0.1+0.2'), '3/10');
    digitar('4'); tecla({ keyAct: 'inverse' });
    assert.strictEqual(campo.value, '1/(4)');
    digitar('0'); tecla({ keyAct: 'inverse' });
    assert.strictEqual(app.avaliarEntradaCientifica().tituloErro, 'Divisão por zero');
});

/* ------------------------------------ Geometria ------------------------------------ */
testar('B12. Cubo é validado pela aresta a, não pelo lado do quadrado', () => {
    const g = app.state.geometria;
    g.figura = 'cubo';
    Object.assign(g.params, { l: '', a: 3 });
    assert.strictEqual(app.entradaIncompleta('geometria'), false);
    Object.assign(g.params, { l: 2, a: '' });
    assert.strictEqual(app.entradaIncompleta('geometria'), true);
    g.figura = 'circulo';
});

testar('B13. Medidas nulas ou negativas são rejeitadas, não substituídas', () => {
    for (const [figura, p] of [['circulo', { r: 0 }], ['circulo', { r: -2 }], ['retangulo', { b: 4, h: 0 }], ['cubo', { a: -1 }], ['cone', { r: 3, h: NaN }]]) {
        const calc = C.calcularGeometria(figura, p);
        assert.strictEqual(calc.invalido, true, `${figura} ${JSON.stringify(p)}`);
        assert.match(calc.mensagemErro, /maior que zero/);
        assert.ok(calc.categoria && calc.nome);
    }
    assert.strictEqual(app.lerMedidaGeometria('0'), 0);
    assert.strictEqual(app.lerMedidaGeometria('-2'), -2);
    assert.strictEqual(app.lerMedidaGeometria('2,5'), 2.5);
    assert.strictEqual(app.lerMedidaGeometria(''), '');
    const valido = C.calcularGeometria('circulo', { r: 5 });
    assert.ok(!valido.invalido);
    assert.strictEqual(valido.resPrincipal, 'A = 25π ≈ 78,54 cm²');
});

/* ------------------------------- Vetores e Matrizes ------------------------------- */
testar('B14. Vetores exibidos sem resíduo de ponto flutuante', () => {
    const v = C.calcularVetores({ x: 0.1, y: 0.7 }, { x: 0.2, y: 0.1 });
    assert.strictEqual(v.textos.soma, 'u + v = (0,3; 0,8)');
    assert.strictEqual(v.textos.subtracao, 'u − v = (−0,1; 0,6)');
    assert.strictEqual(v.textos.escalar, 'u · v = 0,09');
    // Campos ainda vazios (estado inicial) não quebram a renderização nem viram 0.
    const vazio = C.calcularVetores({ x: '', y: '' }, { x: '', y: '' });
    assert.strictEqual(vazio.textos.soma, 'u + v = (—, —)');
    assert.ok(Number.isNaN(C.calcularMatriz('determinante', [['', ''], ['', '']], [['', ''], ['', '']], 2).det));
});

testar('B15. Ângulo com vetor nulo é indefinido, não 90°', () => {
    assert.match(C.calcularVetores({ x: 0, y: 0 }, { x: 1, y: 1 }).textos.angulo, /Indefinido/);
    assert.strictEqual(C.calcularVetores({ x: 1, y: 0 }, { x: 0, y: 2 }).textos.angulo, 'θ = 90°');
    assert.strictEqual(C.calcularVetores({ x: 1, y: 0 }, { x: 1, y: 1 }).textos.angulo, 'θ = 45°');
});

testar('B16. Matrizes 3×3: determinante, produto, transposta e inversa', () => {
    const A = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
    const B = [[1, 0, 0], [0, 2, 0], [0, 0, 3]];
    assert.strictEqual(C.calcularMatriz('determinante', A, B, 3).det, 1);
    igual(C.calcularMatriz('multiplicacao', A, B, 3).C, [[1, 4, 9], [0, 2, 12], [5, 12, 0]]);
    igual(C.calcularMatriz('transposta', A, B, 3).C, [[1, 0, 5], [2, 1, 6], [3, 4, 0]]);
    igual(C.calcularMatriz('inversa', A, B, 3).C, [[-24, 18, 5], [20, -15, -4], [-5, 4, 1]]);
    igual(C.calcularMatriz('soma', A, B, 3).C, [[2, 2, 3], [0, 3, 4], [5, 6, 3]]);
    const s = C.calcularMatriz('inversa', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], B, 3);
    assert.strictEqual(s.invertivel, false);
    assert.strictEqual(s.C, null);
    // As grades de 2×2 continuam iguais.
    assert.strictEqual(C.calcularMatriz('determinante', [[1, 2], [3, 4]], [[0, 0], [0, 0]], 2).det, -2);
    igual(C.calcularMatriz('multiplicacao', [[1, 2], [3, 4]], [[2, 0], [1, 3]], 2).C, [[4, 6], [10, 12]]);
});

testar('B17. Matrizes: formatação decimal e inversa coerente com o determinante', () => {
    const m = C.calcularMatriz('determinante', [[0.1, 0.2], [0.3, 0.4]], [[0, 0], [0, 0]], 2);
    assert.strictEqual(m.textoDet, '−0,02');
    const quase = C.calcularMatriz('inversa', [[1, 1], [1, 1 + 1e-13]], [[0, 0], [0, 0]], 2);
    assert.strictEqual(quase.invertivel, false);
    assert.match(quase.passos[0].math, /singular/i);
    const inv = C.calcularMatriz('inversa', [[1, 2], [3, 4]], [[0, 0], [0, 0]], 2);
    igual(inv.textos, [['−2', '1'], ['1,5', '−0,5']]);
});

testar('B18. Resumo da aba Matrizes descreve a matriz, não os vetores', () => {
    const st = app.state.vetores;
    app.state.activeModule = 'vetores';
    Object.assign(st, { abaPrincipal: 'matrizes', operacaoMatriz: 'determinante', dimMatriz: 2, matrizA: [[1, 2], [3, 4]], matrizB: [['', ''], ['', '']] });
    assert.strictEqual(app.entradaIncompleta('vetores'), false);
    assert.strictEqual(app.obterExpressaoTextoAtual(), 'A = [1, 2; 3, 4]');
    assert.strictEqual(app.obterResumoVetoresMatrizes(), 'det(A) = −2');
    Object.assign(st, { abaPrincipal: 'vetores', operacaoVetor: 'soma', u: { x: 1, y: 2 }, v: { x: 3, y: 4 } });
    assert.strictEqual(app.obterResumoVetoresMatrizes(), 'u + v = (4, 6)');
    app.state.activeModule = 'cientifica';
});

/* ------------------------------------- Limites ------------------------------------- */
testar('B19. Limite no infinito é o valor-limite, não f(10⁴)', () => {
    const lim = (f, p) => C.calcularLimiteGeral(f, p);
    assert.strictEqual(lim('1/x', 'oo').resBilateral, '0');
    assert.strictEqual(lim('1/x', '-oo').resBilateral, '0');
    assert.strictEqual(lim('(3x²+2x)/(x²+1)', '∞').resBilateral, '3');
    assert.strictEqual(lim('(2x+1)/(x-5)', 'oo').resBilateral, '2');
    assert.strictEqual(lim('(1+1/x)^x', 'oo').resBilateral, '2,7183');
    const r = lim('1000/x', 'oo');
    assert.strictEqual(r.existe, true);
    assert.strictEqual(r.resBilateral, '0');
    assert.strictEqual(lim('x²', 'oo').resBilateral, '+∞');
    assert.strictEqual(lim('sen(x)', 'oo').existe, false);
    assert.strictEqual(lim('e^(-x)', 'oo').resBilateral, '0');
});

testar('B20. Limites laterais em ponto finito convergem ao valor exato', () => {
    const r = C.calcularLimiteGeral('x^2', '3');
    assert.strictEqual(r.resEsquerda, '9');
    assert.strictEqual(r.resDireita, '9');
    const ap2 = C.calcularLimiteGeral('(x²−4)/(x−2)', '2');
    assert.deepStrictEqual([ap2.resEsquerda, ap2.resDireita, ap2.resBilateral, ap2.existe], ['4', '4', '4', true]);
    const h = C.calcularLimiteGeral('1/x', '0');
    assert.deepStrictEqual([h.resEsquerda, h.resDireita, h.resBilateral], ['−∞', '+∞', 'NÃO EXISTE']);
    const s = C.calcularLimiteGeral('|x|/x', '0');
    assert.deepStrictEqual([s.resEsquerda, s.resDireita, s.existe], ['−1', '1', false]);
    assert.strictEqual(C.calcularLimiteGeral('sen(x)/x', '0').resBilateral, '1');
    assert.strictEqual(C.calcularLimiteGeral('(1−cos(x))/x²', '0').resBilateral, '0,5');
    assert.strictEqual(C.calcularLimiteGeral('sen(1/x)', '0').existe, false);
});

/* ------------------------------------- Integrais ------------------------------------ */
testar('B21. Potências fracionárias e √x têm primitiva exata', () => {
    for (const [f, a, b, ref] of [['sqrt(x)', 0, 4, 16 / 3], ['√x', 0, 4, 16 / 3], ['x^(1/2)', 0, 1, 2 / 3], ['x^(3/2)', 0, 1, 0.4], ['x^(-1/2)', 1, 4, 2]]) {
        const r = C.calcularIntegral(f, a, b);
        assert.ok(r.primitiva, `${f}: sem primitiva`);
        assert.strictEqual(r.valido, true, f);
        perto(r.resultado, ref, 1e-9, f);
    }
    // x^2/3 é (x²)/3, não x^(2/3): ∫₀³ x²/3 dx = 3.
    perto(C.calcularIntegral('x^2/3', 0, 3).resultado, 3, 1e-6, 'x^2/3');
    assert.ok(!/1\.66/.test(C.integrarElementar('x^2/3')?.expressao ?? ''), 'x^2/3 não é x^(2/3)');
    perto(C.calcularIntegral('x²', 0, 3).resultado, 9, 1e-12, 'AP2');
});

/* ------------------------------------ Estatística ----------------------------------- */
testar('B22. Estatística aceita vírgula decimal quando os dados são separados por ;', () => {
    const r = C.calcularEstatistica('1,5; 2,5; 3');
    assert.strictEqual(r.n, 3);
    perto(r.media, 7 / 3);
    assert.strictEqual(C.calcularEstatistica('4, 6, 6, 8').n, 4);
    assert.strictEqual(C.calcularEstatistica('1.5, 2.5, 3').n, 3);
    assert.strictEqual(C.calcularEstatistica('4, 6\n8, 10').n, 4);
    // Separador final não acrescenta um zero aos dados.
    const final = C.calcularEstatistica('4, 6, 8,');
    assert.deepStrictEqual([final.n, final.media], [3, 6]);
    assert.strictEqual(C.calcularEstatistica('1,5; 2,5;').n, 2);
});

testar('B23. Variância amostral com um único dado é indefinida', () => {
    assert.ok(Number.isNaN(C.calcularEstatistica('5', 'amostral').variancia));
    assert.strictEqual(C.calcularEstatistica('5', 'populacional').variancia, 0);
    perto(C.calcularEstatistica('2, 4', 'amostral').variancia, 2);
});

if (falhas.length) {
    console.log(`\nFALHA: ${falhas.length} de ${total} verificações reprovadas.`);
    process.exit(1);
}
console.log(`\nSUCESSO: ${total} verificações de correção aprovadas.`);
