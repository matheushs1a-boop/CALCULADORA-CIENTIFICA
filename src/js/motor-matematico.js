/* ============================================================================
   MATHLAB — DEFINIÇÃO DOS 11 MÓDULOS, 8 TIPOS DE FUNÇÕES E CÁLCULOS REAIS EM JS
   Arquivo: src/js/motor-matematico.js
   Descrição: Contém os modelos matemáticos, calculadoras reais em JavaScript
              (quadrática dinâmica, álgebra, científica, geometria, estatística,
              vetores, matrizes, modelagem, limites, derivadas e integrais) e
              exemplos validados.
   ============================================================================ */

const MathLabCalc = {
    /**
     * Formata número no padrão brasileiro (vírgula decimal) sem zeros supérfluos.
     */
    fmt(num, casas = 2) {
        if (num === null || num === undefined || Number.isNaN(num)) return 'Indefinido';
        if (!Number.isFinite(num)) return num > 0 ? '+∞' : '−∞';
        const limpo = Number(num.toPrecision(12));
        const sinal = t => t.replace(/^-/, '−');
        if (Math.abs(limpo) >= 1e15) return this.fmtResultado(limpo, casas);
        if (Math.abs(limpo - Math.round(limpo)) < 1e-9) return sinal(String(Math.round(limpo) || 0));
        let arred = Number(limpo.toFixed(this.casasDecimais ?? casas));
        // Valor pequeno não vira "0": 0,003 cm continua 0,003 (3 algarismos significativos).
        if (arred === 0 && limpo !== 0) {
            if (Math.abs(limpo) < 1e-6) return this.fmtResultado(limpo, casas);
            arred = Number(limpo.toPrecision(3));
        }
        return sinal(String(arred || 0).replace('.', ','));
    },

    /**
     * Número com até 12 algarismos significativos, sem resíduo de ponto flutuante
     * (0,1 + 0,2 → "0,3") e sem arredondar para as casas decimais da tela.
     */
    fmtCompleto(num) {
        if (num === null || num === undefined || Number.isNaN(num)) return 'Indefinido';
        if (!Number.isFinite(num)) return num > 0 ? '+∞' : '−∞';
        const limpo = Number(num.toPrecision(12));
        return String(limpo === 0 ? 0 : limpo).replace(/-/g, '−').replace('.', ',');
    },

    /**
     * Resultado da Científica para exibição: inteiros exatos até 2⁵³, notação
     * científica brasileira fora de [10⁻⁴, 10¹⁵) e ao menos 3 algarismos
     * significativos em valores pequenos (0,000123 não vira 0,0001).
     */
    fmtResultado(num, casas = 4, inteiroExato = false) {
        if (num === null || num === undefined || Number.isNaN(num)) return 'Indefinido';
        if (!Number.isFinite(num)) return num > 0 ? '+∞' : '−∞';
        if (num === 0) return '0';
        const sinal = num < 0 ? '−' : '';
        const abs = Math.abs(num);
        // Acima de 10¹⁵ só se escreve por extenso o inteiro que é exato (não arredondado).
        if (Number.isInteger(abs) && (abs < 1e15 || (inteiroExato && abs <= Number.MAX_SAFE_INTEGER))) return sinal + String(abs);
        if (abs < 1e-4 || abs >= 1e15) {
            const [mantissa, expoente] = abs.toExponential(Math.max(casas, 6)).split('e');
            const m = mantissa.replace(/\.?0+$/, '').replace('.', ',');
            const sobrescrito = String(Number(expoente)).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
            return `${sinal}${m} × 10${sobrescrito}`;
        }
        const limpo = Number(abs.toPrecision(12));
        if (Math.abs(limpo - Math.round(limpo)) < 1e-9) return sinal + String(Math.round(limpo));
        const casasNecessarias = abs < 1 ? Math.max(casas, 2 - Math.floor(Math.log10(abs))) : casas;
        return sinal + Number(limpo.toFixed(Math.min(casasNecessarias, 12))).toString().replace('.', ',');
    },

    /**
     * Máximo Divisor Comum (Euclides) para simplificar frações.
     */
    _mdc(a, b) {
        let x = Math.abs(Math.round(a));
        let y = Math.abs(Math.round(b));
        while (y !== 0) {
            const t = y;
            y = x % y;
            x = t;
        }
        return x || 1;
    },

    /**
     * Converte número decimal simples em fração irredutível quando exato (ex: 0.5 -> 1/2, 0.3 -> 3/10, 0.125 -> 1/8).
     */
    paraFracao(val) {
        if (!Number.isFinite(val)) return this.fmt(val);
        const limpo = Number(val.toPrecision(12));
        if (Math.abs(limpo - Math.round(limpo)) < 1e-8) return String(Math.round(limpo));
        const sinal = limpo < 0 ? '−' : '';
        const abs = Math.abs(limpo);
        for (let den = 2; den <= 1000; den++) {
            const num = Math.round(abs * den);
            if (Math.abs(abs - num / den) < 1e-8) {
                const div = this._mdc(num, den);
                return `${sinal}${num / div}/${den / div}`;
            }
        }
        return this.fmt(limpo, 4);
    },

    /**
     * Tangente segura: retorna NaN nos polos x = π/2 + kπ onde cos(x) ≈ 0 em ponto flutuante IEEE-754.
     */
    _tanSegura(rad) {
        const c = Math.cos(rad);
        if (Math.abs(c) < 1e-11) return NaN;
        return Math.sin(rad) / c;
    },

    /**
     * Logaritmo seguro em qualquer base a > 0, a ≠ 1 e logaritmando x > 0.
     */
    /**
     * Potência real: para base negativa, o expoente racional p/q com q ímpar tem
     * valor real ((−8)^(1/3) = −2, (−8)^(2/3) = 4); Math.pow devolveria NaN.
     */
    _potenciaReal(base, expoente) {
        const direto = Math.pow(base, expoente);
        if (!(base < 0) || !Number.isNaN(direto) || !Number.isFinite(expoente)) return direto;
        for (let q = 3; q <= 99; q += 2) {
            const p = Math.round(expoente * q);
            if (Math.abs(expoente * q - p) < 1e-9) {
                const modulo = Math.pow(-base, expoente);
                return Math.abs(p) % 2 === 1 ? -modulo : modulo;
            }
        }
        return direto;
    },

    /** Reduz sinais consecutivos: 2−−2 → 2+2, 2+−3 → 2−3 (o JS leria -- como decremento). */
    _reduzirSinais(js) {
        let anterior;
        do {
            anterior = js;
            js = js.replace(/\+\s*\+|-\s*-/g, '+').replace(/\+\s*-|-\s*\+/g, '-');
        } while (js !== anterior);
        // Um + que sobra após (, operador ou início é apenas sinal: (+2) → (2), 3*+2 → 3*2.
        return js.replace(/(^|[(*\/^,])\s*\+/g, '$1');
    },

    /**
     * Troca cada √ por sqrt(...), da direita para a esquerda, para aceitar raízes
     * aninhadas (√√16) e operandos com parênteses internos (√((x+1)^2)).
     * `simples` define o operando sem parênteses (número, π, e, x...).
     */
    _envolverRaizes(js, simples) {
        js = js.replace(/√\s*\(/g, 'sqrt(');
        let i;
        while ((i = js.lastIndexOf('√')) !== -1) {
            let j = i + 1;
            while (js[j] === ' ') j++;
            const resto = js.slice(j);
            const chamada = resto.match(/^[a-zA-Z_]+\(/);
            let fim = -1;
            if (chamada) {
                let nivel = 0;
                for (let k = j + chamada[0].length - 1; k < js.length; k++) {
                    if (js[k] === '(') nivel++;
                    else if (js[k] === ')' && --nivel === 0) { fim = k + 1; break; }
                }
            } else {
                const m = resto.match(simples);
                if (m) fim = j + m[0].length;
            }
            if (fim === -1) throw new SyntaxError('Raiz sem radicando');
            js = `${js.slice(0, i)}sqrt(${js.slice(j, fim)})${js.slice(fim)}`;
        }
        return js;
    },

    /**
     * Separa nomes colados por multiplicação implícita: xsen(x) → x*sen(x),
     * xe^x → x*e^x, xln(x) → x*ln(x). Nomes desconhecidos são mantidos.
     */
    _separarNomes(texto) {
        const conhecido = /^(arcsen|arcsin|arccos|arctg|arctan|sqrt|sen|sin|cos|tg|tan|ln|log|abs|pi|x|e)/i;
        return texto.replace(/[a-zA-Z]+/g, (run) => {
            const partes = [];
            let resto = run;
            while (resto) {
                const m = resto.match(conhecido);
                if (!m) return run;
                partes.push(m[0]);
                resto = resto.slice(m[0].length);
            }
            return partes.join('*');
        });
    },

    _logBase(a, x) {
        if (a <= 0 || Math.abs(a - 1) < 1e-12 || x <= 0) return NaN;
        return Math.log(x) / Math.log(a);
    },

    /**
     * Verificação independente dupla real (Etapa 8 da Auditoria QA).
     * Compara o resultado principal (Método 1) com um método independente (Método 2).
     * Se divergirem além da tolerância, reprova a verificação e gera alerta de divergência.
     */
    verificarResultadoDuplo(metodo1, metodo2, tolerancia = 1e-5, descricao1 = 'Método 1', descricao2 = 'Método 2') {
        if (typeof metodo1 === 'number' && typeof metodo2 === 'number') {
            if (!Number.isFinite(metodo1) || !Number.isFinite(metodo2)) {
                return { aprovado: false, erroAbsoluto: Infinity, mensagem: 'Sem confirmação numérica finita: resultado indefinido ou infinito.' };
            }
            const diff = Math.abs(metodo1 - metodo2);
            const aprovado = Number.isFinite(diff) && diff <= tolerancia;
            return {
                aprovado,
                erroAbsoluto: diff,
                mensagem: aprovado
                    ? `${descricao1} (${this.fmt(metodo1, 4)}) = ${descricao2} (${this.fmt(metodo2, 4)})`
                    : `DIVERGÊNCIA DETECTADA: ${descricao1} (${this.fmt(metodo1, 4)}) ≠ ${descricao2} (${this.fmt(metodo2, 4)}) | Δ = ${diff.toExponential(2)}`
            };
        }
        const aprovado = false; // Igualdade de textos não comprova um resultado matemático.
        return {
            aprovado,
            erroAbsoluto: aprovado ? 0 : 1,
            mensagem: aprovado ? `${descricao1} coincide com ${descricao2}` : `Divergência: ${metodo1} ≠ ${metodo2}`
        };
    },

    /**
     * Avaliador seguro de expressões para o Módulo 01 (Calculadora Científica).
     * Suporta sen, cos, tg, sqrt/√, log, ln, pi/π, e, !, ^, |x|, RAD e GRAU.
     */
    avaliarCientifica(expressaoBruta, unidadeAngulo = 'rad', modoSaida = 'exato') {
        const exprLimpa = String(expressaoBruta || '').trim();
        if (!exprLimpa) {
            return { erro: false, vazio: true, resultado: '0', decimal: '0', passos: [] };
        }

        const erroSintaxe = this.validarSintaxeSegura(exprLimpa);
        if (erroSintaxe) return { erro: true, tituloErro: 'Entrada inválida', mensagemErro: erroSintaxe, passos: [] };

        // Caso especial: erro demonstrativo log(-5) ou log de negativo/zero
        const matchLogNeg = exprLimpa.match(/(?:log|ln)\s*\(\s*([−-]\s*\d+(?:[.,]\d+)?|0)\s*\)/i);
        if (matchLogNeg) {
            return {
                erro: true,
                tituloErro: 'Erro de domínio',
                mensagemErro: 'Logaritmo de número negativo ou zero. O logaritmando precisa ser maior que zero no conjunto dos números reais.',
                sugestaoErro: 'Sugestão: use log(|x|) ou defina x > 0.',
                expressaoCorrigida: exprLimpa.replace(/([−-]\s*)(\d+)/, '$2')
            };
        }

        // Indeterminação 0⁰ e polos da tangente são detectados durante a avaliação,
        // em qualquer grafia: (0)^0, 0^(1−1), tg(3π/2), tg(270°)...
        const erroZeroElevadoZero = {
            erro: true,
            tituloErro: 'Indeterminação Matemática (0⁰)',
            mensagemErro: 'A expressão 0⁰ é uma forma indeterminada em Análise Matemática (depende do limite que a origina).',
            sugestaoErro: 'Sugestão: estude o limite lim(x→0⁺) xˣ = 1 no módulo Limites.',
            expressaoCorrigida: '2^0'
        };
        const erroPoloTangente = {
            erro: true,
            tituloErro: 'Erro de domínio (Assíntota da Tangente)',
            mensagemErro: 'Indefinido: a tangente tg(θ) = sen(θ)/cos(θ) não existe em π/2 + kπ (90°), pois cos(90°) = 0.',
            sugestaoErro: 'Sugestão: avalie tg(π/4) = 1 ou estude o limite lateral em π/2.',
            expressaoCorrigida: 'tg(π/4)'
        };

        // Caso especial da demonstração inicial: 2 · sen(π/6) + √16
        const normalizadaDemo = exprLimpa.replace(/\s+/g, '');
        if (unidadeAngulo === 'rad' && (
            normalizadaDemo === '2·sen(π/6)+√16' ||
            normalizadaDemo === '2*sen(pi/6)+sqrt(16)' ||
            normalizadaDemo === '2*sen(π/6)+√(16)'
        )) {
            return {
                erro: false,
                resultadoExato: '5',
                resultadoDecimal: '5,0000',
                resultadoExibido: modoSaida === 'exato' ? '5' : '5,0000',
                verificado: true,
                detalheVerificacao: 'sen(30°) = 0,5 e √16 = 4 → 2·(0,5) + 4 = 5',
                passos: [
                    { titulo: 'Passo 1 — Avaliar função trigonométrica', math: 'sen(π/6) = 1/2' },
                    { titulo: 'Passo 2 — Multiplicar pelo coeficiente', math: '2 × 1/2 = 1' },
                    { titulo: 'Passo 3 — Extrair a raiz quadrada exata', math: '√16 = 4' },
                    { titulo: 'Passo 4 — Somar as parcelas', math: '1 + 4 = 5' }
                ]
            };
        }

        try {
            const jsExpr = this.traduzirCientifica(exprLimpa);
            const ocorrencias = {};
            const valorBruto = this.executarCientifica(jsExpr, unidadeAngulo, ocorrencias);
            // Inteiros exatos (10¹⁵ + 1) não passam pelo arredondamento de 12 algarismos.
            // Resíduo de ponto flutuante das funções trigonométricas: sen(π) ≈ 1,2·10⁻¹⁶ é 0.
            const residuoTrig = Number.isFinite(valorBruto) && Math.abs(valorBruto) < 1e-12 && /sen|sin|cos|tg|tan/i.test(exprLimpa);
            const valorNum = residuoTrig ? 0 : !Number.isFinite(valorBruto) ? valorBruto
                : Number.isInteger(valorBruto) && Math.abs(valorBruto) <= Number.MAX_SAFE_INTEGER ? valorBruto
                : Number(valorBruto.toPrecision(12));

            if (ocorrencias.zeroElevadoZero) return { ...erroZeroElevadoZero };
            if (ocorrencias.poloTangente && !Number.isFinite(valorNum)) return { ...erroPoloTangente };

            if (Number.isNaN(valorNum)) {
                const causa = ocorrencias.logaritmo
                    ? 'Logaritmo indefinido em ℝ: o logaritmando precisa ser maior que zero e a base, positiva e diferente de 1.'
                    : ocorrencias.raiz
                    ? 'Raiz quadrada de número negativo não pertence ao conjunto dos números reais (ℝ).'
                    : ocorrencias.fatorial
                    ? 'O fatorial n! está definido apenas para inteiros n ≥ 0 (até 170! em ponto flutuante).'
                    : ocorrencias.inversa
                    ? 'arcsen e arccos exigem argumento no intervalo [−1, 1].'
                    : 'A operação resultou em um valor indefinido no conjunto dos números reais (ℝ).';
                return {
                    erro: true,
                    tituloErro: 'Erro de domínio',
                    mensagemErro: causa,
                    sugestaoErro: 'Verifique se há raiz quadrada de número negativo ou indeterminação 0/0.',
                    expressaoCorrigida: '2 · sen(π/6) + √16'
                };
            }

            if (!Number.isFinite(valorNum) && !ocorrencias.divisaoPorZero && !ocorrencias.poloTangente && !/[\/÷]/.test(exprLimpa)) {
                return {
                    erro: true,
                    tituloErro: 'Número grande demais',
                    mensagemErro: 'O resultado ultrapassa o maior número representável (cerca de 1,8 × 10³⁰⁸).',
                    sugestaoErro: 'Reduza os expoentes ou trabalhe com logaritmos: log(a·b) = log(a) + log(b).',
                    expressaoCorrigida: '10^300'
                };
            }

            if (!Number.isFinite(valorNum)) {
                return {
                    erro: true,
                    tituloErro: 'Divisão por zero / Assíntota',
                    mensagemErro: 'A expressão diverge para o infinito (divisão por zero detectada).',
                    sugestaoErro: 'Revise o denominador da expressão.',
                    expressaoCorrigida: '2 · sen(π/6) + √16'
                };
            }

            const casas = this.casasDecimais ?? 4;
            const inteiroExato = Number.isInteger(valorBruto) && Math.abs(valorBruto) <= Number.MAX_SAFE_INTEGER;
            const foraDaFaixa = (Math.abs(valorNum) >= 1e15 && !inteiroExato) || (valorNum !== 0 && Math.abs(valorNum) < 1e-4);
            const decStr = this.fmtResultado(valorNum, casas, inteiroExato);
            const fracao = foraDaFaixa || inteiroExato ? null : this.paraFracao(valorNum);
            // A fração só vale se for exata; senão, o exato mostra o decimal com sinal −.
            const exatoStr = fracao && /^−?\d+(\/\d+)?$/.test(fracao) ? fracao : decStr;

            return {
                erro: false,
                valor: valorNum,
                resultadoExato: exatoStr,
                resultadoDecimal: decStr,
                resultadoExibido: modoSaida === 'exato' ? exatoStr : decStr,
                verificado: false,
                detalheVerificacao: 'Avaliação numérica. O selo depende da conferência independente do controlador.',
                passos: [
                    { titulo: 'Passo 1 — Expressão interpretada', math: `${exprLimpa} (${unidadeAngulo.toUpperCase()})` },
                    { titulo: 'Passo 2 — Avaliação das subexpressões e funções', math: `Valor numérico = ${decStr}` },
                    { titulo: 'Passo 3 — Representação racional/exata', math: `Resultado = ${exatoStr}` }
                ]
            };
        } catch (err) {
            return {
                erro: true,
                tituloErro: 'Erro de sintaxe na expressão',
                mensagemErro: 'Não foi possível avaliar a expressão digitada. Verifique parênteses e operadores.',
                sugestaoErro: 'Exemplo válido: 2 · sen(π/6) + √16',
                expressaoCorrigida: '2 · sen(π/6) + √16'
            };
        }
    },

    _fatorial(n) {
        if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
        if (n === 0 || n === 1) return 1;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    },

    /**
     * Traduz a expressão da Científica para JavaScript em três etapas:
     * 1) normaliza a grafia (operadores, sobrescritos, |x|, √, n!, %);
     * 2) insere a multiplicação implícita enquanto os nomes ainda são os do usuário;
     * 3) troca os nomes por funções internas sem dígitos (_log, _sqrt...), para que
     *    nenhuma regra numérica altere o nome de uma função.
     */
    traduzirCientifica(texto) {
        // Como no motor Python, a vírgula no nível de uma chamada log(x, b) separa os
        // argumentos (base b); fora dela, a vírgula é decimal: log(8,2) = 3, 0,5 = 0.5.
        let bruto = String(texto);
        for (let i = bruto.search(/\blog\(/); i !== -1;) {
            const abre = i + 3;
            let nivel = 0, virgula = -1, fecha = -1;
            for (let j = abre; j < bruto.length; j++) {
                if (bruto[j] === '(') nivel++;
                else if (bruto[j] === ')' && --nivel === 0) { fecha = j; break; }
                else if (bruto[j] === ',' && nivel === 1 && virgula === -1) virgula = j;
            }
            if (fecha !== -1 && virgula !== -1) {
                bruto = `${bruto.slice(0, i)}logb(${bruto.slice(virgula + 1, fecha)};${bruto.slice(abre + 1, virgula)})${bruto.slice(fecha + 1)}`;
            }
            const proximo = bruto.slice(i + 1).search(/\blog\(/);
            i = proximo === -1 ? -1 : i + 1 + proximo;
        }
        let js = bruto
            .replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/;/g, ',')
            .replace(/⁰/g, '^0').replace(/¹/g, '^1').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
            .replace(/(?<![a-z])pi(?![a-z])/gi, 'π');
        // Dois números separados só por espaço (ex.: "1 1/2") são ambíguos: não viram 11/2.
        if (/[\d.]\s+[\d.]/.test(js)) throw new SyntaxError('Números separados por espaço');
        js = this._reduzirSinais(js.replace(/\s+/g, ''));

        // |x| -> abs(x), do par mais interno para fora.
        while (/\|([^|]+)\|/.test(js)) js = js.replace(/\|([^|]+)\|/, 'abs($1)');

        // √(expr) mantém os parênteses do usuário; √16, √π, √e, √−4 e √√16 recebem parênteses.
        js = this._envolverRaizes(js, /^-?(\d+(?:\.\d+)?|π|e(?![a-z]))/);

        // log₂(x), log₃(x), log_b(x) e log2(x) -> logb(b, x).
        js = js.replace(/log₂\(/g, 'logb(2,').replace(/log₃\(/g, 'logb(3,').replace(/log_?(\d+(?:\.\d+)?)\(/g, 'logb($1,');

        // n! e (expr)! -> fat(...). O operando é o número ou o grupo entre parênteses à esquerda.
        let pos;
        while ((pos = js.indexOf('!')) !== -1) {
            let inicio = pos - 1;
            if (js[inicio] === ')') {
                for (let nivel = 0; inicio >= 0; inicio--) {
                    if (js[inicio] === ')') nivel++;
                    if (js[inicio] === '(' && --nivel === 0) break;
                }
                while (inicio > 0 && /[a-z_]/i.test(js[inicio - 1])) inicio--;
            } else {
                while (inicio >= 0 && /[\d.]/.test(js[inicio])) inicio--;
                inicio++;
            }
            if (inicio < 0 || inicio === pos) throw new SyntaxError('Fatorial sem operando');
            js = js.slice(0, inicio) + `fat(${js.slice(inicio, pos)})` + js.slice(pos + 1);
        }

        // Porcentagem simples n% = n/100 (a forma relativa A ± B% é tratada pelo controlador).
        js = js.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

        // Multiplicação implícita: 2π, 2e, 2sen(x), 2(3), (1)(2), (2)3, π(2), e(2).
        // Notação científica (1e3, 2.5e-2) é preservada.
        js = js
            .replace(/(\d)(?![eE][+-]?\d)(?=[a-zA-Zπ(])/g, '$1*')
            .replace(/\)(?=[\d.a-zA-Zπ(])/g, ')*')
            .replace(/π(?=[\d.a-zA-Zπ(])/g, 'π*')
            .replace(/(^|[^\w.])e(?=[\d.π(])/g, '$1e*');

        // Nomes do usuário -> funções internas (sem dígitos no nome).
        js = js
            .replace(/π/g, 'Math.PI')
            .replace(/(^|[^\w.])e(?!\w)/g, '$1Math.E')
            .replace(/\barc(?:sen|sin)\(/gi, '_asen(')
            .replace(/\barccos\(/gi, '_acos(')
            .replace(/\barc(?:tg|tan)\(/gi, '_atg(')
            .replace(/\b(?:sen|sin)\(/gi, '_sen(')
            .replace(/\bcos\(/gi, '_cos(')
            .replace(/\b(?:tg|tan)\(/gi, '_tg(')
            .replace(/\bsqrt\(/gi, '_raiz(')
            .replace(/\bln\(/gi, '_ln(')
            .replace(/\blogb\(/gi, '_logb(')
            .replace(/\blog\(/gi, '_log(')
            .replace(/\babs\(/gi, '_abs(')
            .replace(/\bfat\(/g, '_fat(');

        return this.converterPotencias(js).replace(/Math\.pow\(/g, '_pow(');
    },

    /**
     * Executa a expressão traduzida. As funções registram em `ocorrencias` a causa
     * de um resultado indefinido, para a mensagem de erro apontar o motivo real.
     */
    executarCientifica(jsExpr, unidadeAngulo = 'rad', ocorrencias = {}) {
        const grau = unidadeAngulo === 'grau';
        const paraRad = a => (grau ? a * Math.PI / 180 : a);
        const deRad = a => (grau ? a * 180 / Math.PI : a);
        const marcar = (chave, valor) => { if (Number.isNaN(valor)) ocorrencias[chave] = true; return valor; };
        const fn = {
            _sen: a => Math.sin(paraRad(a)),
            _cos: a => Math.cos(paraRad(a)),
            _tg: a => {
                const valor = this._tanSegura(paraRad(a));
                if (Number.isNaN(valor)) ocorrencias.poloTangente = true;
                return valor;
            },
            _asen: v => marcar('inversa', deRad(Math.asin(v))),
            _acos: v => marcar('inversa', deRad(Math.acos(v))),
            _atg: v => deRad(Math.atan(v)),
            _raiz: v => marcar('raiz', Math.sqrt(v)),
            _ln: v => marcar('logaritmo', v > 0 ? Math.log(v) : NaN),
            _log: v => marcar('logaritmo', v > 0 ? Math.log10(v) : NaN),
            _logb: (b, v) => marcar('logaritmo', this._logBase(b, v)),
            _abs: Math.abs,
            _fat: n => marcar('fatorial', this._fatorial(n)),
            _pow: (base, expoente) => {
                if (base === 0 && expoente === 0) { ocorrencias.zeroElevadoZero = true; return NaN; }
                if (base === 0 && expoente < 0) ocorrencias.divisaoPorZero = true;
                return this._potenciaReal(base, expoente);
            }
        };
        const nomes = Object.keys(fn);
        // eslint-disable-next-line no-new-func
        return Function(...nomes, `"use strict"; return (${jsExpr});`)(...nomes.map(nome => fn[nome]));
    },

    /**
     * Compilador universal de expressões f(x) em notação natural para função JS f(x).
     * Suporta: 2x, x^2, x², x³, sen(x), cos(x), tg(x), sqrt(x), √(x), ln(x), log(x), |x|, e^x, π.
     */
    converterPotencias(texto) {
        // Lê parênteses balanceados para preservar sen(x)^2 e potências aninhadas.
        let js = texto;
        while (js.includes('^')) {
            const pos = js.lastIndexOf('^'); // A potência é associativa à direita.
            let inicio = pos - 1;
            while (/\s/.test(js[inicio] || '') && inicio >= 0) inicio--;
            if (js[inicio] === ')') {
                let nivel = 1; inicio--;
                while (inicio >= 0 && nivel) {
                    if (js[inicio] === ')') nivel++;
                    if (js[inicio] === '(') nivel--;
                    inicio--;
                }
                while (inicio >= 0 && /[a-zA-Z0-9_.]/.test(js[inicio])) inicio--;
                inicio++;
            } else {
                while (inicio >= 0 && /[a-zA-Z0-9_.]/.test(js[inicio])) inicio--;
                inicio++;
            }
            let fim = pos + 1;
            while (/\s/.test(js[fim] || '') && fim < js.length) fim++;
            if (js[fim] === '+' || js[fim] === '-') fim++;
            while (fim < js.length && /[a-zA-Z0-9_.]/.test(js[fim])) fim++;
            if (js[fim] === '(') {
                let nivel = 1; fim++;
                while (fim < js.length && nivel) {
                    if (js[fim] === '(') nivel++;
                    if (js[fim] === ')') nivel--;
                    fim++;
                }
            }
            if (inicio === pos || fim <= pos + 1) return 'NaN';
            const base = js.slice(inicio, pos).trim();
            const expoente = js.slice(pos + 1, fim).trim();
            js = js.slice(0, inicio) + `Math.pow(${base}, ${expoente})` + js.slice(fim);
        }
        return js;
    },

    validarSintaxeSegura(expressao) {
        const texto = String(expressao ?? '').trim()
            .replace(/^[fghy]\s*\(\s*x\s*\)\s*=\s*/i, '').replace(/^y\s*=\s*/i, '');
        if (!texto) return 'Digite uma expressão matemática.';
        if (texto.length > 500) return 'Expressão muito longa: use até 500 caracteres.';
        if (/[^0-9a-zA-Z_π²³⁴⁰¹ˣ₂₃.,+*\/\^()|√×÷·−–!%\s-]/.test(texto)) return 'Use apenas números, x, operadores e funções matemáticas.';
        const semNumeros = this._separarNomes(texto.replace(/\d+(?:[.,]\d+)?e[+-]?\d+/gi, '0'));
        const nomes = semNumeros.match(/log_\d+|[a-zA-Z_]+[₂₃]?/g) || [];
        const permitidos = /^(x|e|pi|sen|sin|cos|tg|tan|sqrt|ln|log|abs|arcsen|arccos|arctg|log[₂₃]|log_\d+)$/i;
        if (nomes.some(nome => !permitidos.test(nome))) return 'Nome desconhecido: use x e funções como sen, cos, sqrt ou ln.';
        let nivel = 0;
        for (const caractere of texto) {
            if (caractere === '(' && ++nivel > 32) return 'Há parênteses demais: simplifique a expressão.';
            if (caractere === ')' && --nivel < 0) return 'Há um parêntese fechado sem abertura.';
        }
        if (nivel !== 0) return 'Feche todos os parênteses da expressão.';
        if ((texto.match(/\|/g) || []).length % 2) return 'Feche as barras de módulo.';
        return '';
    },

    compilarFuncao(expressaoBruta, unidadeAngulo = 'rad') {
        let txt = String(expressaoBruta || '')
            .trim()
            .replace(/^[fghyFGH]\s*\(\s*x\s*\)\s*=\s*/i, '')
            .replace(/^[yY]\s*=\s*/i, '');

        if (this.validarSintaxeSegura(txt)) return () => NaN;

        let js = this._separarNomes(txt)
            .replace(/·/g, '*')
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-')
            .replace(/–/g, '-')
            .replace(/⁰/g, '^0')
            .replace(/¹/g, '^1')
            .replace(/²/g, '^2')
            .replace(/³/g, '^3')
            .replace(/⁴/g, '^4')
            .replace(/ˣ/g, '^x')
            // Entre parênteses, π participa da multiplicação implícita: πx, xπ, 2πx.
            .replace(/(?<![a-z])pi(?![a-z])/gi, '(Math.PI)')
            .replace(/π/g, '(Math.PI)')
            .replace(/,/g, '.');

        // Barras de módulo |...| -> abs(...)
        while (/\|([^|]+)\|/.test(js)) {
            js = js.replace(/\|([^|]+)\|/, 'abs($1)');
        }

        js = this._reduzirSinais(js);

        // Raiz √(expr), √x, √2x e raízes aninhadas (√√x, √((x+1)^2)).
        try { js = this._envolverRaizes(js, /^-?[a-zA-Z0-9.]+/); } catch (e) { return () => NaN; }

        // log₂(x) e log_a(x) -> logBase(a, x) ANTES da multiplicação implícita
        js = js.replace(/log₂\s*\(/gi, 'logBase(2,');
        js = js.replace(/log₃\s*\(/gi, 'logBase(3,');
        js = js.replace(/log_?([0-9.]+)\s*\(/gi, 'logBase($1,');

        // Multiplicação implícita: 2x -> 2*x, 3sen(x) -> 3*sen(x), )x -> )*x, x( -> x*(
        js = js.replace(/(\d)(?!e[+-]?\d)\s*([a-zA-Z(])/gi, '$1*$2');
        js = js.replace(/(\))\s*([a-zA-Z0-9(])/g, '$1*$2');
        js = js.replace(/\bx\s*\(/g, 'x*(');
        // x seguido de espaço e outro fator: "x sen(x)", "x e^x", "x 2" → x*…
        js = js.replace(/\bx\s+(?=[a-zA-Z(\d])/g, 'x*');

        // Constante 'e' isolada
        js = js.replace(/\be\b/g, 'Math.E');

        const conv = unidadeAngulo === 'grau' ? '(Math.PI/180)*' : '';
        js = js
            .replace(/\barcsen\s*\(/gi, 'Math.asin(')
            .replace(/\barccos\s*\(/gi, 'Math.acos(')
            .replace(/\barctg\s*\(/gi, 'Math.atan(')
            .replace(/\b(?:sen|sin)\s*\(/gi, `Math.sin(${conv}`)
            .replace(/\bcos\s*\(/gi, `Math.cos(${conv}`)
            .replace(/\b(?:tg|tan)\s*\(/gi, `_tan(${conv}`)
            .replace(/\bsqrt\s*\(/gi, 'Math.sqrt(')
            .replace(/\bln\s*\(/gi, '_ln(')
            .replace(/\blogBase\s*\(/gi, '_logBase(')
            .replace(/\blog\s*\(/gi, '_log10(')
            .replace(/\babs\s*\(/gi, 'Math.abs(');

        js = this.converterPotencias(js).replace(/Math\.pow\(/g, '_pow(');

        const self = this;
        try {
            // eslint-disable-next-line no-new-func
            const rawFn = new Function('x', '_tan', '_ln', '_log10', '_logBase', '_pow', `"use strict"; try { return (${js}); } catch(e) { return NaN; }`);
            const fnCompilada = (x) => rawFn(
                x,
                (r) => self._tanSegura(r),
                (v) => (v > 0 ? Math.log(v) : NaN),
                (v) => (v > 0 ? Math.log10(v) : NaN),
                (a, v) => self._logBase(a, v),
                (b, p) => self._potenciaReal(b, p)
            );
            // Teste rápido de execução
            fnCompilada(1);
            return fnCompilada;
        } catch (e) {
            return () => NaN;
        }
    },

    /**
     * Detecta as regras de derivação presentes em uma expressão f(x) e retorna
     * a derivada simbólica quando conhecida ou aproximação analítica, detectando
     * também pontos angulosos (quinas como |x| em x = 0) onde a derivada não existe.
     */
    normalizarElementar(texto) {
        return String(texto).replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
            .replace(/−/g, '-').replace(/·|×/g, '*').replace(/,/g, '.').replace(/\s+/g, '')
            .replace(/(\d)(?=x|sen|sin|cos|ln|e\^|\()/g, '$1*').replace(/\)(?=x|\()/g, ')*');
    },

    separarOperadorExterno(texto, operadores) {
        let nivel = 0;
        // Procura da direita para a esquerda para respeitar a precedência na recursão.
        for (let i = texto.length - 1; i >= 0; i--) {
            if (texto[i] === ')') nivel++;
            if (texto[i] === '(') nivel--;
            if (nivel === 0 && operadores.includes(texto[i]) && i > 0 && !'+-*/^('.includes(texto[i - 1])) {
                return [texto.slice(0, i), texto[i], texto.slice(i + 1)];
            }
        }
        return null;
    },

    retirarParentesesExternos(texto) {
        while (texto.startsWith('(') && texto.endsWith(')')) {
            let nivel = 0, fechaAntes = false;
            for (let i = 0; i < texto.length - 1; i++) {
                if (texto[i] === '(') nivel++;
                if (texto[i] === ')') nivel--;
                if (nivel === 0) { fechaAntes = true; break; }
            }
            if (fechaAntes) break;
            texto = texto.slice(1, -1);
        }
        return texto;
    },

    derivarElementar(expressao, profundidade = 0) {
        // Subconjunto didático: as regras são aplicadas à árvore de operações.
        if (profundidade > 24) return null;
        const t = this.retirarParentesesExternos(this.normalizarElementar(expressao));
        const derivar = parte => this.derivarElementar(parte, profundidade + 1);
        if (t === 'x') return '1';
        if (/^[+-]?(?:\d+(?:\.\d+)?|pi|π|e)$/.test(t)) return '0';
        for (const operadores of ['+-', '*/']) {
            const partes = this.separarOperadorExterno(t, operadores);
            if (!partes) continue;
            const [u, op, v] = partes, du = derivar(u), dv = derivar(v);
            if (du === null || dv === null) return null;
            if (op === '+' || op === '-') return `(${du})${op}(${dv})`;
            if (op === '*') return `(${du})*(${v})+(${u})*(${dv})`;
            return `((${du})*(${v})-(${u})*(${dv}))/((${v})^2)`;
        }
        if (t.startsWith('-')) { const d = derivar(t.slice(1)); return d === null ? null : `-(${d})`; }
        const potencia = this.separarOperadorExterno(t, '^');
        if (potencia) {
            const [u, , v] = potencia, du = derivar(u), dv = derivar(v);
            if (u === 'e' && dv !== null) return `e^(${v})*(${dv})`;
            const n = Number(this.retirarParentesesExternos(v));
            if (Number.isFinite(n) && du !== null) return n === 0 ? '0' : `${n}*(${u})^(${n - 1})*(${du})`;
            return null;
        }
        const chamada = t.match(/^(sen|sin|cos|ln|sqrt)\((.*)\)$/);
        if (chamada) {
            const [, nome, u] = chamada, du = derivar(u);
            if (du === null) return null;
            if (nome === 'sen' || nome === 'sin') return `cos(${u})*(${du})`;
            if (nome === 'cos') return `-sen(${u})*(${du})`;
            if (nome === 'ln') return `(${du})/(${u})`;
            return `(${du})/(2*sqrt(${u}))`;
        }
        return null;
    },

    analisarDerivadaExpressao(expressaoBruta) {
        const limpo = String(expressaoBruta || '').trim().replace(/^f\(x\)\s*=\s*/i, '');
        const norm = limpo.replace(/\s+/g, '');
        const fn = this.compilarFuncao(limpo);

        // Derivadas laterais para detectar pontos de quina (ex: |x| em x = 0)
        const dfEsq = (x) => {
            const h = 1e-5;
            return (fn(x) - fn(x - h)) / h;
        };
        const dfDir = (x) => {
            const h = 1e-5;
            return (fn(x + h) - fn(x)) / h;
        };
        const ehDerivavelNoPonto = (x) => {
            const e = dfEsq(x);
            const d = dfDir(x);
            if (!(Number.isFinite(e) && Number.isFinite(d) && Math.abs(d - e) < 1e-3 * Math.max(1, Math.abs(d), Math.abs(e)))) return false;
            // Tangente vertical (∛x em 0): o quociente cresce sem limite quando h diminui.
            const grosso = (fn(x + 1e-3) - fn(x - 1e-3)) / 2e-3;
            return !(Math.abs(d) > 100 && Math.abs(d) > 3 * Math.abs(grosso));
        };

        // Derivadas numéricas de alta precisão (Diferenças Finitas Centrais de 4ª Ordem)
        const df1 = (x) => {
            if (!ehDerivavelNoPonto(x)) return NaN;
            const h = 1e-4;
            return (-fn(x + 2 * h) + 8 * fn(x + h) - 8 * fn(x - h) + fn(x - 2 * h)) / (12 * h);
        };
        const df2 = (x) => {
            if (!ehDerivavelNoPonto(x)) return NaN;
            // f″ exige f′ derivável: x·|x| tem f′ = 2|x|, com quina em 0.
            const hh = 1e-3, d0 = df1(x), dE = (d0 - df1(x - hh)) / hh, dD = (df1(x + hh) - d0) / hh;
            if (!Number.isFinite(dE) || !Number.isFinite(dD) || Math.abs(dD - dE) > 0.05 * Math.max(1, Math.abs(dE), Math.abs(dD))) return NaN;
            const h = 1e-3;
            return (fn(x + h) - 2 * fn(x) + fn(x - h)) / (h * h);
        };

        const normalizada = this.normalizarElementar(limpo);
        // Regras detectadas dinamicamente
        const regras = [];
        if (/[·*]/.test(norm) && /x.*[a-zA-Z]/.test(norm)) {
            regras.push({ titulo: 'Regra do Produto', math: '(u · v)′ = u′ · v + u · v′' });
        }
        if (/\//.test(norm)) {
            regras.push({ titulo: 'Regra do Quociente', math: '(u / v)′ = (u′·v − u·v′) / v²' });
        }
        if (/[\^²³⁴]/.test(norm) || /\bx\b/.test(norm)) {
            regras.push({ titulo: 'Regra da Potência', math: '(xⁿ)′ = n · xⁿ⁻¹' });
        }
        if (/sen|sin|cos|tg|tan/i.test(norm)) {
            regras.push({ titulo: 'Derivada Trigonométrica', math: '(sen x)′ = cos x  •  (cos x)′ = −sen x' });
        }
        if (/ln|log|e\^/i.test(norm)) {
            regras.push({ titulo: 'Derivada Exponencial / Logarítmica', math: '(eˣ)′ = eˣ  •  (ln x)′ = 1/x' });
        }
        if (this.separarOperadorExterno(normalizada, '+-')) regras.push({ titulo: 'Regra da Soma / Subtração', math: '(u ± v)′ = u′ ± v′' });
        if (/(sen|sin|cos|ln|sqrt)\((?!x\))/.test(normalizada) || /\)\^/.test(normalizada)) regras.push({ titulo: 'Regra da Cadeia', math: '(f(g(x)))′ = f′(g(x)) · g′(x)' });
        if (regras.length === 0) {
            regras.push({ titulo: 'Regra da Constante / Linearidade', math: '(c)′ = 0  •  (ax + b)′ = a' });
        }

        // Expressão simbólica conhecida para os casos clássicos ou notação geral
        let simb1 = `d/dx [${limpo}]`;
        let simb2 = `d²/dx² [${limpo}]`;
        if (norm === 'x³·sen(x)' || norm === 'x^3*sen(x)' || norm === 'x^3·sen(x)') {
            simb1 = '3x²sen(x) + x³cos(x)';
            simb2 = '(6x − x³)sen(x) + 6x²cos(x)';
        } else if (norm === 'x²-4x-5' || norm === 'x²−4x−5' || norm === 'x^2-4x-5') {
            simb1 = '2x − 4';
            simb2 = '2';
        } else if (norm === 'x³-3x' || norm === 'x^3-3x') {
            simb1 = '3x² − 3';
            simb2 = '6x';
        } else if (norm === 'sen(x)') {
            simb1 = 'cos(x)';
            simb2 = '−sen(x)';
        } else if (norm === 'cos(x)') {
            simb1 = '−sen(x)';
            simb2 = '−cos(x)';
        } else if (norm === 'e^x' || norm === 'eˣ') {
            simb1 = 'eˣ';
            simb2 = 'eˣ';
        } else if (norm === '|x|' || norm === 'abs(x)') {
            simb1 = 'x/|x| (não derivável em x = 0)';
            simb2 = '0 (para x ≠ 0)';
        }

        const curada = !simb1.startsWith('d/dx');
        const arvore = this._dArvore(limpo, fn);
        let dfSimbolica = null, df2Simbolica = null;
        if (arvore) {
            const usadas = new Set();
            const d1 = this._dSimp(this._dDerivar(arvore, usadas));
            const d2 = this._dSimp(this._dDerivar(d1, new Set()));
            const f1 = x => this._eqAvaliar(d1, x);
            // A derivada simbólica só é exibida se coincidir com a numérica em pontos de teste.
            const confere = (g, ref) => {
                let comparados = 0;
                for (const x of [-2.3, -0.7, 0.4, 1.3, 2.9]) {
                    const a = g(x), b = ref(x);
                    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
                    comparados++;
                    if (Math.abs(a - b) > 1e-4 * Math.max(1, Math.abs(b))) return false;
                }
                return comparados > 0;
            };
            if (confere(f1, df1)) {
                dfSimbolica = f1;
                if (!curada) simb1 = this._dImprimir(d1);
                if (confere(x => this._eqAvaliar(d2, x), df2)) {
                    df2Simbolica = x => this._eqAvaliar(d2, x);
                    if (!curada) simb2 = this._dImprimir(d2);
                }
                regras.length = 0;
                regras.push(...this._dRegras(usadas));
            }
        }
        if (!dfSimbolica) {
            const simbolica = this.derivarElementar(limpo);
            const segunda = simbolica === null ? null : this.derivarElementar(simbolica);
            if (simbolica !== null && !curada) simb1 = simbolica;
            if (segunda !== null && !curada) simb2 = segunda;
            dfSimbolica = simbolica === null ? null : this.compilarFuncao(simbolica);
        }
        return { fn, df1, df2, dfSimbolica, df2Simbolica, dfEsq, dfDir, ehDerivavelNoPonto, simb1, simb2, regras, expressaoLimpa: limpo };
    },

    /** Árvore da expressão, aceita só se coincidir com a função compilada (mesma leitura). */
    _dArvore(texto, fn) {
        let arvore;
        try { arvore = this._eqParse(this._separarNomes(String(texto).replace(/\bsqrt\b/g, '√'))); } catch (e) { return null; }
        let comparados = 0;
        for (const x of [-2.3, -0.7, 0.4, 1.3, 2.9]) {
            const a = this._eqAvaliar(arvore, x), b = fn(x);
            if (Number.isFinite(a) !== Number.isFinite(b)) return null;
            if (!Number.isFinite(a)) continue;
            comparados++;
            if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) return null;
        }
        return comparados ? arvore : null;
    },

    /** Derivada da árvore em relação a x; anota em `regras` cada regra aplicada. */
    _dDerivar(n, regras) {
        const D = m => this._dDerivar(m, regras), N = v => ({ t: 'n', v }), temX = m => this._eqTemX(m);
        const op = (t, a, b) => ({ t, a, b }), f = (nome, a) => ({ t: 'f', n: nome, a });
        if (!temX(n)) { if (n.t !== 'n' && n.t !== 'c') regras.add('constante'); else regras.add('constante'); return N(0); }
        const cadeia = (u, externa) => { if (u.t !== 'x') regras.add('cadeia'); return op('*', externa, D(u)); };
        switch (n.t) {
            case 'x': return N(1);
            case '+': case '-': regras.add('soma'); return op(n.t, D(n.a), D(n.b));
            case 'neg': return { t: 'neg', a: D(n.a) };
            case '*':
                if (!temX(n.a)) { regras.add('constante'); return op('*', n.a, D(n.b)); }
                if (!temX(n.b)) { regras.add('constante'); return op('*', n.b, D(n.a)); }
                regras.add('produto'); return op('+', op('*', D(n.a), n.b), op('*', n.a, D(n.b)));
            case '/':
                if (!temX(n.b)) { regras.add('constante'); return op('/', D(n.a), n.b); }
                regras.add('quociente');
                return op('/', op('-', op('*', D(n.a), n.b), op('*', n.a, D(n.b))), op('^', n.b, N(2)));
            case '^': {
                const [u, v] = [n.a, n.b];
                if (!temX(v)) { regras.add('potencia'); return cadeia(u, op('*', v, op('^', u, op('-', v, N(1))))); }
                if (!temX(u)) {
                    regras.add('exponencial');
                    const lnA = u.t === 'c' && u.n === 'e' ? null : f('ln', u);
                    return cadeia(v, lnA ? op('*', n, lnA) : n);
                }
                regras.add('logaritmica-derivacao');
                return op('*', n, op('+', op('*', D(v), f('ln', u)), op('/', op('*', v, D(u)), u)));
            }
            case 'f': {
                const u = n.a;
                switch (n.n) {
                    case 'sen': regras.add('trig'); return cadeia(u, f('cos', u));
                    case 'cos': regras.add('trig'); return cadeia(u, { t: 'neg', a: f('sen', u) });
                    case 'tg': regras.add('trig'); return cadeia(u, op('/', N(1), op('^', f('cos', u), N(2))));
                    case 'ln': regras.add('log'); return cadeia(u, op('/', N(1), u));
                    case 'log': regras.add('log'); return cadeia(u, op('/', N(1), op('*', u, f('ln', N(n.base || 10)))));
                    case 'sqrt': regras.add('raiz'); return cadeia(u, op('/', N(1), op('*', N(2), f('sqrt', u))));
                    case 'abs': regras.add('modulo'); return cadeia(u, op('/', u, f('abs', u)));
                    case 'arcsen': regras.add('inversa'); return cadeia(u, op('/', N(1), f('sqrt', op('-', N(1), op('^', u, N(2))))));
                    case 'arccos': regras.add('inversa'); return cadeia(u, { t: 'neg', a: op('/', N(1), f('sqrt', op('-', N(1), op('^', u, N(2))))) });
                    case 'arctg': regras.add('inversa'); return cadeia(u, op('/', N(1), op('+', N(1), op('^', u, N(2)))));
                    default: throw new Error('função sem regra');
                }
            }
            default: throw new Error('nó sem regra');
        }
    },

    /** Número como nó: inteiro, fração p/q (q ≤ 1000) ou decimal. */
    _dNumNo(v) {
        if (Math.abs(v - Math.round(v)) < 1e-12) return { t: 'n', v: Math.round(v) || 0 };
        const f = this._dFracao(v);
        if (f) return { t: '/', a: { t: 'n', v: f[0] }, b: { t: 'n', v: f[1] } };
        return { t: 'n', v };
    },

    /** v = p/q com q ≤ 1000, ou null. */
    _dFracao(v) {
        for (let q = 2; q <= 1000; q++) {
            const p = Math.round(v * q);
            if (Math.abs(v - p / q) < 1e-10 * Math.max(1, Math.abs(v))) { const d = this._mdc(Math.abs(p), q); return [p / d, q / d]; }
        }
        return null;
    },

    /** Só números e operações: o valor pode ser calculado já. */
    _dSoNumeros(n) {
        if (n.t === 'n') return true;
        if (['+', '-', '*', '/', '^'].includes(n.t)) return this._dSoNumeros(n.a) && this._dSoNumeros(n.b);
        if (n.t === 'neg') return this._dSoNumeros(n.a);
        return false;
    },

    /** Coeficiente numérico e o resto: 3·x² → [3, x²]; −sen x → [−1, sen x]; 2/3 → [0,666…, null]. */
    _dCoef(n) {
        if (this._dSoNumeros(n)) return [this._eqAvaliar(n, 0), null];
        if (n.t === 'neg') { const [k, r] = this._dCoef(n.a); return [-k, r]; }
        if (n.t === '*' && this._dSoNumeros(n.a)) { const [k, r] = this._dCoef(n.b); return [k * this._eqAvaliar(n.a, 0), r]; }
        return [1, n];
    },

    _dComCoef(k, r) {
        if (r === null) return this._dNumNo(k);
        if (Math.abs(k - 1) < 1e-12) return r;
        if (Math.abs(k + 1) < 1e-12) return { t: 'neg', a: r };
        if (k < 0) return { t: 'neg', a: { t: '*', a: this._dNumNo(-k), b: r } };
        return { t: '*', a: this._dNumNo(k), b: r };
    },

    /** Simplificação algébrica: neutros, termos e fatores semelhantes, coeficientes à frente, frações nos expoentes. */
    _dSimp(n) {
        if (!n || !n.t) return n;
        if (this._dSoNumeros(n)) { const v = this._eqAvaliar(n, 0); return Number.isFinite(v) ? this._dNumNo(v) : n; }
        const S = m => this._dSimp(m), N = v => this._dNumNo(v), chave = m => JSON.stringify(m);
        const a = n.a ? S(n.a) : n.a, b = n.b ? S(n.b) : n.b;
        switch (n.t) {
            case 'neg': {
                const [k, r] = this._dCoef(a);
                return this._dComCoef(-k, r);
            }
            case '+': case '-': {
                // Soma de termos k·r com r igual somados: x + 1 + x → 2x + 1.
                const termos = [];
                const coletar = (m, sinal) => {
                    if (m.t === '+') { coletar(m.a, sinal); coletar(m.b, sinal); return; }
                    if (m.t === '-') { coletar(m.a, sinal); coletar(m.b, -sinal); return; }
                    const [k, r] = this._dCoef(m);
                    const c = r === null ? '#' : chave(r), achado = termos.find(t => t.c === c);
                    if (achado) achado.k += sinal * k; else termos.push({ c, k: sinal * k, r });
                };
                coletar(a, 1); coletar(b, n.t === '+' ? 1 : -1);
                const vivos = termos.filter(t => Math.abs(t.k) > 1e-12);
                vivos.sort((p, q) => (p.r === null) - (q.r === null));
                if (!vivos.length) return N(0);
                let res = this._dComCoef(vivos[0].k, vivos[0].r);
                for (const t of vivos.slice(1)) {
                    const termo = this._dComCoef(Math.abs(t.k), t.r);
                    res = { t: t.k < 0 ? '-' : '+', a: res, b: termo };
                }
                // Soma polinomial: expande e reúne (2x(x + 2) − x² − 1 → x² + 4x − 1).
                const rac = this._eqRacional(res);
                if (rac && rac.D.length === 1 && rac.N.length <= 9 && rac.N.every(c => Number.isFinite(c) && (Number.isInteger(c) || this._dFracao(c)))) {
                    const d0 = rac.D[0], coefs = rac.N.map(c => c / d0);
                    let poli = null;
                    for (let i = coefs.length - 1; i >= 0; i--) {
                        const c = coefs[i];
                        if (Math.abs(c) < 1e-12) continue;
                        const pot = i === 0 ? null : i === 1 ? { t: 'x' } : { t: '^', a: { t: 'x' }, b: N(i) };
                        if (!poli) { poli = this._dComCoef(c, pot); continue; }
                        poli = { t: c < 0 ? '-' : '+', a: poli, b: this._dComCoef(Math.abs(c), pot) };
                    }
                    return poli || N(0);
                }
                return res;
            }
            case '*': case '/': {
                // Produto e quociente: coeficiente racional à frente, potências de mesma base
                // somadas e canceladas entre numerador e denominador (2x/x⁴ → 2/x³).
                let coef = 1;
                const fatores = [];
                const coletar = (m, sinal) => {
                    if (m.t === '*') { coletar(m.a, sinal); coletar(m.b, sinal); return; }
                    if (m.t === '/') { coletar(m.a, sinal); coletar(m.b, -sinal); return; }
                    const [k, r] = this._dCoef(m);
                    coef *= sinal > 0 ? k : 1 / k;
                    if (r === null) return;
                    if (r.t === '*' || r.t === '/') { coletar(r, sinal); return; }
                    const base = r.t === '^' && this._dSoNumeros(r.b) ? r.a : r;
                    const exp = (r.t === '^' && this._dSoNumeros(r.b) ? this._eqAvaliar(r.b, 0) : 1) * sinal;
                    const c = chave(base), achado = fatores.find(f => f.c === c);
                    if (achado) achado.e += exp; else fatores.push({ c, base, e: exp });
                };
                coletar(a, 1); coletar(b, n.t === '*' ? 1 : -1);
                if (coef === 0 || !Number.isFinite(coef)) return coef === 0 ? N(0) : n;
                const vivos = fatores.filter(f => Math.abs(f.e) > 1e-12);
                const soma = f => f.base.t === '+' || f.base.t === '-';
                vivos.sort((p, q) => (q.base.t === 'x') - (p.base.t === 'x') || soma(p) - soma(q) || (p.c < q.c ? -1 : p.c > q.c ? 1 : 0));
                const monta = (lista) => {
                    let res = null;
                    for (const f of lista) {
                        const no = Math.abs(Math.abs(f.e) - 1) < 1e-12 ? f.base : S({ t: '^', a: f.base, b: N(Math.abs(f.e)) });
                        res = res ? { t: '*', a: res, b: no } : no;
                    }
                    return res;
                };
                const cima = monta(vivos.filter(f => f.e > 0)), baixo = monta(vivos.filter(f => f.e < 0));
                const fr = this._dFracao(Math.abs(coef)) || [Math.abs(coef), 1];
                const sinalNeg = coef < 0;
                if (!baixo && fr[1] === 1) return this._dComCoef(coef, cima);
                const numerador = this._dComCoef(fr[0], cima), denominador = this._dComCoef(fr[1], baixo);
                const q = { t: '/', a: numerador, b: denominador };
                return sinalNeg ? { t: 'neg', a: q } : q;
            }
            case '^': {
                if (this._dSoNumeros(b)) {
                    const e = this._eqAvaliar(b, 0);
                    if (e === 0) return N(1);
                    if (e === 1) return a;
                    if (a.t === 'f' && a.n === 'sqrt' && e === 2) return a.a;
                    if (a.t === '^' && this._dSoNumeros(a.b)) return S({ t: '^', a: a.a, b: N(e * this._eqAvaliar(a.b, 0)) });
                    if ((a.t === '*' || a.t === '/') && Number.isInteger(e)) return S({ t: a.t, a: { t: '^', a: a.a, b: N(e) }, b: { t: '^', a: a.b, b: N(e) } });
                    return { t: '^', a, b: N(e) };
                }
                return { t: '^', a, b };
            }
            case 'f': return { ...n, a };
            default: return n;
        }
    },

    /** Árvore da derivada → texto de livro: 2x·eˣ², 1/(x + 1)², cos²(x), x^(2/3). */
    _dImprimir(n) {
        const imp = m => this._dImprimir(m);
        const soma = m => m.t === '+' || m.t === '-';
        const atomico = m => m.t === 'x' || m.t === 'c' || (m.t === 'n' && m.v >= 0) || (m.t === 'f');
        const sup = v => String(v).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
        switch (n.t) {
            case 'n': return this._eqNum(n.v);
            case 'x': return 'x';
            case 'c': return n.n;
            case '+': return `${imp(n.a)} + ${imp(n.b)}`;
            case '-': return `${imp(n.a)} − ${soma(n.b) ? `(${imp(n.b)})` : imp(n.b)}`;
            case 'neg': return `−${soma(n.a) ? `(${imp(n.a)})` : imp(n.a)}`;
            case '*': {
                const dir = soma(n.b) || n.b.t === 'neg' || n.b.t === '/' ? `(${imp(n.b)})` : imp(n.b);
                if (n.a.t === 'n') return `${this._eqNum(n.a.v)}${/^[\d]/.test(dir) ? '·' : ''}${dir}`;
                if (n.a.t === '/' && n.a.a.t === 'n' && n.a.b.t === 'n') return `(${imp(n.a)})${dir}`;
                const esq = soma(n.a) || n.a.t === 'neg' || n.a.t === '/' ? `(${imp(n.a)})` : imp(n.a);
                return `${esq}·${dir}`;
            }
            case '/': {
                const cima = soma(n.a) || n.a.t === 'neg' ? `(${imp(n.a)})` : imp(n.a);
                const baixo = atomico(n.b) || n.b.t === '^' ? imp(n.b) : `(${imp(n.b)})`;
                return `${cima}/${baixo}`;
            }
            case '^': {
                const e = n.b.t === 'n' && Number.isInteger(n.b.v) ? n.b.v : null;
                if (n.a.t === 'f' && ['sen', 'cos', 'tg', 'ln'].includes(n.a.n) && e !== null && e > 1) return `${n.a.n}${sup(e)}(${imp(n.a.a)})`;
                const base = n.a.t === 'x' || n.a.t === 'c' || (n.a.t === 'n' && n.a.v >= 0) || (n.a.t === 'f' && (n.a.n === 'abs')) ? imp(n.a) : `(${imp(n.a)})`;
                if (e !== null) return base + sup(e);
                return `${base}^${n.b.t === 'x' || n.b.t === 'c' || n.b.t === 'n' ? imp(n.b) : `(${imp(n.b)})`}`;
            }
            case 'f': return this._eqImprimir(n);
            default: return '?';
        }
    },

    _dRegras(usadas) {
        const catalogo = [
            ['constante', 'Regra da Constante e do Múltiplo', '(c)′ = 0  •  (c·u)′ = c·u′'],
            ['soma', 'Regra da Soma / Subtração', '(u ± v)′ = u′ ± v′'],
            ['potencia', 'Regra da Potência', '(xⁿ)′ = n · xⁿ⁻¹'],
            ['produto', 'Regra do Produto', '(u · v)′ = u′ · v + u · v′'],
            ['quociente', 'Regra do Quociente', '(u / v)′ = (u′·v − u·v′) / v²'],
            ['cadeia', 'Regra da Cadeia', '(f(g(x)))′ = f′(g(x)) · g′(x)'],
            ['exponencial', 'Derivada Exponencial', '(eˣ)′ = eˣ  •  (aˣ)′ = aˣ · ln a'],
            ['log', 'Derivada Logarítmica', '(ln x)′ = 1/x  •  (log_b x)′ = 1/(x · ln b)'],
            ['logaritmica-derivacao', 'Derivação Logarítmica', '(u^v)′ = u^v · (v′ · ln u + v · u′/u)'],
            ['trig', 'Derivada Trigonométrica', '(sen x)′ = cos x  •  (cos x)′ = −sen x  •  (tg x)′ = 1/cos² x'],
            ['raiz', 'Derivada da Raiz', '(√x)′ = 1/(2√x)'],
            ['modulo', 'Derivada do Módulo', '(|x|)′ = x/|x|, para x ≠ 0'],
            ['inversa', 'Derivada de Função Trigonométrica Inversa', '(arctg x)′ = 1/(1 + x²)  •  (arcsen x)′ = 1/√(1 − x²)']
        ];
        const lista = catalogo.filter(([k]) => usadas.has(k) && (k !== 'constante' || usadas.size === 1)).map(([, titulo, math]) => ({ titulo, math }));
        return lista.length ? lista : [{ titulo: 'Regra da Constante / Linearidade', math: '(c)′ = 0  •  (ax + b)′ = a' }];
    },

    /**
     * Analisa qualquer limite lim(x->a) f(x) digitado pelo usuário, incluindo
     * limites no infinito (x -> oo ou x -> -oo), limites laterais e inexistência.
     */
    /**
     * Oscilação perto do ponto: amostras t₁, t₂, … cada vez mais próximas do ponto
     * (ou maiores, no infinito). Com 6 ou mais trocas de sinal, a função oscila; se a
     * envoltória max|f| encolhe para zero, o limite é 0 (x·sen(1/x), sen(x)/√x);
     * senão o limite não existe (sen(1/x), x·sen x, sen(1/x)/x). Uma raiz isolada
     * perto do ponto dá só uma troca de sinal e não é confundida com oscilação.
     */
    _oscilacao(fn, ts) {
        const ys = ts.map(t => fn(t)).filter(Number.isFinite);
        if (ys.length < ts.length * 0.8) return null;
        let trocas = 0, ant = 0;
        for (const y of ys) { const sg = Math.sign(y); if (sg && ant && sg !== ant) trocas++; if (sg) ant = sg; }
        if (trocas < 6) return null;
        const q = Math.floor(ys.length / 4);
        const env = [0, 1, 2, 3].map(i => Math.max(...ys.slice(i * q, (i + 1) * q).map(Math.abs)));
        const encolhe = env.every((v, i) => i === 0 || v < env[i - 1]) && env[3] < 0.05 * env[0];
        return { tendeZero: encolhe };
    },

    /** Pontos t que se aproximam do alvo: a ± 10⁻ᵏ (k de 2 a 6) ou ±10ᵏ (k de 2 a 6), 40 por década, com deslocamento irracional. */
    _amostrasAproximacao(a, lado, infinito = false) {
        const ts = [];
        for (let i = 0; i < 160; i++) {
            const k = 2 + i / 40 + 0.0137;
            ts.push(infinito ? lado * 10 ** k : a + lado * 10 ** -k);
        }
        return ts;
    },

    calcularLimiteGeral(exprStr, pontoStr) {
        const limpo = String(exprStr || '').trim();
        const fn = this.compilarFuncao(limpo);
        const pNorm = String(pontoStr || '0').trim().toLowerCase().replace(',', '.').replace(/[−–]/g, '-').replace(/\s+/g, '');

        // Caso 1: Limite no infinito (+∞ ou −∞)
        if (pNorm === 'oo' || pNorm === '+oo' || pNorm === 'inf' || pNorm === '+inf' || pNorm === '∞' || pNorm === '+∞' || pNorm === '-oo' || pNorm === '-inf' || pNorm === '-∞' || pNorm === '−∞') {
            const sinalInf = pNorm.startsWith('-') || pNorm.startsWith('−') ? -1 : 1;
            const rotuloInf = sinalInf > 0 ? '+∞' : '−∞';
            // f(10⁴) não é o limite: 1/x daria 0,0001. Amostra-se até 10⁶ e aplica-se a
            // extrapolação de Richardson em t = 1/x (erro de 1ª ordem cancelado).
            const xs = [1e2, 1e3, 1e4, 1e5, 1e6].map(v => v * sinalInf);
            const ys = xs.map(x => fn(x));
            const ultimo = ys[4];
            const oscInf = this._oscilacao(fn, this._amostrasAproximacao(0, sinalInf, true));
            let explode = !oscInf && !Number.isNaN(ultimo) && (!Number.isFinite(ultimo) || (Math.abs(ultimo) > 1e5 && Math.abs(ultimo) > 5 * Math.abs(ys[2])));
            let { valor: valFinal, convergiu } = oscInf ? (oscInf.tendeZero ? { valor: 0, convergiu: true } : { valor: NaN, convergiu: false })
                : explode || !ys.every(Number.isFinite) ? { valor: ultimo, convergiu: false } : this.extrapolarLimite(ys);
            let oscilaInf = Boolean(oscInf && !oscInf.tendeZero);
            if (!explode && !convergiu && !oscilaInf) {
                // Crescimento lento (ln x, √x) ou oscilação (sen x): analisa f(±10ᵏ), k = 1…8.
                const seq = this.classificarSequencia([1, 2, 3, 4, 5, 6, 7, 8].map(k => fn(sinalInf * 10 ** k)));
                if (seq.tipo === 'valor') { valFinal = seq.valor; convergiu = true; }
                else if (seq.tipo === '+inf' || seq.tipo === '-inf') { explode = true; valFinal = seq.tipo === '+inf' ? Infinity : -Infinity; }
                else if (seq.tipo === 'oscila') oscilaInf = true;
            }
            const existe = !explode && convergiu;
            const resInf = oscilaInf ? 'Não existe (oscila)' : Number.isNaN(valFinal) ? 'Indefinido no domínio real' : explode ? (valFinal > 0 ? '+∞' : '−∞')
                : existe ? this.fmt(valFinal, 4) : 'Não confirmado (sem estabilização)';

            return {
                rotulo: `lim(x→${rotuloInf}) ${limpo}`,
                funcao: limpo,
                ponto: rotuloInf,
                aNum: sinalInf * 10,
                fn,
                resEsquerda: resInf,
                resDireita: resInf,
                resBilateral: resInf,
                existe,
                continuidade: existe ? `Assíntota horizontal em y = ${resInf}` : explode ? `Diverge para ${resInf} quando x → ${rotuloInf}` : oscilaInf ? `Oscila sem se aproximar de um valor quando x → ${rotuloInf}` : 'Comportamento não confirmado pela amostragem',
                detalheCont: existe
                    ? `Quando x ${sinalInf > 0 ? 'cresce' : 'decresce'} ilimitadamente (${rotuloInf}), f(x) se aproxima de ${resInf}.`
                    : oscilaInf ? `f(x) continua oscilando quando x → ${rotuloInf}, então o limite não existe.`
                    : explode ? `f(x) ${valFinal > 0 ? 'cresce' : 'decresce'} sem limitação quando x → ${rotuloInf}.`
                    : 'A amostragem até 10⁸ não estabilizou. Confira o comportamento pelo gráfico.',
                tabela: [10, 100, 1000].map(v => {
                    const xVal = v * sinalInf;
                    const yVal = fn(xVal);
                    return {
                        xEsq: String(xVal),
                        fEsq: this.fmtResultado(yVal, 4),
                        xDir: String(xVal * 10),
                        fDir: this.fmtResultado(fn(xVal * 10), 4)
                    };
                }),
                passos: [
                    { titulo: `1. Avaliar para valores grandes de x (${rotuloInf})`, math: `f(${xs[1]}) ≈ ${this.fmt(ys[1], 4)} | f(${xs[2]}) ≈ ${this.fmt(ys[2], 4)}` },
                    { titulo: '2. Comportamento assintótico no infinito', math: `lim(x→${rotuloInf}) f(x) = ${resInf}` }
                ],
                grafico: {
                    janela: { xMin: sinalInf > 0 ? -2 : -25, xMax: sinalInf > 0 ? 25 : 2, yMin: -6, yMax: 6 },
                    curvas: [{ rotulo: `f(x) = ${limpo}`, cor: '#22C55E', fn }],
                    assintotas: existe ? [{ tipo: 'horizontal', valor: valFinal, cor: '#3B82F6', rotulo: `y = ${resInf}` }] : [],
                    marcadores: []
                }
            };
        }

        let a = Number(pNorm);
        if (!Number.isFinite(a) && pNorm) {
            const r = this.avaliarCientifica(pNorm, 'rad', 'decimal');
            if (!r.erro && !r.vazio && Number.isFinite(r.valor)) a = r.valor;
        }
        if (!Number.isFinite(a)) {
            return { rotulo: 'Entrada inválida', funcao: limpo, ponto: pontoStr, aNum: 0, fn: () => NaN,
                existe: false, resEsquerda: 'Indefinido', resDireita: 'Indefinido', resBilateral: 'Ponto inválido',
                continuidade: 'Informe um número (ex.: 2, −1, π/2) ou infinito (oo).', detalheCont: 'O ponto informado não é um número real.',
                tabela: [], passos: [], grafico: { curvas: [], marcadores: [], janela: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 } } };
        }

        const deltas = [0.1, 0.01, 0.001, 0.0001];
        const aproxsEsq = deltas.map(d => fn(a - d));
        const aproxsDir = deltas.map(d => fn(a + d));

        // Detecta explosão assintótica: valor muito alto E crescendo rapidamente à medida que delta diminui
        let explodeEsq = !Number.isNaN(aproxsEsq[3]) && (!Number.isFinite(aproxsEsq[3]) || (Math.abs(aproxsEsq[3]) > 500 && Math.abs(aproxsEsq[3]) > Math.abs(aproxsEsq[1]) * 5));
        let explodeDir = !Number.isNaN(aproxsDir[3]) && (!Number.isFinite(aproxsDir[3]) || (Math.abs(aproxsDir[3]) > 500 && Math.abs(aproxsDir[3]) > Math.abs(aproxsDir[1]) * 5));
        // Lado que oscila sem convergir (sen(1/x) em 0): o limite lateral não existe.
        const oscila = { esq: false, dir: false };
        const oscLado = { esq: this._oscilacao(fn, this._amostrasAproximacao(a, -1)), dir: this._oscilacao(fn, this._amostrasAproximacao(a, 1)) };
        if (oscLado.esq) explodeEsq = false;
        if (oscLado.dir) explodeDir = false;

        // f(a ± 10⁻⁴) não é o limite lateral (x² em 3 daria 8,999 e 9,001). Com f suave,
        // Richardson entre δ = 10⁻³, 10⁻⁴ e 10⁻⁵ remove o erro de 1ª ordem; se as estimativas
        // não concordarem (oscilação, ruído de cancelamento), mantém-se f(a ± 10⁻⁴).
        const lateral = (lado, amostras, explode) => {
            const osc = oscLado[lado < 0 ? 'esq' : 'dir'];
            if (osc) { if (osc.tendeZero) return 0; oscila[lado < 0 ? 'esq' : 'dir'] = true; return NaN; }
            if (explode || !Number.isFinite(amostras[3])) return amostras[3];
            const y5 = fn(a + lado * 1e-5);
            const r1 = (10 * amostras[3] - amostras[2]) / 9;
            const r2 = (10 * y5 - amostras[3]) / 9;
            if (Number.isFinite(r2) && Math.abs(r2 - r1) <= 1e-6 * Math.max(1, Math.abs(r2))) return this.limparLimite(r2);
            // Sem convergência de 1ª ordem: analisa f(a ± 10⁻ᵏ), k = 1…8.
            const seq = this.classificarSequencia([1, 2, 3, 4, 5, 6, 7, 8].map(k => fn(a + lado * 10 ** -k)));
            const chave = lado < 0 ? 'esq' : 'dir';
            if (seq.tipo === 'valor') return seq.valor;
            if (seq.tipo === '+inf' || seq.tipo === '-inf') {
                if (lado < 0) explodeEsq = true; else explodeDir = true;
                return seq.tipo === '+inf' ? Infinity : -Infinity;
            }
            if (seq.tipo === 'oscila') { oscila[chave] = true; return NaN; }
            return amostras[3];
        };
        const valEsq = lateral(-1, aproxsEsq, explodeEsq);
        const valDir = lateral(1, aproxsDir, explodeDir);

        const textoLado = (val, explode, osc) => osc ? 'Não existe (oscila)'
            : Number.isNaN(val) ? 'Indefinido no domínio real' : explode ? (val > 0 ? '+∞' : '−∞') : this.fmt(val, 3);
        let resEsquerda = textoLado(valEsq, explodeEsq, oscila.esq);
        let resDireita = textoLado(valDir, explodeDir, oscila.dir);
        let existe = !explodeEsq && !explodeDir && Number.isFinite(valEsq) && Number.isFinite(valDir) && Math.abs(valEsq - valDir) < 1e-2;
        const infinitoIgual = explodeEsq && explodeDir && (valEsq * valDir > 0);
        const salto = !existe && !explodeEsq && !explodeDir && Number.isFinite(valEsq) && Number.isFinite(valDir);
        let resBilateral = existe
            ? this.fmt((valEsq + valDir) / 2, 3)
            : (infinitoIgual ? `${resEsquerda} (Diverge)` : oscila.esq || oscila.dir ? 'Não existe (oscila)' : 'NÃO EXISTE');

        const fa = fn(a);
        const defNoPonto = Number.isFinite(fa);
        let continuidade = 'Contínua no ponto';
        const foraEsq = Number.isNaN(valEsq) && !oscila.esq, foraDir = Number.isNaN(valDir) && !oscila.dir;
        if (!existe) {
            continuidade = explodeEsq || explodeDir ? `Descontinuidade infinita (Assíntota x = ${this.fmt(a)})`
                : salto ? `Descontinuidade de salto: de ${resEsquerda} para ${resDireita}`
                : foraEsq && foraDir ? `x = ${this.fmt(a)} está fora do domínio: f não está definida perto desse ponto`
                : oscila.esq || oscila.dir ? 'Oscilação: f(x) não se aproxima de um único valor'
                : foraEsq !== foraDir ? `Ponto de fronteira do domínio: só existe o limite lateral ${foraEsq ? 'à direita' : 'à esquerda'}`
                : 'Limite bilateral não confirmado: domínio ou oscilação devem ser analisados';
        } else if (!defNoPonto || Math.abs(fa - (valEsq + valDir) / 2) > 1e-2) {
            continuidade = `Descontinuidade removível (Buraco em (${this.fmt(a)}, ${resBilateral}))`;
        }

        return {
            rotulo: `lim(x→${this.fmt(a)}) ${limpo}`,
            funcao: limpo,
            ponto: this.fmt(a),
            aNum: a,
            fn,
            resEsquerda,
            resDireita,
            resBilateral,
            existe,
            continuidade,
            detalheCont: existe
                ? `Os limites laterais coincidem em ${resBilateral}. ${!defNoPonto ? `Como f(${this.fmt(a)}) é indeterminado, há um buraco removível em (${this.fmt(a)}, ${resBilateral}).` : ''}`
                : oscila.esq || oscila.dir
                ? `Perto de x = ${this.fmt(a)}, f(x) alterna de valor sem se aproximar de nenhum número; por isso o limite não existe.`
                : foraEsq !== foraDir
                ? `f(x) não está definida em ℝ ${foraEsq ? 'à esquerda' : 'à direita'} de x = ${this.fmt(a)}. O limite bilateral exige os dois lados; o lateral ${foraEsq ? `x → ${this.fmt(a)}⁺ vale ${resDireita}` : `x → ${this.fmt(a)}⁻ vale ${resEsquerda}`}.`
                : foraEsq && foraDir
                ? `f(x) não tem valor real perto de x = ${this.fmt(a)}, então não há limite a calcular nesse ponto.`
                : infinitoIgual
                ? `Os dois limites laterais são ${resEsquerda}: f(x) cresce em módulo sem limitação, e x = ${this.fmt(a)} é assíntota vertical. O limite é ${resEsquerda}, que não é um número real.`
                : `Os limites laterais são diferentes: pela esquerda tende a ${resEsquerda} e pela direita tende a ${resDireita}.`,
            tabela: [0.1, 0.01, 0.001].map(d => ({
                xEsq: this.fmt(a - d, 3),
                fEsq: this.fmtResultado(fn(a - d), 3),
                xDir: this.fmt(a + d, 3),
                fDir: this.fmtResultado(fn(a + d), 3)
            })),
            passos: [
                { titulo: `1. Avaliar comportamento à esquerda (x → ${this.fmt(a)}⁻)`, math: oscila.esq ? `f(x) oscila sem convergir quando x → ${this.fmt(a)}⁻` : `f(${this.fmt(a - 0.001, 3)}) ≈ ${this.fmtResultado(fn(a - 0.001), 4)}  ⇒  lim(x→${this.fmt(a)}⁻) f(x) = ${resEsquerda}` },
                { titulo: `2. Avaliar comportamento à direita (x → ${this.fmt(a)}⁺)`, math: oscila.dir ? `f(x) oscila sem convergir quando x → ${this.fmt(a)}⁺` : `f(${this.fmt(a + 0.001, 3)}) ≈ ${this.fmtResultado(fn(a + 0.001), 4)}  ⇒  lim(x→${this.fmt(a)}⁺) f(x) = ${resDireita}` },
                { titulo: '3. Comparação dos limites laterais', math: existe ? `lim_esq = lim_dir = ${resBilateral} (o limite existe)` : infinitoIgual ? `lim_esq = lim_dir = ${resEsquerda} ⇒ o limite é ${resEsquerda} (não é número real)` : `lim_esq (${resEsquerda}) ≠ lim_dir (${resDireita}) ⇒ o limite não existe` }
            ],
            grafico: {
                janela: { xMin: a - 4, xMax: a + 4, yMin: existe ? ((valEsq + valDir) / 2) - 5 : -6, yMax: existe ? ((valEsq + valDir) / 2) + 5 : 6 },
                curvas: [{ rotulo: `f(x) = ${limpo}`, cor: '#22C55E', fn }],
                assintotas: !existe && (explodeEsq || explodeDir) ? [{ tipo: 'vertical', valor: a, cor: '#EF4444', rotulo: `Assíntota x = ${this.fmt(a)}` }] : [],
                marcadores: existe ? [{ x: a, y: (valEsq + valDir) / 2, rotulo: `(${this.fmt(a)}, ${resBilateral})`, cor: '#EF4444', vazado: !defNoPonto, raio: 6.5, projetarEixos: true }] : []
            }
        };
    },

    // Remove o resíduo numérico de uma estimativa de limite (3,0000000002 → 3; 1e-12 → 0).
    /**
     * Classifica a sequência y_k = f(t_k), com t_k → ponto (k = 1…8), quando a
     * extrapolação de 1ª ordem não basta: convergência lenta (√x em 0⁺, xˣ em 0⁺),
     * divergência lenta (ln x em 0⁺ ou em +∞) e oscilação (sen(1/x) em 0).
     * Retorna { tipo: 'valor' | '+inf' | '-inf' | 'oscila' | 'indefinido' | 'incerto', valor }.
     */
    classificarSequencia(ys) {
        const fim = ys.slice(-5);
        if (fim.some(Number.isNaN)) return { tipo: 'indefinido', valor: NaN };
        const ultimo = fim[fim.length - 1];
        if (!Number.isFinite(ultimo)) return { tipo: ultimo > 0 ? '+inf' : '-inf', valor: ultimo };
        if (fim.some(y => !Number.isFinite(y))) return { tipo: 'incerto', valor: ultimo };
        const d = fim.slice(1).map((y, i) => y - fim[i]);
        const escala = Math.max(1, Math.abs(ultimo));
        // Sequência já estável.
        if (d.every(v => Math.abs(v) <= 1e-9 * escala)) return { tipo: 'valor', valor: this.limparLimite(ultimo) };
        const mesmoSinal = d.every(v => Math.sign(v) === Math.sign(d[0]) && v !== 0);
        const razoes = d.slice(1).map((v, i) => Math.abs(v) / Math.abs(d[i]));
        // Divergência: passos de mesmo sinal que não encolhem e |f| crescente.
        const crescente = fim.slice(1).every((y, i) => Math.abs(y) >= Math.abs(fim[i]));
        if (mesmoSinal && crescente && razoes.every(q => q >= 0.9)) {
            return { tipo: Math.sign(d[0]) > 0 ? '+inf' : '-inf', valor: ultimo };
        }
        // Convergência geométrica: os passos encolhem a uma razão estável < 1 (Aitken Δ²).
        if (razoes.every(q => q < 0.8)) {
            const aitken = i => {
                const den = fim[i + 2] - 2 * fim[i + 1] + fim[i];
                return den === 0 ? fim[i + 2] : fim[i + 2] - (fim[i + 2] - fim[i + 1]) ** 2 / den;
            };
            const l1 = aitken(fim.length - 4), l2 = aitken(fim.length - 3);
            const tol = 1e-4 * Math.max(1, Math.abs(l2));
            if (Number.isFinite(l2) && Math.abs(l2 - l1) <= tol) {
                return { tipo: 'valor', valor: Math.abs(l2) < 1e-6 ? 0 : Number(l2.toPrecision(7)) };
            }
        }
        // Oscilação: passos que trocam de sinal sem encolher.
        const trocas = d.slice(1).filter((v, i) => Math.sign(v) !== Math.sign(d[i])).length;
        if (trocas >= 2 && Math.abs(d[d.length - 1]) > 1e-3 * escala) return { tipo: 'oscila', valor: NaN };
        return { tipo: 'incerto', valor: ultimo };
    },

    limparLimite(valor) {
        const limpo = Number(valor.toPrecision(10));
        return Math.abs(limpo) < 1e-9 ? 0 : limpo;
    },

    /**
     * Estima lim f(x) para x → ±∞ a partir de f(10²), …, f(10⁶).
     * 1) Richardson em t = 1/x: R = (10·f(10x) − f(x))/9 cancela o termo c/x.
     * 2) Decaimento a zero (c/√x): |f| cai a cada década e já é pequeno.
     * 3) Estabilização simples dos valores amostrados.
     */
    extrapolarLimite(ys) {
        const r = ys.slice(1).map((y, i) => (10 * y - ys[i]) / 9);
        const [rAnterior, rFinal] = r.slice(-2);
        if (Math.abs(rFinal - rAnterior) <= 1e-6 * Math.max(1, Math.abs(rFinal))) {
            return { valor: this.limparLimite(rFinal), convergiu: true };
        }
        const decai = ys.slice(2).every((y, i) => Math.abs(y) <= Math.abs(ys[i + 1]) / 2);
        if (decai && Math.abs(ys[4]) < 1e-2) return { valor: 0, convergiu: true };
        return { valor: ys[4], convergiu: Math.abs(ys[4] - ys[3]) < 1e-2 * Math.max(1, Math.abs(ys[4])) };
    },

    /**
     * Calcula todas as propriedades em tempo real da Função Quadrática f(x) = ax² + bx + c
     * a partir dos sliders (a, b, c). Trata Δ > 0, Δ = 0, Δ < 0 e a = 0!
     */
    calcularQuadratica(a, b, c) {
        // Até 4 casas; valores pequenos mantêm 3 algarismos significativos (fmt não zera 0,0025).
        const fmt = (v) => this.fmt(v, 4);
        // Par ordenado e intervalo: ";" separa quando há vírgula decimal (V(1,5; −250)).
        const par = (x, y) => { const p = fmt(x), q = fmt(y); return `${p}${p.includes(',') || q.includes(',') ? ';' : ','} ${q}`; };

        // Formata a expressão algébrica f(x) = ax² + bx + c
        const montarExpressao = () => {
            if (a === 0) {
                if (b === 0) return `f(x) = ${fmt(c)}`;
                const sC = c === 0 ? '' : c > 0 ? ` + ${fmt(c)}` : ` − ${fmt(Math.abs(c))}`;
                const sB = b === 1 ? 'x' : b === -1 ? '−x' : `${fmt(b)}x`;
                return `f(x) = ${sB}${sC}`;
            }
            const sA = a === 1 ? 'x²' : a === -1 ? '−x²' : `${fmt(a)}x²`;
            const sB = b === 0 ? '' : b > 0 ? ` + ${b === 1 ? '' : fmt(b)}x` : ` − ${Math.abs(b) === 1 ? '' : fmt(Math.abs(b))}x`;
            const sC = Math.abs(c) < 1e-9 ? '' : c > 0 ? ` + ${fmt(c)}` : ` − ${fmt(Math.abs(c))}`;
            return `f(x) = ${sA}${sB}${sC}`;
        };

        // Caso especial: a = 0 (deixa de ser quadrática!)
        if (a === 0) {
            const raizAfim = b !== 0 ? -c / b : null;
            return {
                ehQuadratica: false,
                avisoA0: 'Como a = 0, a função deixa de ser quadrática (2º grau) e passa a ser uma Função Afim / Constante.',
                expressao: montarExpressao(),
                avaliacaoDestaque: `f(0) = ${fmt(c)}`,
                a, b, c,
                delta: null,
                raizesTexto: raizAfim !== null ? `x = ${fmt(raizAfim)}` : c === 0 ? 'Todo x ∈ ℝ (função zero)' : 'Sem raiz (constante)',
                raizesNum: raizAfim !== null ? [raizAfim] : [],
                verticeTexto: 'Não possui vértice (reta)',
                xv: 0,
                yv: c,
                eixoSimetria: 'Não possui',
                concavidade: 'Nula (reta linear)',
                imagem: b !== 0 ? 'ℝ (−∞, +∞)' : `{${fmt(c)}}`,
                formaFatorada: montarExpressao().replace('f(x) = ', ''),
                formaCanonica: montarExpressao().replace('f(x) = ', ''),
                interceptoY: `(0, ${fmt(c)})`,
                fn: (x) => b * x + c
            };
        }

        const delta = b * b - 4 * a * c;
        const xv = -b / (2 * a);
        const yv = -delta / (4 * a);
        const yvPorSubstituicao = a * xv * xv + b * xv + c;
        const yvPorCompletamento = c - (b * b) / (4 * a);

        let raizesNum = [];
        let raizesTexto = '';
        let formaFatorada = '';
        // Sem raízes reais, a verificação pela forma fatorada real não se aplica.
        let yvPorFatorada = null;

        if (delta > 0) {
            // Evita cancelamento ao subtrair números quase iguais na fórmula de Bhaskara.
            const termoEstavel = -.5 * (b + (b >= 0 ? 1 : -1) * Math.sqrt(delta));
            const r1 = termoEstavel / a;
            const r2 = c / termoEstavel;
            raizesNum = [Math.min(r1, r2), Math.max(r1, r2)];
            yvPorFatorada = -a * Math.pow(raizesNum[1] - raizesNum[0], 2) / 4;
            raizesTexto = `x₁ = ${fmt(raizesNum[0])} e x₂ = ${fmt(raizesNum[1])}`;
            const prefA = a === 1 ? '' : a === -1 ? '−' : fmt(a);
            const t1 = Math.abs(raizesNum[0]) < 1e-9 ? 'x' : `(x ${raizesNum[0] < 0 ? '+ ' + fmt(Math.abs(raizesNum[0])) : '− ' + fmt(raizesNum[0])})`;
            const t2 = Math.abs(raizesNum[1]) < 1e-9 ? 'x' : `(x ${raizesNum[1] < 0 ? '+ ' + fmt(Math.abs(raizesNum[1])) : '− ' + fmt(raizesNum[1])})`;
            formaFatorada = t2 === 'x' ? `${prefA}x${t1}` : `${prefA}${t1}${t2}`;
        } else if (delta === 0) {
            const r = -b / (2 * a);
            raizesNum = [r];
            yvPorFatorada = 0;
            raizesTexto = `${fmt(r)} (raiz dupla)`;
            const prefA = a === 1 ? '' : a === -1 ? '−' : fmt(a);
            formaFatorada = Math.abs(r) < 1e-9 ? `${prefA}x²` : `${prefA}(x ${r < 0 ? '+ ' + fmt(Math.abs(r)) : '− ' + fmt(r)})²`;
        } else {
            raizesNum = [];
            raizesTexto = 'Não existem raízes reais (Δ < 0)';
            formaFatorada = 'Irredutível em ℝ (Δ < 0)';
        }

        const prefA = a === 1 ? '' : a === -1 ? '−' : fmt(a);
        const termoH = Math.abs(xv) < 1e-9 ? 'x²' : `(x ${xv < 0 ? '+ ' + fmt(Math.abs(xv)) : '− ' + fmt(xv)})²`;
        const termoK = Math.abs(yv) < 1e-9 ? '' : yv > 0 ? ` + ${fmt(yv)}` : ` − ${fmt(Math.abs(yv))}`;
        const formaCanonica = `${prefA}${termoH}${termoK}`;

        // Conferência dupla real entre os 4 métodos do vértice
        const verifYv = this.verificarResultadoDuplo(yv, yvPorSubstituicao, 1e-6, '−Δ/(4a)', 'f(xv)');

        return {
            ehQuadratica: true,
            expressao: montarExpressao(),
            avaliacaoDestaque: `f(${fmt(xv)}) = ${fmt(yv)}`,
            a, b, c,
            delta,
            raizesTexto,
            raizesNum,
            verticeTexto: `V(${par(xv, yv)})`,
            xv,
            yv,
            yvPorSubstituicao,
            yvPorCompletamento,
            yvPorFatorada,
            verificado: verifYv.aprovado && Math.abs(yv - yvPorCompletamento) < 1e-6,
            verificado4Formas: yvPorFatorada !== null && verifYv.aprovado && Math.abs(yv - yvPorCompletamento) < 1e-6 && Math.abs(yv - yvPorFatorada) < 1e-6,
            eixoSimetria: `x = ${fmt(xv)}`,
            concavidade: a > 0 ? 'Para cima (a > 0)' : 'Para baixo (a < 0)',
            tipoExtremo: a > 0 ? 'Mínimo absoluto' : 'Máximo absoluto',
            imagem: a > 0 ? `[${fmt(yv)}${this._sep(fmt(yv))} +∞)` : `(−∞${this._sep(fmt(yv))} ${fmt(yv)}]`,
            formaFatorada,
            formaCanonica,
            interceptoY: `(${par(0, c)})`,
            fn: (x) => a * x * x + b * x + c
        };
    },

    /**
     * Retorna os dados completos de qualquer um dos Tipos de Funções do Módulo 03
     * (8 tipos clássicos + forma canônica, forma fatorada e juros compostos).
     */
    obterDadosTipoFuncao(tipo, paramsQuad = { a: 1, b: -4, c: -5 }) {
        if (tipo === 'quadratica' || tipo === 'canonica' || tipo === 'fatorada') {
            let a = paramsQuad.a !== undefined ? Number(paramsQuad.a) : 1;
            let b = paramsQuad.b !== undefined ? Number(paramsQuad.b) : -4;
            let c = paramsQuad.c !== undefined ? Number(paramsQuad.c) : -5;

            if (tipo === 'canonica') {
                const h = paramsQuad.h !== undefined ? Number(paramsQuad.h) : 2;
                const k = paramsQuad.k !== undefined ? Number(paramsQuad.k) : -9;
                b = -2 * a * h;
                c = a * h * h + k;
            } else if (tipo === 'fatorada') {
                const x1 = paramsQuad.x1 !== undefined ? Number(paramsQuad.x1) : -1;
                const x2 = paramsQuad.x2 !== undefined ? Number(paramsQuad.x2) : 5;
                b = -a * (x1 + x2);
                c = a * x1 * x2;
            }

            if ([a, b, c].some(v => !Number.isFinite(v) || Math.abs(v) > 1e12)) {
                const dados = this.obterDadosFuncaoParametrizada('afim', { a: Infinity, b: 0 });
                dados.nomeTipo = 'Quadrática';
                dados.expressao = 'f(x) = ax² + bx + c';
                dados.mensagemErro = dados.subtituloResultado = 'Coeficientes fora da faixa suportada: use valores finitos entre −10¹² e 10¹².';
                dados.verificacao = { aprovado: false, linhas: [dados.mensagemErro] };
                dados.passos = [{ titulo: 'Coeficientes inválidos', math: dados.mensagemErro }];
                return dados;
            }
            if (a === 0) {
                // a = 0: deixa de ser 2º grau. O estudo é o da afim (b ≠ 0) ou da constante.
                const dados = this.obterDadosFuncaoParametrizada(b === 0 ? 'constante' : 'afim', b === 0 ? { b: c } : { a: b, b: c });
                dados.avisoEspecial = 'Como a = 0, a função deixa de ser quadrática (2º grau): o estudo abaixo é o da função ' + (b === 0 ? 'constante.' : 'afim.');
                dados.nomeTipo = `Quadrática com a = 0 (${dados.nomeTipo})`;
                dados.quadData = this.calcularQuadratica(0, b, c);
                return dados;
            }

            const q = this.calcularQuadratica(a, b, c);
            const F = v => this.fmt(v, 4);
            let S = ',';
            const P = (x, y) => { const u = F(x), w = F(y); return `${u}${u.includes(',') || w.includes(',') ? ';' : ','} ${w}`; };
            const marcadores = [
                { x: q.xv, y: q.yv, rotulo: `V(${P(q.xv, q.yv)})`, cor: '#EF4444', offsetY: 12 },
                { x: 0, y: q.c, rotulo: `(${P(0, q.c)})`, cor: '#EF4444', offsetX: 10, offsetY: -10 }
            ];
            q.raizesNum.forEach((r) => {
                marcadores.push({ x: r, y: 0, rotulo: `(${P(r, 0)})`, cor: '#EF4444', offsetY: -26 });
            });

            const xSpread = Math.max(6, Math.abs(q.xv) + 5, ...(q.raizesNum.map(r => Math.abs(r) + 2)));
            const yMin = Math.min(-11, q.yv - 3, q.c - 2);
            const yMax = Math.max(7, q.yv + 8, q.c + 4);

            const badgesParametros = tipo === 'canonica'
                ? [
                    { rotulo: `a = ${F(a)}`, cor: '#3B82F6' },
                    { rotulo: `h = ${F(paramsQuad.h ?? 2)}`, cor: '#F59E0B' },
                    { rotulo: `k = ${F(paramsQuad.k ?? -9)}`, cor: '#22C55E' }
                ]
                : tipo === 'fatorada'
                ? [
                    { rotulo: `a = ${F(a)}`, cor: '#3B82F6' },
                    { rotulo: `x₁ = ${F(paramsQuad.x1 ?? -1)}`, cor: '#F59E0B' },
                    { rotulo: `x₂ = ${F(paramsQuad.x2 ?? 5)}`, cor: '#22C55E' }
                ]
                : [
                    { rotulo: `a = ${F(q.a)}`, cor: '#3B82F6' },
                    { rotulo: `b = ${F(q.b)}`, cor: '#F59E0B' },
                    { rotulo: `c = ${F(q.c)}`, cor: '#22C55E' }
                ];

            const expressaoPrincipal = tipo === 'canonica'
                ? `f(x) = ${q.formaCanonica}`
                : tipo === 'fatorada'
                ? `f(x) = ${q.formaFatorada}`
                : q.expressao;

            return {
                tipo,
                nomeTipo: tipo === 'canonica' ? 'Quadrática (Forma Canônica)' : tipo === 'fatorada' ? 'Quadrática (Forma Fatorada)' : 'Quadrática',
                expressao: expressaoPrincipal,
                subtituloResultado: q.avaliacaoDestaque,
                avisoEspecial: q.avisoA0 || null,
                quadData: q,
                propriedades: [
                    { chave: 'Domínio', valor: 'ℝ', cor: '#3B82F6' },
                    { chave: 'Imagem', valor: q.imagem, cor: '#22C55E' },
                    { chave: 'Vértice', valor: q.verticeTexto, cor: '#3B82F6' },
                    { chave: 'Raízes', valor: q.raizesTexto, cor: '#EF4444' },
                    { chave: 'Discriminante (Δ)', valor: q.delta !== null ? F(q.delta) : '—', cor: '#F59E0B' },
                    { chave: 'Eixo de simetria', valor: q.eixoSimetria, cor: '#3B82F6' },
                    { chave: 'Concavidade', valor: q.concavidade, cor: '#22C55E' },
                    { chave: 'Intercepto em y', valor: q.interceptoY, cor: '#F59E0B' },
                    { chave: 'Forma fatorada', valor: q.formaFatorada, cor: '#9FB0C9' },
                    { chave: 'Forma canônica', valor: q.formaCanonica, cor: '#9FB0C9' }
                ],
                passos: q.ehQuadratica ? [
                    { titulo: '1. Coeficientes e Discriminante (Δ = b² − 4ac)', math: `a = ${F(q.a)}, b = ${F(q.b)}, c = ${F(q.c)} ⇒ Δ = (${F(q.b)})² − 4·(${F(q.a)})·(${F(q.c)}) = ${F(q.delta)}` },
                    { titulo: '2. Cálculo das Raízes (f(x) = 0)', math: q.delta >= 0 ? `x = (−b ± √Δ)/(2a) ⇒ Raízes: ${q.raizesTexto}` : 'Δ < 0 ⇒ Não corta o eixo x em ℝ' },
                    { titulo: '3. Coordenadas do Vértice V(xv, yv)', math: `xv = −b/(2a) = ${F(q.xv)} | yv = −Δ/(4a) = ${F(q.yv)}` },
                    { titulo: '4. Formas Equivalentes', math: `Canônica: ${q.formaCanonica} | Fatorada: ${q.formaFatorada}` }
                ] : [
                    { titulo: '1. Caso Degenerado (a = 0)', math: q.avisoA0 },
                    { titulo: '2. Resolução Linear', math: `${q.expressao} ⇒ Raiz: ${q.raizesTexto}` }
                ],
                verificacao: {
                    aprovado: q.ehQuadratica ? q.verificado : this.verificarResultadoDuplo(q.fn(1), q.b + q.c).aprovado,
                    linhas: q.ehQuadratica ? [
                        `f(${F(q.xv)}) = ${F(q.yvPorSubstituicao)}  •  −Δ/(4a) = ${F(q.yv)}`,
                        q.raizesNum.length === 2
                            ? `Soma x₁+x₂ = ${F(q.raizesNum[0] + q.raizesNum[1])} (−b/a = ${F(-q.b / q.a)})`
                            : `Intercepto f(0) = ${F(q.c)}`
                    ] : [`Substituição direta: f(0) = ${F(q.c)}`]
                },
                estudoCompleto: {
                    dominio: 'ℝ = (−∞, +∞)',
                    imagem: q.imagem,
                    raizes: q.raizesTexto,
                    sinal: q.delta > 0 && (S = this._sep(F(q.raizesNum[0]), F(q.raizesNum[1])), true)
                        ? (q.a > 0
                            ? `f(x) > 0 em (−∞${S} ${F(q.raizesNum[0])}) ∪ (${F(q.raizesNum[1])}${S} +∞); f(x) < 0 em (${F(q.raizesNum[0])}${S} ${F(q.raizesNum[1])}); f(x) = 0 em x = ${F(q.raizesNum[0])} e x = ${F(q.raizesNum[1])}`
                            : `f(x) > 0 em (${F(q.raizesNum[0])}${S} ${F(q.raizesNum[1])}); f(x) < 0 em (−∞${S} ${F(q.raizesNum[0])}) ∪ (${F(q.raizesNum[1])}${S} +∞); f(x) = 0 em x = ${F(q.raizesNum[0])} e x = ${F(q.raizesNum[1])}`)
                        : q.delta === 0
                        ? `f(x) ${q.a > 0 ? '>' : '<'} 0 para x ≠ ${F(q.raizesNum[0])}; f(${F(q.raizesNum[0])}) = 0`
                        : (q.a > 0 ? 'f(x) > 0 para todo x ∈ ℝ (Δ < 0 e a > 0)' : 'f(x) < 0 para todo x ∈ ℝ (Δ < 0 e a < 0)'),
                    paridade: Math.abs(q.b) < 1e-9 ? 'Função Par: f(−x) = f(x)' : 'Nem par nem ímpar (b ≠ 0)',
                    crescimento: q.a > 0 ? `Crescente em [${F(q.xv)}${this._sep(F(q.xv))} +∞)` : `Crescente em (−∞${this._sep(F(q.xv))} ${F(q.xv)}]`,
                    decrescimento: q.a > 0 ? `Decrescente em (−∞${this._sep(F(q.xv))} ${F(q.xv)}]` : `Decrescente em [${F(q.xv)}${this._sep(F(q.xv))} +∞)`,
                    extremos: `${q.tipoExtremo} em V(${P(q.xv, q.yv)})`,
                    concavidade: q.concavidade,
                    assintotas: 'Não possui assíntotas (função polinomial)',
                    interceptos: `Eixo y: ${q.interceptoY} | Eixo x: ${q.raizesTexto}`
                },
                grafico: {
                    janela: { xMin: -xSpread, xMax: xSpread, yMin, yMax },
                    curvas: [{ rotulo: expressaoPrincipal, cor: '#22C55E', fn: q.fn }],
                    assintotas: q.ehQuadratica ? [{ tipo: 'vertical', valor: q.xv, cor: '#3B82F6', rotulo: `Eixo de simetria x = ${F(q.xv)}` }] : [],
                    marcadores,
                    badgesParametros
                }
            };
        }

        // O catálogo sem parâmetros continua disponível como material didático.
        // Na aplicação, todos os dados são derivados dos parâmetros atuais.
        if (arguments.length > 1) return this.obterDadosFuncaoParametrizada(tipo, paramsQuad);

        // Os modelos sem parâmetros usam a mesma fábrica dos modelos editados.
        return this.obterDadosFuncaoParametrizada(tipo, {});
    },

    /**
     * Analisa qualquer função f(x) livre digitada pelo usuário no Módulo 03.
     */
    /** Separador de par ou intervalo: ";" quando algum número tem vírgula decimal (V(1,5; −2)), senão ",". */
    _sep(...textos) { return textos.some(t => String(t).includes(',')) ? ';' : ','; },

    /** log com nome de livro: log (base 10), ln (base e), log₂, log₃ ou log_b. */
    _logNome(b) {
        if (b === 10) return 'log';
        if (Math.abs(b - Math.E) < 1e-12) return 'ln';
        if (b === 2) return 'log₂';
        if (b === 3) return 'log₃';
        return `log_${this.fmtCompleto(b)}`;
    },

    /** Lei da função parametrizada escrita para leitura: 2x − 3, |x − 2| − 3, 3·0,5ˣ, log₂(x), 2sen(3x + π/6) + 1. */
    _expressaoParametrizada(tipo, p) {
        const N = v => this.fmtCompleto(v);
        const coef = (k, termo) => (k === 1 ? termo : k === -1 ? `−${termo}` : `${N(k)}${/^[\d(]/.test(termo) ? '·' : ''}${termo}`);
        const mais = (texto, k) => (k === 0 ? texto : `${texto} ${k > 0 ? '+' : '−'} ${N(Math.abs(k))}`);
        const desloc = h => (h === 0 ? 'x' : `x ${h > 0 ? '−' : '+'} ${N(Math.abs(h))}`);
        const potencia = base => `${base >= 0 && Number.isInteger(base) ? N(base) : `(${N(base)})`}ˣ`;
        switch (tipo) {
            case 'constante': return N(p.b);
            case 'afim': return p.a === 0 ? N(p.b) : mais(coef(p.a, 'x'), p.b);
            case 'linear': return p.a === 0 ? '0' : coef(p.a, 'x');
            case 'modular': return p.a === 0 ? N(p.k) : mais(coef(p.a, `|${desloc(p.h)}|`), p.k);
            case 'exponencial': return p.C === 0 ? '0' : coef(p.C, potencia(p.a));
            case 'logaritmica': return `${this._logNome(p.a)}(x)`;
            case 'juros': return coef(p.C, `(1 ${p.i < 0 ? '−' : '+'} ${N(Math.abs(p.i))})ˣ`);
            case 'trigonometrica': {
                if (p.A === 0 || p.B === 0) return N(p.A * Math.sin(p.C) + p.D);
                const fase = Math.abs(p.C) < 1e-12 ? '' : ` ${p.C > 0 ? '+' : '−'} ${this._eqBonito(Math.abs(p.C)) ?? N(Math.abs(p.C))}`;
                return mais(coef(p.A, `sen(${coef(p.B, 'x')}${fase})`), p.D);
            }
            default: return '';
        }
    },

    obterDadosFuncaoParametrizada(tipo, parametros = {}) {
        // Cada propriedade é calculada dos mesmos parâmetros usados pela curva.
        const padroes = {
            constante: { b: 5 }, afim: { a: 2, b: 1 }, linear: { a: 3 },
            modular: { a: 1, h: 0, k: 0 }, exponencial: { C: 1, a: 2 },
            logaritmica: { a: 2 }, trigonometrica: { A: 1, B: 1, C: 0, D: 0 },
            juros: { C: 100, i: 0.1 }
        };
        const p = { ...(padroes[tipo] || padroes.constante), ...parametros };
        const fmt = v => this.fmt(v, 6);
        const modelos = {
            constante: ['Constante', `${p.b}`, () => p.b],
            afim: ['Afim', `${p.a}*x+(${p.b})`, x => p.a * x + p.b],
            linear: ['Linear', `${p.a}*x`, x => p.a * x],
            modular: ['Modular', `${p.a}*abs(x-(${p.h}))+(${p.k})`, x => p.a * Math.abs(x - p.h) + p.k],
            exponencial: ['Exponencial', `${p.C}*(${p.a})^x`, x => p.C * Math.pow(p.a, x)],
            logaritmica: ['Logarítmica', `ln(x)/ln(${p.a})`, x => Math.log(x) / Math.log(p.a)],
            trigonometrica: ['Trigonométrica', `${p.A}*sen(${p.B}*x+(${p.C}))+(${p.D})`, x => p.A * Math.sin(p.B * x + p.C) + p.D],
            juros: ['Juros Compostos', `${p.C}*(1+(${p.i}))^x`, x => p.C * Math.pow(1 + p.i, x)]
        };
        const [nomeModelo, texto, fn] = modelos[tipo] || modelos.constante;
        const N = v => this.fmtCompleto(v);
        const ang = v => (Math.abs(v) < 1e-12 ? '0' : this._eqBonito(v) ?? fmt(v));
        // Múltiplo inteiro k do período: 2π → "2kπ", π → "kπ", π/2 → "kπ/2".
        const kVezes = T => { const b = this._eqBonito(T); if (!b || !b.includes('π')) return `k·${fmt(T)}`; const [num, den] = b.split('π'); return `${num}kπ${den}`; };
        const somaK = (v, T) => (Math.abs(v) < 1e-12 ? kVezes(T) : `${ang(v)} + ${kVezes(T)}`);
        let erro = Object.values(p).some(v => !Number.isFinite(v)) ? 'Use apenas parâmetros numéricos finitos.' : '';
        if (['exponencial', 'logaritmica'].includes(tipo) && (p.a <= 0 || p.a === 1)) erro = 'A base deve ser positiva e diferente de 1.';
        if (tipo === 'juros' && p.i <= -1) erro = 'A taxa deve ser maior que −1 para manter a base positiva.';
        if (Object.values(p).some(v => Math.abs(v) > 1e12)) erro = 'Parâmetro muito grande: use valores entre −10¹² e 10¹².';
        let nome = nomeModelo, tipoReal = tipo;
        let dominio = 'ℝ', imagem = 'ℝ', raizes = 'Nenhuma', paridade = 'Nem par nem ímpar';
        let crescimento = 'Nenhum intervalo', decrescimento = 'Nenhum intervalo';
        let extremos = 'Não possui', concavidade = 'Nula (reta)', assintotas = 'Não possui';
        let sinal = 'Determinado pelo sinal de f(x).';
        let periodo = null, fase = null;
        const marcadores = [], linhasAssintotas = [], extras = [];
        const ponto = (x, y, rotulo) => {
            if (Number.isFinite(x) && Number.isFinite(y)) marcadores.push({ x, y, rotulo: rotulo || `(${fmt(x)}, ${fmt(y)})`, cor: '#EF4444' });
        };
        const constante = valor => {
            nome = 'Constante'; tipoReal = 'constante'; imagem = `{${fmt(valor)}}`;
            raizes = valor === 0 ? 'Todo x ∈ ℝ' : 'Nenhuma';
            paridade = valor === 0 ? 'Par e ímpar (função zero)' : 'Par';
            crescimento = decrescimento = 'Constante em ℝ';
            extremos = `Todo ponto é máximo e mínimo não estrito (${fmt(valor)})`;
            sinal = valor === 0 ? 'Nula em ℝ' : valor > 0 ? 'Positiva em ℝ' : 'Negativa em ℝ';
        };
        if (['constante', 'afim', 'linear'].includes(tipo)) {
            const a = tipo === 'constante' ? 0 : p.a;
            const b = tipo === 'linear' ? 0 : p.b;
            if (a === 0) constante(b);
            else {
                tipoReal = b === 0 ? 'linear' : 'afim'; nome = b === 0 ? 'Linear' : 'Afim';
                const r = -b / a;
                raizes = `x = ${fmt(r)}`; ponto(r, 0);
                crescimento = a > 0 ? 'Todo ℝ' : 'Nenhum intervalo';
                decrescimento = a < 0 ? 'Todo ℝ' : 'Nenhum intervalo';
                paridade = b === 0 ? 'Ímpar' : 'Nem par nem ímpar';
                sinal = a > 0 ? `Negativa para x < ${fmt(r)}; positiva para x > ${fmt(r)}` : `Positiva para x < ${fmt(r)}; negativa para x > ${fmt(r)}`;
            }
            extras.push(['Coeficiente angular', N(a)], ['Coeficiente linear', N(b)]);
        } else if (tipo === 'modular') {
            if (p.a === 0) constante(p.k);
            else {
                imagem = p.a > 0 ? `[${fmt(p.k)}, +∞)` : `(−∞, ${fmt(p.k)}]`;
                const distancia = -p.k / p.a;
                raizes = distancia < 0 ? 'Nenhuma' : distancia === 0 ? `x = ${fmt(p.h)}` : `x = ${fmt(p.h - distancia)} e ${fmt(p.h + distancia)}`;
                if (distancia >= 0) { ponto(p.h - distancia, 0); if (distancia > 0) ponto(p.h + distancia, 0); }
                crescimento = p.a > 0 ? `[${fmt(p.h)}, +∞)` : `(−∞, ${fmt(p.h)}]`;
                decrescimento = p.a > 0 ? `(−∞, ${fmt(p.h)}]` : `[${fmt(p.h)}, +∞)`;
                paridade = p.h === 0 ? 'Par' : 'Nem par nem ímpar';
                extremos = `${p.a > 0 ? 'Mínimo' : 'Máximo'} em (${fmt(p.h)}, ${fmt(p.k)})`;
                concavidade = p.a > 0 ? 'Convexa (duas semirretas)' : 'Côncava (duas semirretas)';
                sinal = distancia > 0
                    ? (p.a > 0 ? `Negativa em (${fmt(p.h - distancia)}${this._sep(fmt(p.h - distancia), fmt(p.h + distancia))} ${fmt(p.h + distancia)}); positiva fora desse intervalo; nula em x = ${fmt(p.h - distancia)} e x = ${fmt(p.h + distancia)}`
                               : `Positiva em (${fmt(p.h - distancia)}${this._sep(fmt(p.h - distancia), fmt(p.h + distancia))} ${fmt(p.h + distancia)}); negativa fora desse intervalo; nula em x = ${fmt(p.h - distancia)} e x = ${fmt(p.h + distancia)}`)
                    : distancia === 0 ? `${p.a > 0 ? 'Positiva' : 'Negativa'} para x ≠ ${fmt(p.h)}; nula em x = ${fmt(p.h)}`
                    : p.k > 0 ? 'Positiva em ℝ' : 'Negativa em ℝ';
                ponto(p.h, p.k, `Quina (${fmt(p.h)}, ${fmt(p.k)})`);
            }
            extras.push(['Derivabilidade', p.a === 0 ? 'Derivada zero em ℝ' : `Não derivável em x = ${fmt(p.h)}; derivadas laterais ${fmt(-p.a)} e ${fmt(p.a)}`]);
        } else if (['exponencial', 'juros'].includes(tipo)) {
            const base = tipo === 'juros' ? 1 + p.i : p.a;
            if (p.C === 0 || base === 1) constante(p.C);
            else {
                imagem = p.C > 0 ? '(0, +∞)' : '(−∞, 0)';
                crescimento = p.C * Math.log(base) > 0 ? 'Todo ℝ' : 'Nenhum intervalo';
                decrescimento = p.C * Math.log(base) < 0 ? 'Todo ℝ' : 'Nenhum intervalo';
                assintotas = `y = 0 quando x → ${base > 1 ? '−∞' : '+∞'}`;
                linhasAssintotas.push({ tipo: 'horizontal', valor: 0, rotulo: 'y = 0', cor: '#3B82F6' });
                concavidade = p.C > 0 ? 'Para cima' : 'Para baixo';
                sinal = p.C > 0 ? 'Positiva em ℝ' : 'Negativa em ℝ';
            }
            extras.push(['Base', fmt(base)], ['Valor inicial', fmt(p.C)]);
        } else if (tipo === 'logaritmica') {
            dominio = '(0, +∞)'; raizes = 'x = 1';
            crescimento = p.a > 1 ? '(0, +∞)' : 'Nenhum intervalo';
            decrescimento = p.a < 1 ? '(0, +∞)' : 'Nenhum intervalo';
            paridade = 'Sem paridade: domínio não simétrico';
            assintotas = 'x = 0 (vertical)'; concavidade = p.a > 1 ? 'Para baixo' : 'Para cima';
            sinal = p.a > 1 ? 'Negativa em (0, 1); positiva em (1, +∞)' : 'Positiva em (0, 1); negativa em (1, +∞)';
            linhasAssintotas.push({ tipo: 'vertical', valor: 0, rotulo: 'x = 0', cor: '#3B82F6' });
            ponto(1, 0); ponto(p.a, 1);
            if (!erro) extras.push(['Mudança de base', `${this._logNome(p.a)}(x) = ln(x)/ln(${N(p.a)})`], ['Função inversa', `f⁻¹(x) = ${Number.isInteger(p.a) ? N(p.a) : `(${N(p.a)})`}ˣ`]);
        } else if (tipo === 'trigonometrica') {
            if (p.A === 0 || p.B === 0) constante(fn(0));
            else {
                periodo = 2 * Math.PI / Math.abs(p.B); fase = -p.C / p.B;
                imagem = `[${fmt(p.D - Math.abs(p.A))}, ${fmt(p.D + Math.abs(p.A))}]`;
                if (Math.abs(Math.cos(p.C)) < 1e-12) paridade = 'Par';
                else if (p.D === 0 && Math.abs(Math.sin(p.C)) < 1e-12) paridade = 'Ímpar';
                const razao = -p.D / p.A, T = periodo;
                // u = Bx + C ⇒ x = (u − C)/B; intervalos em u viram intervalos em x (invertidos se B < 0).
                const emX = (u1, u2) => [(u1 - p.C) / p.B, (u2 - p.C) / p.B].sort((m, n) => m - n);
                const intervalo = (u1, u2, aberto = false) => { const [x1, x2] = emX(u1, u2); return `${aberto ? '(' : '['}${somaK(x1, T)}; ${somaK(x2, T)}${aberto ? ')' : ']'}, k ∈ ℤ`; };
                if (Math.abs(Math.abs(razao) - 1) < 1e-12) {
                    const x0 = (Math.asin(Math.sign(razao)) - p.C) / p.B;
                    raizes = `x = ${somaK(x0, T)}, k ∈ ℤ`;
                    ponto(x0, 0);
                } else if (Math.abs(razao) < 1e-12) {
                    raizes = `x = ${somaK(-p.C / p.B, T / 2)}, k ∈ ℤ`;
                    ponto(-p.C / p.B, 0);
                } else if (Math.abs(razao) < 1) {
                    const alfa = Math.asin(razao);
                    const x1 = (alfa - p.C) / p.B, x2 = (Math.PI - alfa - p.C) / p.B;
                    raizes = `x = ${somaK(x1, T)} ou x = ${somaK(x2, T)}, k ∈ ℤ`;
                    ponto(x1, 0);
                } else raizes = 'Nenhuma: |D| > |A|, a curva não toca o eixo x';
                // f′(x) = A·B·cos(u): crescente onde A·B·cos(u) ≥ 0.
                const sobe = p.A * p.B > 0 ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, 3 * Math.PI / 2];
                const desce = p.A * p.B > 0 ? [Math.PI / 2, 3 * Math.PI / 2] : [-Math.PI / 2, Math.PI / 2];
                crescimento = `Crescente em ${intervalo(...sobe)}`;
                decrescimento = `Decrescente em ${intervalo(...desce)}`;
                extremos = `Máximo ${fmt(p.D + Math.abs(p.A))}; mínimo ${fmt(p.D - Math.abs(p.A))}`;
                // f″(x) = −A·B²·sen(u): côncava para cima onde A·sen(u) < 0.
                const cima = p.A > 0 ? [Math.PI, 2 * Math.PI] : [0, Math.PI];
                concavidade = `Para cima em ${intervalo(cima[0], cima[1], true)}; para baixo nos intervalos intermediários`;
                const [s1, s2] = p.A > 0 ? [0, Math.PI] : [Math.PI, 2 * Math.PI];
                if (Math.abs(p.D) < 1e-12) sinal = `Positiva em ${intervalo(s1, s2, true)}; negativa nos intervalos intermediários`;
                else sinal = Math.abs(razao) >= 1 ? (p.D > 0 ? 'Positiva em ℝ' : 'Negativa em ℝ') + (Math.abs(Math.abs(razao) - 1) < 1e-12 ? ', exceto nas raízes, onde vale 0' : '') : 'Troca de sinal nas raízes listadas';
                ponto((Math.PI / 2 - p.C) / p.B, p.D + p.A);
                ponto((3 * Math.PI / 2 - p.C) / p.B, p.D - p.A);
            }
            extras.push(['Amplitude', fmt(Math.abs(p.A))], ['Período', periodo === null ? 'Constante: sem período fundamental' : `2π/|${N(p.B)}| = ${ang(periodo)}${this._eqBonito(periodo)?.includes('π') ? ` ≈ ${fmt(periodo)}` : ''} rad`], ['Deslocamento horizontal', fase === null ? 'Não se aplica' : ang(fase)]);
        }
        const expressao = `f(x) = ${this._expressaoParametrizada(tipo, p)}`;
        const y0 = fn(0);
        ponto(0, y0);
        const interceptos = Number.isFinite(y0) ? `(0, ${fmt(y0)})` : 'Não intercepta o eixo y';
        // Método 1: fórmula direta. Método 2: avaliação do texto por outro caminho.
        const outraFuncao = this.compilarFuncao(texto);
        const amostras = [0.37, 1.21, 2.03];
        const verificacoes = amostras.map(x => this.verificarResultadoDuplo(fn(x), outraFuncao(x), 1e-8 * Math.max(1, Math.abs(fn(x))), 'Fórmula direta', 'Expressão interpretada'));
        const aprovado = !erro && verificacoes.every(v => v.aprovado);
        if (tipo === 'juros' && !erro) {
            // Modelo financeiro: o tempo t ≥ 0 é a variável (x no gráfico).
            dominio = 't ≥ 0 (tempo, no gráfico x)';
            imagem = p.C > 0 ? (p.i > 0 ? `[${fmt(p.C)}, +∞)` : p.i < 0 ? `(0, ${fmt(p.C)}]` : `{${fmt(p.C)}}`) : imagem;
            if (p.C <= 0) extras.push(['Atenção', 'Capital inicial C deve ser positivo em juros compostos']);
        }
        const props = [['Domínio', dominio], ['Imagem', imagem], ['Raízes', raizes], ['Intercepto em y', interceptos], ['Crescimento', crescimento], ['Decrescimento', decrescimento], ['Paridade', paridade], ['Assíntotas', assintotas], ...extras];
        // A janela inicial inclui todos os marcadores calculados, com margem.
        const xs = [-6, 6, ...marcadores.map(m => m.x)];
        const ys = [-2, 2, ...marcadores.map(m => m.y), ...[-2, -1, 1, 2].map(fn).filter(Number.isFinite)];
        const margem = Math.max(1, (Math.max(...ys) - Math.min(...ys)) * .12);
        return {
            tipo: tipoReal, nomeTipo: nome, expressao, invalido: !!erro, mensagemErro: erro,
            subtituloResultado: erro || `Raízes: ${raizes} • Intercepto: ${interceptos}`,
            // Com parâmetro inválido, nenhuma propriedade é afirmada: só a mensagem de erro.
            propriedades: erro ? [] : props.map(([chave, valor]) => ({ chave, valor, cor: '#22C55E' })),
            passos: erro ? [{ titulo: 'Parâmetros inválidos', math: erro }] : [{ titulo: '1. Parâmetros atuais', math: Object.entries(p).map(([k, v]) => `${k} = ${N(v)}`).join(' • ') }, { titulo: '2. Domínio e imagem', math: `${dominio} → ${imagem}` }, { titulo: '3. Zeros e variação', math: `${raizes}; crescente: ${crescimento}; decrescente: ${decrescimento}` }],
            verificacao: { aprovado, linhas: erro ? [erro] : verificacoes.map((v, i) => `x = ${N(amostras[i])}: ${v.mensagem}`) },
            estudoCompleto: erro ? Object.fromEntries(['dominio', 'imagem', 'raizes', 'sinal', 'paridade', 'crescimento', 'decrescimento', 'extremos', 'concavidade', 'assintotas', 'interceptos'].map(k => [k, '—'])) : { dominio, imagem, raizes, sinal, paridade, crescimento, decrescimento, extremos, concavidade, assintotas, interceptos },
            periodo, fase,
            grafico: { janela: { xMin: Math.min(...xs) - 1, xMax: Math.max(...xs) + 1, yMin: Math.min(...ys) - margem, yMax: Math.max(...ys) + margem }, curvas: erro ? [] : [{ rotulo: expressao, cor: '#22C55E', fn }], marcadores: erro ? [] : marcadores, assintotas: erro ? [] : linhasAssintotas }
        };
    },

    /**
     * Zeros reais de fn em [a, b] por amostragem em grade exata (x = a + i·h):
     * troca de sinal refinada por bisseção (aceita só se |f| cair, o que rejeita polos),
     * mínimo local de |f| refinado por seção áurea (raízes duplas) e fronteira do
     * domínio (√x em 0). Nunca usa um limiar absoluto: e^(−x²) não tem zeros.
     */
    _raizesNumericas(fn, a, b, n = 2000) {
        const h = (b - a) / n, X = i => a + (b - a) * i / n;
        const ys = Array.from({ length: n + 1 }, (_, i) => fn(X(i)));
        const fin = Number.isFinite, raizes = [];
        const add = r => {
            const arred = Math.round(r * 1e6) / 1e6;
            if (Math.abs(arred - r) < 1e-7) r = Object.is(arred, -0) ? 0 : arred;
            if (r >= a - 1e-9 && r <= b + 1e-9 && raizes.every(q => Math.abs(q - r) > 1e-4)) raizes.push(r);
        };
        for (let i = 0; i <= n; i++) {
            const y = ys[i];
            if (y === 0) { add(X(i)); continue; }
            if (i < n && fin(y) && fin(ys[i + 1]) && y * ys[i + 1] < 0) {
                let p = X(i), q = X(i + 1), fp = y;
                for (let k = 0; k < 80 && q - p > 1e-15; k++) {
                    const m = (p + q) / 2, fm = fn(m);
                    if (!fin(fm)) { p = NaN; break; }
                    if (fp * fm <= 0) q = m; else { p = m; fp = fm; }
                }
                const r = (p + q) / 2, fr = fn(r);
                if (fin(fr) && Math.abs(fr) <= 1e-3 * Math.max(1, Math.abs(y), Math.abs(ys[i + 1]))) add(r);
            }
            // Mínimo local de |f| que não troca de sinal: candidata a raiz par.
            if (i > 0 && i < n && fin(ys[i - 1]) && fin(y) && fin(ys[i + 1])
                && Math.abs(y) < Math.abs(ys[i - 1]) && Math.abs(y) <= Math.abs(ys[i + 1]) && ys[i - 1] * ys[i + 1] > 0 && y * ys[i - 1] > 0) {
                let p = X(i - 1), q = X(i + 1);
                const g = (Math.sqrt(5) - 1) / 2;
                for (let k = 0; k < 90; k++) {
                    const c = q - g * (q - p), d = p + g * (q - p);
                    if (Math.abs(fn(c)) < Math.abs(fn(d))) q = d; else p = c;
                }
                const r = (p + q) / 2, fr = fn(r);
                if (fin(fr) && Math.abs(fr) <= 1e-12 * Math.max(1, Math.abs(ys[i - 1]), Math.abs(ys[i + 1]))) add(r);
            }
            // Fronteira do domínio entre um ponto sem valor real e um ponto com valor.
            if (i < n && fin(y) !== fin(ys[i + 1])) {
                let dentro = fin(y) ? X(i) : X(i + 1), fora = fin(y) ? X(i + 1) : X(i);
                for (let k = 0; k < 80; k++) { const m = (dentro + fora) / 2; if (fin(fn(m))) dentro = m; else fora = m; }
                const fr = fn(dentro), ref = fin(y) ? y : ys[i + 1];
                if (fin(fr) && Math.abs(fr) <= 1e-6 * Math.max(1, Math.abs(ref))) add(dentro);
            }
        }
        return raizes.sort((u, v) => u - v);
    },

    analisarFuncaoCustomizada(expressaoBruta) {
        const limpo = String(expressaoBruta || '').trim().replace(/^f\(x\)\s*=\s*/i, '');
        const fn = this.compilarFuncao(limpo);
        const y0 = fn(0);

        // Busca numérica de raízes em [−10, 10]: grade exata, bisseção com teste de
        // continuidade (rejeita polos), mínimos de |f| (raízes de multiplicidade par)
        // e fronteiras do domínio (√x em 0, √(4 − x²) em ±2).
        const raizes = this._raizesNumericas(fn, -10, 10);
        const val = (v, casas = 2) => Number.isFinite(v) ? this.fmt(v, casas) : 'não definido';

        const paridade = 'Não determinada: exige análise algébrica, não apenas amostragem.';

        const marcadores = [];
        if (Number.isFinite(y0)) {
            marcadores.push({ x: 0, y: y0, rotulo: `(0, ${this.fmt(y0, 2)})`, cor: '#3B82F6' });
        }
        raizes.slice(0, 5).forEach(r => {
            marcadores.push({ x: r, y: 0, rotulo: `(${this.fmt(r, 2)}, 0)`, cor: '#EF4444', offsetY: -24 });
        });

        const temAmostraReal = [-10, -2, -1, 0, 1, 2, 10].some(x => Number.isFinite(fn(x)));
        const raizesTexto = raizes.length > 0 ? raizes.map(r => this.fmt(r, 2)).join('; ') : 'Nenhuma em [−10, 10]';

        return {
            tipo: 'custom',
            nomeTipo: 'Expressão Livre',
            expressao: `f(x) = ${limpo}`,
            subtituloResultado: temAmostraReal ? `f(0) = ${val(y0)}  •  Raízes: ${raizesTexto}` : 'Nenhum valor real nas amostras da janela; confira a expressão e o domínio.',
            propriedades: [
                { chave: 'Expressão interpretada', valor: `f(x) = ${limpo}`, cor: '#22C55E' },
                { chave: 'Intercepto em y — f(0)', valor: Number.isFinite(y0) ? `(0, ${this.fmt(y0, 2)})` : 'Não intercepta', cor: '#3B82F6' },
                { chave: 'Raízes em [−10, 10]', valor: raizesTexto, cor: '#EF4444' },
                { chave: 'Paridade detectada', valor: paridade, cor: '#F59E0B' },
                { chave: 'Avaliação f(1) e f(2)', valor: `f(1) = ${val(fn(1))} | f(2) = ${val(fn(2))}`, cor: '#22C55E' }
            ],
            passos: [
                { titulo: '1. Interpretação da função digitada', math: `f(x) = ${limpo}` },
                { titulo: '2. Cálculo do intercepto vertical (x = 0)', math: Number.isFinite(y0) ? `f(0) = ${this.fmt(y0, 3)}` : 'f(0) não é definido: x = 0 está fora do domínio' },
                { titulo: '3. Localização de zeros por Bisseção', math: `Raízes encontradas: ${raizesTexto}` }
            ],
            verificacao: {
                aprovado: false,
                linhas: [
                    `f(0) = ${val(y0, 4)}  •  f(1) = ${val(fn(1), 4)}`,
                    raizes.length > 0 ? `Conferência na raiz x = ${this.fmt(raizes[0], 3)} ⇒ f(x) ≈ 0` : `Amostragem numérica; não constitui prova de continuidade`
                ]
            },
            estudoCompleto: {
                dominio: 'Não calculado para expressão livre: os pontos sem valor real aparecem como falhas no gráfico',
                imagem: 'Não calculada para expressão livre; observe o gráfico',
                raizes: raizesTexto,
                sinal: 'Verifique as regiões acima e abaixo do eixo y = 0 no gráfico',
                paridade,
                crescimento: [0.999, 1, 1.001].every(x => Number.isFinite(fn(x))) ? `Taxa de variação em x = 1: f′(1) ≈ ${this.fmt((fn(1.001) - fn(0.999)) / 0.002, 2)}` : 'f não é definida em x = 1; observe o gráfico',
                decrescimento: 'Onde f′(x) < 0 (não calculado para expressão livre; observe o gráfico)',
                extremos: 'Candidatos onde f′(x) = 0 ou f′ não existe (não calculado para expressão livre)',
                concavidade: 'Dada pelo sinal de f″(x) (não calculada para expressão livre)',
                assintotas: 'Não calculadas para expressão livre; use o módulo Limites para investigar',
                interceptos: `f(0) = ${val(y0)} | Zeros: ${raizesTexto}`
            },
            grafico: {
                janela: { xMin: -6, xMax: 6, yMin: -6, yMax: 6 },
                curvas: [{ rotulo: `f(x) = ${limpo}`, cor: '#22C55E', fn }],
                marcadores
            }
        };
    },

    /**
     * Módulo 07 — Calculadora Real de Geometria Plana e Espacial.
     */
    integrarElementar(expressao, profundidade = 0) {
        if (profundidade > 16) return null;
        const t = this.retirarParentesesExternos(this.normalizarElementar(expressao));
        if (/^[+-]?\d+(?:\.\d+)?$/.test(t)) return { expressao: `(${t})*x`, regra: 'Constante' };
        if (t === 'x') return { expressao: 'x^2/2', regra: 'Potência' };
        const soma = this.separarOperadorExterno(t, '+-');
        if (soma) {
            const u = this.integrarElementar(soma[0], profundidade + 1), v = this.integrarElementar(soma[2], profundidade + 1);
            if (u && v) return { expressao: `(${u.expressao})${soma[1]}(${v.expressao})`, regra: 'Soma / Subtração' };
        }
        if (t === '2*x*cos(x^2)') return { expressao: 'sen(x^2)', regra: 'Substituição u = x², du = 2x dx' };
        // Sinal externo: ∫ −f = −∫ f.
        if (t.startsWith('-') && !this.separarOperadorExterno(t, '+-')) {
            const interna = this.integrarElementar(t.slice(1), profundidade + 1);
            if (interna) return { expressao: `-(${interna.expressao})`, regra: interna.regra };
        }
        // Tabela de primitivas imediatas.
        const tabela = {
            'ln(x)': ['x*ln(x)-x', 'Integração por partes: ∫ ln x dx = x ln x − x'],
            'abs(x)': ['x*abs(x)/2', 'Módulo: ∫ |x| dx = x|x|/2'],
            '1/(1+x^2)': ['arctg(x)', 'Imediata: ∫ 1/(1 + x²) dx = arctg x'],
            '1/(x^2+1)': ['arctg(x)', 'Imediata: ∫ 1/(1 + x²) dx = arctg x'],
            'x*e^x': ['(x-1)*e^x', 'Integração por partes: ∫ x eˣ dx = (x − 1)eˣ'],
            'e^x*x': ['(x-1)*e^x', 'Integração por partes: ∫ x eˣ dx = (x − 1)eˣ'],
            'cos(x)^2': ['x/2+sen(2*x)/4', 'Identidade cos² x = (1 + cos 2x)/2'],
            'sen(x)^2': ['x/2-sen(2*x)/4', 'Identidade sen² x = (1 − cos 2x)/2']
        };
        if (tabela[t]) return { expressao: tabela[t][0], regra: tabela[t][1] };
        // k/x e k/xⁿ: potência com expoente negativo.
        const reciproco = t.match(/^(\d+(?:\.\d+)?)\/x(?:\^(\d+(?:\.\d+)?)|\^\((\d+(?:\.\d+)?)\))?$/);
        if (reciproco) {
            const k = Number(reciproco[1]), n = -Number(reciproco[2] ?? reciproco[3] ?? 1);
            return n === -1 ? { expressao: `(${k})*ln(abs(x))`, regra: 'Potência n = −1 (logarítmica)' }
                : { expressao: `(${k})*x^(${n + 1})/(${n + 1})`, regra: 'Potência' };
        }
        // f·k e f/k com k numérico: a constante sai da integral.
        const porConstante = this.separarOperadorExterno(t, '*/');
        if (porConstante && Number.isFinite(Number(porConstante[2])) && Number(porConstante[2]) !== 0) {
            const interna = this.integrarElementar(porConstante[0], profundidade + 1);
            if (interna) return { expressao: `(${interna.expressao})${porConstante[1]}(${porConstante[2]})`, regra: interna.regra };
        }
        const produto = this.separarOperadorExterno(t, '*');
        if (produto && !produto[0].includes('x') && Number.isFinite(Number(produto[0]))) {
            const primitiva = this.integrarElementar(produto[2], profundidade + 1);
            if (primitiva) return { expressao: `(${produto[0]})*(${primitiva.expressao})`, regra: primitiva.regra };
        }
        // √x = x^(1/2); expoentes fracionários p/q também seguem a regra da potência.
        // A fração só vale entre parênteses: x^(2/3) é potência, x^2/3 é (x²)/3.
        const raiz = /^(?:sqrt\(x\)|√\(?x\)?)$/.test(t);
        const simples = t.match(/^x\^([+-]?\d+(?:\.\d+)?)$/);
        const entreParenteses = t.match(/^x\^\(([+-]?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?\)$/);
        const potencia = raiz || simples || entreParenteses;
        if (potencia) {
            const n = raiz ? 0.5 : simples ? Number(simples[1]) : Number(entreParenteses[1]) / Number(entreParenteses[2] ?? 1);
            return n === -1 ? { expressao: 'ln(abs(x))', regra: 'Potência n = −1 (logarítmica)' } :
                { expressao: `x^(${n + 1})/(${n + 1})`, regra: 'Potência' };
        }
        const chamada = t.match(/^(sen|sin|cos)\((.*)\)$/);
        const exponencial = t.match(/^e\^(.+)$/);
        if (chamada || exponencial) {
            const argumento = this.retirarParentesesExternos(chamada ? chamada[2] : exponencial[1]);
            const linear = argumento.match(/^([+-]?(?:\d+(?:\.\d+)?)?)\*?x(?:\/(\d+(?:\.\d+)?))?(?:[+-]\d+(?:\.\d+)?)?$/);
            if (!linear) return null;
            const a = (linear[1] === '-' ? -1 : linear[1] === '+' ? 1 : Number(linear[1] || 1)) / Number(linear[2] || 1);
            if (a === 0) return null;
            if (exponencial) return { expressao: `e^(${argumento})/(${a})`, regra: 'Exponencial' };
            return { expressao: `${chamada[1] === 'cos' ? 'sen' : '-cos'}(${argumento})/(${a})`, regra: 'Trigonométrica' };
        }
        return null;
    },

    calcularIntegral(expressao, a, b) {
        const fn = this.compilarFuncao(expressao);
        const primitiva = this.integrarElementar(expressao);
        const integrar = (n, pontoMedio = false) => {
            const h = (b - a) / n;
            if (pontoMedio) {
                let soma = 0;
                for (let i = 0; i < n; i++) soma += fn(a + (i + .5) * h);
                return soma * h;
            }
            let soma = fn(a) + fn(b);
            for (let i = 1; i < n; i++) soma += (i % 2 ? 4 : 2) * fn(a + i * h);
            return soma * h / 3;
        };
        if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a) > 1e6 || Math.abs(b) > 1e6) {
            return { valido: false, verificado: false, resultado: NaN, simpson: NaN, riemann: NaN, primitiva: null, mensagem: 'Use limites finitos entre −10⁶ e 10⁶.' };
        }
        const simpson = integrar(400), anterior = integrar(200), riemann = integrar(1000, true);
        const F = primitiva ? this.compilarFuncao(primitiva.expressao) : null;
        const resultado = F ? F(b) - F(a) : simpson;
        const tolerancia = 1e-4 * Math.max(1, Math.abs(resultado));
        const conferencia = this.verificarResultadoDuplo(resultado, riemann, tolerancia);
        const convergiu = this.verificarResultadoDuplo(simpson, anterior, tolerancia).aprovado;
        const bateComSimpson = this.verificarResultadoDuplo(resultado, simpson, tolerancia).aprovado;
        const valido = Number.isFinite(resultado) && Number.isFinite(simpson) && convergiu && bateComSimpson && conferencia.aprovado;
        return { valido, verificado: valido, resultado: valido ? resultado : NaN, simpson, riemann, primitiva,
            mensagem: valido ? (primitiva ? `Regra: ${primitiva.regra}. F(b) − F(a) conferido por Simpson e ponto médio.` : 'Aproximação numérica conferida por Simpson e ponto médio; primitiva não obtida.') : 'Integral não confirmada: há singularidade, entrada inválida ou falta de convergência. Não use este valor como resultado.' };
    },

    calcularGeometria(figura, p, u = 'cm') {
        // 2 casas para medidas comuns; valores pequenos mantêm 3 algarismos (0,003 cm não vira 0).
        const fmt = (v) => (v !== 0 && Math.abs(v) < 1 ? this.fmtCompleto(Number(v.toPrecision(3))) : this.fmt(v, 2));
        // Coeficiente de π só com "=" quando é exato: 25π, π/3, 4π/3. Senão, só a aproximação.
        const piExato = k => {
            if (k > 1e6) return null;
            if (Math.abs(k - Math.round(k)) < 1e-9) { const n = Math.round(k); return n === 1 ? 'π' : `${n}π`; }
            for (let q = 2; q <= 100; q++) { const n = Math.round(k * q); if (Math.abs(k - n / q) < 1e-9) return `${n === 1 ? '' : n}π/${q}`; }
            return null;
        };
        const comPi = (k, valor, unidade, rel = ' = ') => (piExato(k) ? `${rel}${piExato(k)} ≈ ${fmt(valor)} ${unidade}` : `${rel ? ' ' : ''}≈ ${fmt(valor)} ${unidade}`);
        const u2 = `${u}²`;
        const u3 = `${u}³`;

        // Uma medida nula, negativa ou ausente não é trocada por um valor padrão:
        // o resultado de outra figura seria exibido como se fosse o da entrada.
        const medidas = {
            circulo: [['Plana', 'Círculo'], { r: 'O raio r' }],
            quadrado: [['Plana', 'Quadrado'], { l: 'O lado L' }],
            retangulo: [['Plana', 'Retângulo'], { b: 'A base b', h: 'A altura h' }],
            triangulo: [['Plana', 'Triângulo'], { b: 'A base b', h: 'A altura h' }],
            trapezio: [['Plana', 'Trapézio'], { B: 'A base maior B', b: 'A base menor b', h: 'A altura h' }],
            losango: [['Plana', 'Losango'], { D: 'A diagonal maior D', d: 'A diagonal menor d' }],
            cubo: [['Espacial', 'Cubo'], { a: 'A aresta a' }],
            paralelepipedo: [['Espacial', 'Paralelepípedo'], { a: 'A dimensão a', b: 'A dimensão b', c: 'A dimensão c' }],
            esfera: [['Espacial', 'Esfera'], { r: 'O raio r' }],
            cilindro: [['Espacial', 'Cilindro'], { r: 'O raio r', h: 'A altura h' }],
            cone: [['Espacial', 'Cone'], { r: 'O raio r', h: 'A altura h' }]
        };
        if (medidas[figura]) {
            const [[categoria, nome], exigidas] = medidas[figura];
            const invalida = Object.keys(exigidas).find(chave => {
                const valor = p?.[chave];
                return valor === '' || valor === null || valor === undefined || !(Number(valor) > 0) || !Number.isFinite(Number(valor));
            });
            if (invalida) {
                const mensagemErro = `${exigidas[invalida]} deve ser um número maior que zero.`;
                return {
                    invalido: true, mensagemErro, categoria, nome, expressao: mensagemErro,
                    resPrincipal: 'Medida inválida', resSecundario: '', propriedades: [], formulas: [], verificacao: mensagemErro
                };
            }
            if (figura === 'trapezio' && Number(p.B) < Number(p.b)) {
                const mensagemErro = 'A base maior B deve ser maior ou igual à base menor b.';
                return { invalido: true, mensagemErro, categoria, nome, expressao: mensagemErro, resPrincipal: 'Medida inválida', resSecundario: '', propriedades: [], formulas: [], verificacao: mensagemErro };
            }
        }

        switch (figura) {
            case 'circulo': {
                const r = Number(p.r);
                const area = Math.PI * r * r;
                const perim = 2 * Math.PI * r;
                return {
                    categoria: 'Plana', nome: 'Círculo', expressao: `r = ${fmt(r)} ${u}`,
                    resPrincipal: `A${comPi(r * r, area, u2)}`,
                    resSecundario: `P${comPi(2 * r, perim, u)}`,
                    propriedades: [
                        { chave: 'Raio (r)', valor: `${fmt(r)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Diâmetro (d = 2r)', valor: `${fmt(2 * r)} ${u}`, cor: '#22C55E' },
                        { chave: 'Área Exata (πr²)', valor: `${piExato(r * r) ?? '≈ ' + fmt(r * r) + 'π'} ${u2}`, cor: '#22C55E' },
                        { chave: 'Área Aproximada', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Perímetro / Circunferência', valor: `${comPi(2 * r, perim, u, '')}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = π · r² = π · ${fmt(r)}²${comPi(r * r, area, u2)}`, `P = 2 · π · r = 2 · π · ${fmt(r)}${comPi(2 * r, perim, u)}`],
                    verificacao: `Razão A / P = r / 2 = ${fmt(area / perim)} ${u}`
                };
            }
            case 'quadrado': {
                const l = Number(p.l);
                const area = l * l;
                const perim = 4 * l;
                const diag = l * Math.SQRT2;
                return {
                    categoria: 'Plana', nome: 'Quadrado', expressao: `L = ${fmt(l)} ${u}`,
                    resPrincipal: `A = ${fmt(area)} ${u2}`,
                    resSecundario: `P = ${fmt(perim)} ${u}`,
                    propriedades: [
                        { chave: 'Lado (L)', valor: `${fmt(l)} ${u}`, cor: '#22C55E' },
                        { chave: 'Área (A = L²)', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Perímetro (P = 4L)', valor: `${fmt(perim)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Diagonal (d = L√2)', valor: `${fmt(diag)} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = L² = ${fmt(l)}² = ${fmt(area)} ${u2}`, `P = 4 · L = 4 · ${fmt(l)} = ${fmt(perim)} ${u}`, `d = L√2 ≈ ${fmt(diag)} ${u}`],
                    verificacao: ` √A = √${fmt(area)} = ${fmt(Math.sqrt(area))} ${u} (confere com L)`
                };
            }
            case 'retangulo': {
                const b = Number(p.b);
                const h = Number(p.h);
                const area = b * h;
                const perim = 2 * (b + h);
                const diag = Math.sqrt(b * b + h * h);
                return {
                    categoria: 'Plana', nome: 'Retângulo', expressao: `b = ${fmt(b)} ${u}, h = ${fmt(h)} ${u}`,
                    resPrincipal: `A = ${fmt(area)} ${u2}`,
                    resSecundario: `P = ${fmt(perim)} ${u}`,
                    propriedades: [
                        { chave: 'Base (b) e Altura (h)', valor: `${fmt(b)} ${u} × ${fmt(h)} ${u}`, cor: '#22C55E' },
                        { chave: 'Área (A = b · h)', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Perímetro (2b + 2h)', valor: `${fmt(perim)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Diagonal (Pitágoras)', valor: `${fmt(diag)} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = b · h = ${fmt(b)} · ${fmt(h)} = ${fmt(area)} ${u2}`, `P = 2(b + h) = 2(${fmt(b)} + ${fmt(h)}) = ${fmt(perim)} ${u}`],
                    verificacao: `Diagonal d = √(b² + h²) = √(${fmt(b * b + h * h)}) ≈ ${fmt(diag)} ${u}`
                };
            }
            case 'triangulo': {
                const b = Number(p.b);
                const h = Number(p.h);
                const area = (b * h) / 2;
                const ladoIso = Math.sqrt((b / 2) * (b / 2) + h * h);
                const perim = b + 2 * ladoIso;
                return {
                    categoria: 'Plana', nome: 'Triângulo', expressao: `b = ${fmt(b)} ${u}, h = ${fmt(h)} ${u}`,
                    resPrincipal: `A = ${fmt(area)} ${u2}`,
                    resSecundario: `P (isósceles) ≈ ${fmt(perim)} ${u}`,
                    propriedades: [
                        { chave: 'Base (b) e Altura (h)', valor: `${fmt(b)} ${u}, ${fmt(h)} ${u}`, cor: '#22C55E' },
                        { chave: 'Área (b · h / 2)', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Lados congruentes (isósceles)', valor: `${fmt(ladoIso)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Perímetro estimado', valor: `${fmt(perim)} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = (b · h) / 2 = (${fmt(b)} · ${fmt(h)}) / 2 = ${fmt(area)} ${u2}`, `P = b + 2·√((b/2)² + h²) ≈ ${fmt(perim)} ${u}`],
                    verificacao: `2·A / b = ${fmt((2 * area) / b)} ${u} (confere com a altura h)`
                };
            }
            case 'trapezio': {
                const B = Number(p.B);
                const b = Number(p.b);
                const h = Number(p.h);
                const area = ((B + b) * h) / 2;
                const lado = Math.sqrt(Math.pow((B - b) / 2, 2) + h * h);
                const perim = B + b + 2 * lado;
                return {
                    categoria: 'Plana', nome: 'Trapézio', expressao: `B = ${fmt(B)}, b = ${fmt(b)}, h = ${fmt(h)} ${u}`,
                    resPrincipal: `A = ${fmt(area)} ${u2}`,
                    resSecundario: `P ≈ ${fmt(perim)} ${u}`,
                    propriedades: [
                        { chave: 'Base Maior (B) e Menor (b)', valor: `${fmt(B)} ${u} e ${fmt(b)} ${u}`, cor: '#22C55E' },
                        { chave: 'Base Média ((B+b)/2)', valor: `${fmt((B + b) / 2)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Área ((B + b)·h / 2)', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Perímetro (isósceles)', valor: `${fmt(perim)} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = ((B + b) · h) / 2 = ((${fmt(B)} + ${fmt(b)}) · ${fmt(h)}) / 2 = ${fmt(area)} ${u2}`, `P = B + b + 2L ≈ ${fmt(perim)} ${u}`],
                    verificacao: `Base média × altura = ${fmt((B + b) / 2)} × ${fmt(h)} = ${fmt(area)} ${u2}`
                };
            }
            case 'losango': {
                const D = Number(p.D);
                const d = Number(p.d);
                const area = (D * d) / 2;
                const lado = Math.sqrt((D / 2) * (D / 2) + (d / 2) * (d / 2));
                const perim = 4 * lado;
                return {
                    categoria: 'Plana', nome: 'Losango', expressao: `D = ${fmt(D)} ${u}, d = ${fmt(d)} ${u}`,
                    resPrincipal: `A = ${fmt(area)} ${u2}`,
                    resSecundario: `P = ${fmt(perim)} ${u}`,
                    propriedades: [
                        { chave: 'Diagonal Maior (D) e Menor (d)', valor: `${fmt(D)} ${u} e ${fmt(d)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Lado (Pitágoras)', valor: `${fmt(lado)} ${u}`, cor: '#22C55E' },
                        { chave: 'Área (D · d / 2)', valor: `${fmt(area)} ${u2}`, cor: '#22C55E' },
                        { chave: 'Perímetro (4L)', valor: `${fmt(perim)} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`A = (D · d) / 2 = (${fmt(D)} · ${fmt(d)}) / 2 = ${fmt(area)} ${u2}`, `L = √((D/2)² + (d/2)²) = ${fmt(lado)} ${u} ⇒ P = ${fmt(perim)} ${u}`],
                    verificacao: `4 triângulos retângulos de área ${fmt(area / 4)} ${u2} = ${fmt(area)} ${u2}`
                };
            }
            case 'cubo': {
                const a = Number(p.a);
                const areaTotal = 6 * a * a;
                const vol = a * a * a;
                return {
                    categoria: 'Espacial', nome: 'Cubo', expressao: `a = ${fmt(a)} ${u}`,
                    resPrincipal: `V = ${fmt(vol)} ${u3}`,
                    resSecundario: `A_total = ${fmt(areaTotal)} ${u2}`,
                    propriedades: [
                        { chave: 'Aresta (a)', valor: `${fmt(a)} ${u}`, cor: '#22C55E' },
                        { chave: 'Volume (V = a³)', valor: `${fmt(vol)} ${u3}`, cor: '#22C55E' },
                        { chave: 'Área Total (6a²)', valor: `${fmt(areaTotal)} ${u2}`, cor: '#3B82F6' },
                        { chave: 'Diagonal Espacial (a√3)', valor: `${fmt(a * Math.sqrt(3))} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`V = a³ = ${fmt(a)}³ = ${fmt(vol)} ${u3}`, `A_total = 6 · a² = 6 · ${fmt(a * a)} = ${fmt(areaTotal)} ${u2}`],
                    verificacao: `∛V = ∛${fmt(vol)} = ${fmt(a)} ${u}`
                };
            }
            case 'paralelepipedo': {
                const a = Number(p.a);
                const b = Number(p.b);
                const c = Number(p.c);
                const vol = a * b * c;
                const areaTotal = 2 * (a * b + a * c + b * c);
                return {
                    categoria: 'Espacial', nome: 'Paralelepípedo', expressao: `${fmt(a)} × ${fmt(b)} × ${fmt(c)} ${u}`,
                    resPrincipal: `V = ${fmt(vol)} ${u3}`,
                    resSecundario: `A_total = ${fmt(areaTotal)} ${u2}`,
                    propriedades: [
                        { chave: 'Dimensões (a, b, c)', valor: `${fmt(a)}, ${fmt(b)}, ${fmt(c)} ${u}`, cor: '#22C55E' },
                        { chave: 'Volume (a · b · c)', valor: `${fmt(vol)} ${u3}`, cor: '#22C55E' },
                        { chave: 'Área Total 2(ab+ac+bc)', valor: `${fmt(areaTotal)} ${u2}`, cor: '#3B82F6' },
                        { chave: 'Diagonal √(a²+b²+c²)', valor: `${fmt(Math.sqrt(a * a + b * b + c * c))} ${u}`, cor: '#F59E0B' }
                    ],
                    formulas: [`V = a · b · c = ${fmt(a)} · ${fmt(b)} · ${fmt(c)} = ${fmt(vol)} ${u3}`, `A_t = 2(ab + ac + bc) = ${fmt(areaTotal)} ${u2}`],
                    verificacao: `Área da base (${fmt(a * b)}) × altura (${fmt(c)}) = ${fmt(vol)} ${u3}`
                };
            }
            case 'esfera': {
                const r = Number(p.r);
                const vol = (4 / 3) * Math.PI * Math.pow(r, 3);
                const area = 4 * Math.PI * r * r;
                return {
                    categoria: 'Espacial', nome: 'Esfera', expressao: `r = ${fmt(r)} ${u}`,
                    resPrincipal: `V${comPi((4 / 3) * r * r * r, vol, u3)}`,
                    resSecundario: `A${comPi(4 * r * r, area, u2)}`,
                    propriedades: [
                        { chave: 'Raio (r)', valor: `${fmt(r)} ${u}`, cor: '#F59E0B' },
                        { chave: 'Volume (4/3 πr³)', valor: `${fmt(vol)} ${u3}`, cor: '#22C55E' },
                        { chave: 'Área Superficial (4πr²)', valor: `${comPi(4 * r * r, area, u2, '')}`, cor: '#3B82F6' }
                    ],
                    formulas: [`V = (4/3)πr³ = (4/3)π(${fmt(r)}³) ≈ ${fmt(vol)} ${u3}`, `A = 4πr² = 4π(${fmt(r)}²)${comPi(4 * r * r, area, u2)}`],
                    verificacao: `Derivada de V em relação a r: dV/dr = 4πr² = A`
                };
            }
            case 'cilindro': {
                const r = Number(p.r);
                const h = Number(p.h);
                const vol = Math.PI * r * r * h;
                const areaTotal = 2 * Math.PI * r * (r + h);
                return {
                    categoria: 'Espacial', nome: 'Cilindro', expressao: `r = ${fmt(r)} ${u}, h = ${fmt(h)} ${u}`,
                    resPrincipal: `V${comPi(r * r * h, vol, u3)}`,
                    resSecundario: `A_t ≈ ${fmt(areaTotal)} ${u2}`,
                    propriedades: [
                        { chave: 'Raio (r) e Altura (h)', valor: `${fmt(r)} ${u} e ${fmt(h)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Volume (πr²h)', valor: `${comPi(r * r * h, vol, u3, '')}`, cor: '#22C55E' },
                        { chave: 'Área Lateral (2πrh)', valor: `${fmt(2 * Math.PI * r * h)} ${u2}`, cor: '#F59E0B' },
                        { chave: 'Área Total 2πr(r+h)', valor: `${fmt(areaTotal)} ${u2}`, cor: '#3B82F6' }
                    ],
                    formulas: [`V = π · r² · h = π · ${fmt(r)}² · ${fmt(h)}${comPi(r * r * h, vol, u3)}`, `A_total = 2πr(r + h) ≈ ${fmt(areaTotal)} ${u2}`],
                    verificacao: `A_base (${fmt(Math.PI * r * r)}) × h (${fmt(h)}) = ${fmt(vol)} ${u3}`
                };
            }
            case 'cone': {
                const r = Number(p.r);
                const h = Number(p.h);
                const g = Math.sqrt(r * r + h * h);
                const vol = (Math.PI * r * r * h) / 3;
                const areaTotal = Math.PI * r * (r + g);
                return {
                    categoria: 'Espacial', nome: 'Cone', expressao: `r = ${fmt(r)} ${u}, h = ${fmt(h)} ${u}`,
                    resPrincipal: `V${comPi((r * r * h) / 3, vol, u3)}`,
                    resSecundario: `A_t ≈ ${fmt(areaTotal)} ${u2}`,
                    propriedades: [
                        { chave: 'Raio (r) e Altura (h)', valor: `${fmt(r)} ${u} e ${fmt(h)} ${u}`, cor: '#3B82F6' },
                        { chave: 'Geratriz (g = √(r²+h²))', valor: `${fmt(g)} ${u}`, cor: '#22C55E' },
                        { chave: 'Volume (πr²h / 3)', valor: `${fmt(vol)} ${u3}`, cor: '#22C55E' },
                        { chave: 'Área Total πr(r+g)', valor: `${fmt(areaTotal)} ${u2}`, cor: '#F59E0B' }
                    ],
                    formulas: [`g = √(${fmt(r)}² + ${fmt(h)}²) = ${fmt(g)} ${u}`, `V = (π · r² · h) / 3 ≈ ${fmt(vol)} ${u3}`, `A_t = π · r · (r + g) ≈ ${fmt(areaTotal)} ${u2}`],
                    verificacao: `Relação Pitagórica: r² + h² = ${fmt(r * r + h * h)} = g²`
                };
            }
        }
    },

    /**
     * Módulo 09 — Vetores no plano. Os textos usam fmtCompleto: 0,1 + 0,2 = 0,3.
     */
    calcularVetores(vetorU, vetorV) {
        // Campo vazio é ausência de dado (NaN), não 0 nem concatenação de texto.
        const ler = c => (c === '' || c === null || c === undefined ? NaN : Number(c));
        const u = { x: ler(vetorU?.x), y: ler(vetorU?.y) }, v = { x: ler(vetorV?.x), y: ler(vetorV?.y) };
        const f = n => (Number.isFinite(n) ? this.fmtCompleto(n) : '—');
        const limpar = n => { const r = Number(n.toPrecision(12)); return r === 0 ? 0 : r; };
        const soma = { x: limpar(u.x + v.x), y: limpar(u.y + v.y) };
        const sub = { x: limpar(u.x - v.x), y: limpar(u.y - v.y) };
        const escalar = limpar(u.x * v.x + u.y * v.y);
        const modU = Math.hypot(u.x, u.y), modV = Math.hypot(v.x, v.y);
        // Com um vetor nulo, a direção não existe e o ângulo é indefinido.
        // Paralelos (u × v = 0) dão 0° ou 180° exatos, sem resíduo do arco-cosseno.
        const vetorial = u.x * v.y - u.y * v.x;
        const paralelos = Math.abs(vetorial) <= 1e-12 * modU * modV;
        const angulo = modU > 0 && modV > 0
            ? (paralelos ? (escalar > 0 ? 0 : 180) : limpar(Math.acos(Math.max(-1, Math.min(1, escalar / (modU * modV)))) * 180 / Math.PI))
            : NaN;
        return {
            soma, sub, escalar, modU, modV, angulo,
            textos: {
                soma: `u + v = (${f(soma.x)}${this._sep(f(soma.x), f(soma.y))} ${f(soma.y)})`,
                subtracao: `u − v = (${f(sub.x)}${this._sep(f(sub.x), f(sub.y))} ${f(sub.y)})`,
                escalar: `u · v = ${f(escalar)}`,
                modulo: `|u| = ${this.fmt(modU, 4)}  •  |v| = ${this.fmt(modV, 4)}`,
                angulo: Number.isNaN(angulo)
                    ? 'θ: Indefinido (vetor nulo não tem direção)'
                    : `θ ${Number.isInteger(angulo) ? '=' : '≈'} ${this.fmt(angulo, 2)}°`
            }
        };
    },

    /**
     * Módulo 09 — Matrizes quadradas 2×2 ou 3×3: soma, subtração, produto,
     * determinante, transposta e inversa (adjunta / determinante).
     */
    calcularMatriz(operacao, matrizA, matrizB, n = 2) {
        const limpar = v => { const r = Number(Number(v).toPrecision(12)); return r === 0 ? 0 : r; };
        const ler = c => (c === '' || c === null || c === undefined ? NaN : Number(c));
        const recortar = M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ler(M?.[i]?.[j])));
        const A = recortar(matrizA), B = recortar(matrizB);
        const f = v => this.fmtCompleto(v);
        const det = M => M.length === 2
            ? M[0][0] * M[1][1] - M[0][1] * M[1][0]
            : M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1])
            - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0])
            + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
        const menor = (M, l, c) => M.filter((_, i) => i !== l).map(linha => linha.filter((_, j) => j !== c));
        const detA = limpar(det(A));
        // Singular quando det é desprezível diante da escala dos elementos (não só det === 0).
        // Escala relativa: [[10⁻⁷, 0], [0, 10⁻⁷]] é invertível, embora det = 10⁻¹⁴.
        const escala = Math.max(...A.flat().map(Math.abs)) ** n;
        const invertivel = escala > 0 && Math.abs(det(A)) > 1e-12 * escala;
        const fp = v => (v < 0 ? `(${f(v)})` : f(v));
        const mapa = fn => A.map((linha, i) => linha.map((_, j) => limpar(fn(i, j))));
        const comoTexto = M => `[${M.map(linha => linha.map(f).join(', ')).join('; ')}]`;
        let C = null, passos = [], resumo = '';
        if (operacao === 'multiplicacao') {
            C = mapa((i, j) => A[i].reduce((s, a, k) => s + a * B[k][j], 0));
            passos = A.map((linha, i) => ({
                titulo: `Linha ${i + 1} de A × colunas de B`,
                math: C[i].map((valor, j) => `c${'₁₂₃'[i]}${'₁₂₃'[j]} = ${linha.map((a, k) => `${fp(a)}·${fp(B[k][j])}`).join(' + ')} = ${f(valor)}`).join('   |   ')
            }));
            resumo = `A · B = ${comoTexto(C)}`;
        } else if (operacao === 'soma' || operacao === 'subtracao') {
            const s = operacao === 'soma' ? 1 : -1;
            C = mapa((i, j) => A[i][j] + s * B[i][j]);
            passos = [{ titulo: `${s > 0 ? 'Soma' : 'Subtração'} elemento a elemento (aᵢⱼ ${s > 0 ? '+' : '−'} bᵢⱼ)`, math: comoTexto(C) }];
            resumo = `A ${s > 0 ? '+' : '−'} B = ${comoTexto(C)}`;
        } else if (operacao === 'transposta') {
            C = mapa((i, j) => A[j][i]);
            passos = [{ titulo: 'Permutar linhas por colunas de A (Aᵀ)', math: comoTexto(C) }];
            resumo = `Aᵀ = ${comoTexto(C)}`;
        } else if (operacao === 'inversa') {
            if (invertivel) {
                const d = det(A);
                C = n === 2
                    ? mapa((i, j) => (i === j ? A[1 - i][1 - j] : -A[i][j]) / d)
                    : mapa((i, j) => ((i + j) % 2 ? -1 : 1) * det(menor(A, j, i)) / d);
            }
            passos = [{
                titulo: `Inversa A⁻¹ = (1/det(A)) · adj(A), com det(A) = ${f(detA)}`,
                math: invertivel ? 'Matriz invertível (det ≠ 0)' : 'Matriz singular (det ≈ 0): não admite inversa'
            }];
            resumo = invertivel ? `A⁻¹ = ${comoTexto(C)}` : 'A é singular: não admite inversa';
        } else {
            passos = [{
                titulo: n === 2 ? 'Determinante 2×2 (diagonal principal − secundária)' : 'Determinante 3×3 (Laplace pela 1ª linha)',
                math: n === 2
                    ? `det(A) = (${fp(A[0][0])}·${fp(A[1][1])}) − (${fp(A[0][1])}·${fp(A[1][0])}) = ${f(detA)}`
                    : `det(A) = ${A[0].map((a, j) => `${j % 2 ? '−' : '+'} ${fp(a)}·${fp(limpar(det(menor(A, 0, j))))}`).join(' ').replace(/^\+ /, '')} = ${f(detA)}`
            }];
            resumo = `det(A) = ${f(detA)}`;
        }
        return { n, A, B, C, det: detA, textoDet: f(detA), invertivel, textos: C && C.map(linha => linha.map(f)), passos, resumo, traco: limpar(A.reduce((s, linha, i) => s + linha[i], 0)) };
    },

    /**
     * Módulo 10 — Calculadora Estatística Real em JS.
     */
    calcularEstatistica(textoDados, tipoVariancia = 'populacional') {
        // Com ";" como separador, a vírgula é decimal (1,5; 2,5). Sem ";", a vírgula
        // separa os dados, como indica o rótulo do campo (4, 6, 8).
        const texto = String(textoDados || '');
        const decimalComVirgula = texto.includes(';');
        // Itens vazios ("4, 6, 8,") não viram 0: Number('') === 0.
        const itens = texto
            .split(decimalComVirgula ? /[;\n]+/ : /[,\s]+/)
            .map(s => s.trim().replace(/^[−–]/, '-'))
            .filter(s => s !== '');
        // Nenhum dado é descartado em silêncio: "abc" ou "2, 3" num item com ";" é erro explicado.
        const invalidos = itens.filter(s => !Number.isFinite(Number(decimalComVirgula ? s.replace(',', '.') : s)) || (decimalComVirgula && (s.match(/,/g) || []).length > 1));
        if (invalidos.length) {
            const exemplo = invalidos[0];
            const dica = decimalComVirgula && exemplo.includes(',')
                ? 'Com ";" separando os dados, a vírgula é decimal: escreva 1,5; 2; 3.'
                : 'Separe os dados por vírgula (4, 6, 8) ou, para decimais com vírgula, por ponto e vírgula (1,5; 2,5).';
            return { valido: false, mensagem: `"${exemplo}" não é um número. ${dica}` };
        }
        // "1,5 2,5" é ambíguo: vírgula colada entre dígitos e dados separados por espaço.
        if (!decimalComVirgula && /\d,\d/.test(texto) && /\d\s+\d/.test(texto)) {
            return { valido: false, mensagem: 'A vírgula entre dígitos é ambígua aqui. Para decimais com vírgula, separe os dados por ponto e vírgula (1,5; 2,5).' };
        }
        const numeros = itens.map(s => Number(decimalComVirgula ? s.replace(',', '.') : s));

        if (numeros.length === 0) {
            return { valido: false, mensagem: 'Insira pelo menos um número.' };
        }

        const ordenados = [...numeros].sort((a, b) => a - b);
        const n = ordenados.length;
        const soma = ordenados.reduce((acc, v) => acc + v, 0);
        const media = soma / n;

        // Mediana
        const meio = Math.floor(n / 2);
        const mediana = n % 2 === 1 ? ordenados[meio] : (ordenados[meio - 1] + ordenados[meio]) / 2;

        // Frequências e Moda
        const mapaFreq = new Map();
        ordenados.forEach(v => mapaFreq.set(v, (mapaFreq.get(v) || 0) + 1));
        const frequencias = Array.from(mapaFreq.entries()).map(([valor, freq]) => ({
            valor,
            freq,
            relativa: ((freq / n) * 100).toFixed(1).replace('.', ',') + '%'
        }));

        const maxF = Math.max(...frequencias.map(f => f.freq));
        const modas = frequencias.filter(f => f.freq === maxF).map(f => this.fmtCompleto(f.valor));
        // Todos com a mesma frequência (1 2 3 ou 1 1 2 2 3 3): não há valor mais frequente.
        const textoModa = frequencias.length > 1 && modas.length === frequencias.length ? 'Amodal'
            : modas.length > 1 ? `${modas.slice(0, -1).join(', ')} e ${modas[modas.length - 1]}` : modas[0];

        const amplitude = ordenados[n - 1] - ordenados[0];
        const somaDesviosQuad = ordenados.reduce((acc, v) => acc + Math.pow(v - media, 2), 0);
        // A variância amostral divide por n − 1: com um único dado ela não existe.
        const divisor = tipoVariancia === 'amostral' ? n - 1 : n;
        const variancia = divisor > 0 ? somaDesviosQuad / divisor : NaN;
        const desvioPadrao = Math.sqrt(variancia);

        return {
            valido: true,
            n,
            soma,
            media,
            mediana,
            moda: textoModa,
            amplitude,
            variancia,
            desvioPadrao,
            tipoVariancia,
            ordenados,
            frequencias
        };
    },

    /**
     * Avalia o valor digitado em um quadradinho da "Fórmula pronta" (.formula-slot).
     * Aceita inteiros (2, -4), decimais (1,5 ou 1.5), frações (1/2, -3/4) e
     * expressões matemáticas completas quando o modo "fx" está ativo (ex.: 2*sen(pi/6), sqrt(9)).
     */
    avaliarSlotValor(valorBruto, padrao = 0) {
        if (valorBruto === null || valorBruto === undefined) return { valido: false, valor: padrao, erro: 'Campo vazio' };
        const str = String(valorBruto).trim().replace(/−/g, '-');
        if (!str) return { valido: false, valor: padrao, erro: 'Digite um valor' };

        // 1. Número direto (inteiro ou decimal com vírgula/ponto)
        const strPonto = str.replace(',', '.');
        if (/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(strPonto)) {
            const num = Number(strPonto);
            return { valido: Number.isFinite(num), valor: num, textoFormatado: str };
        }

        // 2. Fração simples a/b
        const matchFrac = strPonto.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
        if (matchFrac) {
            const num = Number(matchFrac[1]);
            const den = Number(matchFrac[2]);
            if (Math.abs(den) < 1e-12) {
                return { valido: false, valor: padrao, erro: 'Divisão por zero na fração' };
            }
            return { valido: true, valor: num / den, textoFormatado: str };
        }

        // 3. Expressão matemática (ex.: 2*sen(pi/6), sqrt(2), pi/4, e^2)
        const fn = this.compilarFuncao(str, 'x');
        if (fn) {
            const val = fn(1);
            if (Number.isFinite(val)) {
                return { valido: true, valor: val, textoFormatado: str, ehExpressao: true };
            }
        }

        return { valido: false, valor: padrao, erro: 'Valor ou expressão inválida' };
    },

    /**
     * Valida uma expressão digitada no modo "Normal" em português claro,
     * detectando parênteses abertos, operadores incompletos e sugerindo correção.
     */
    validarExpressaoNormal(exprStr) {
        const s = String(exprStr || '').trim();
        if (!s) {
            return { valido: false, mensagem: 'Digite uma fórmula ou expressão matemática.', corrigida: 'x^2 - 4x - 5' };
        }

        let saldoParenteses = 0;
        for (const ch of s) {
            if (ch === '(') saldoParenteses++;
            else if (ch === ')') saldoParenteses--;
        }

        if (saldoParenteses > 0) {
            return {
                valido: false,
                mensagem: `Falta fechar ${saldoParenteses === 1 ? 'um parêntese' : saldoParenteses + ' parênteses'}. Quer que eu feche?`,
                corrigida: s + ')'.repeat(saldoParenteses)
            };
        }
        if (saldoParenteses < 0) {
            return {
                valido: false,
                mensagem: 'Há um parêntese fechado a mais sem abertura correspondente.',
                corrigida: '('.repeat(-saldoParenteses) + s
            };
        }

        if (/[\+\-\*\/\^]$/.test(s)) {
            return {
                valido: false,
                mensagem: 'Falta um número ou variável depois do último sinal.',
                corrigida: s + '1'
            };
        }

        if (/\/\s*0(?![.\d])/.test(s)) {
            return {
                valido: false,
                mensagem: 'Divisão por zero detectada: o denominador não pode ser 0.',
                corrigida: s.replace(/\/\s*0(?![.\d])/, '/ 1')
            };
        }

        const erroSintaxe = this.validarSintaxeSegura(s);
        if (erroSintaxe) return { valido: false, mensagem: erroSintaxe, corrigida: s };
        return { valido: true, mensagem: '', corrigida: s };
    },

    /**
     * Converte os quadradinhos do modo "Fórmula pronta" em texto matemático para o modo "Normal".
     */
    converterSlotsParaTexto(modulo, subtipo, slots = {}) {
        const g = (ch, def = 1) => (slots[ch] !== undefined ? slots[ch] : def);
        const fmtSinal = (n) => {
            const v = Number(n);
            if (Number.isNaN(v)) return `+ ${n}`;
            return v >= 0 ? `+ ${v}` : `- ${Math.abs(v)}`;
        };

        if (modulo === 'funcoes') {
            switch (subtipo) {
                case 'constante': return `${g('b', 4)}`;
                case 'afim': return `${g('a', 2)}x ${fmtSinal(g('b', -4))}`;
                case 'linear': return `${g('a', 1.5)}x`;
                case 'quadratica': return `${g('a', 1)}x^2 ${fmtSinal(g('b', -4))}x ${fmtSinal(g('c', -5))}`;
                case 'canonica': return `${g('a', 1)}*(x - (${g('h', 2)}))^2 ${fmtSinal(g('k', -9))}`;
                case 'fatorada': return `${g('a', 1)}*(x - (${g('x1', -1)}))*(x - (${g('x2', 5)}))`;
                case 'modular': return `${g('a', 1)}*|x - ${g('h', 2)}| ${fmtSinal(g('k', -3))}`;
                case 'exponencial': return `${g('C', 1)} * (${g('a', 2)})^x`;
                case 'juros': return `${g('C', 1000)} * (1 + ${g('i', 0.1)})^x`;
                case 'logaritmica': return `log_${g('a', 2)}(x)`;
                case 'trigonometrica': return `${g('A', 1)}*${g('func', 'sen')}(${g('B', 1)}x ${fmtSinal(g('C', 0))}) ${fmtSinal(g('D', 0))}`;
                default: return `${g('a', 1)}x^2 ${fmtSinal(g('b', -4))}x ${fmtSinal(g('c', -5))}`;
            }
        }
        if (modulo === 'algebra') {
            return `${g('a', 1)}x^2 ${fmtSinal(g('b', -5))}x ${fmtSinal(g('c', 6))} = 0`;
        }
        if (modulo === 'limites') {
            return `(${g('a', 1)}x^2 ${fmtSinal(g('b', -4))}) / (${g('c', 1)}x ${fmtSinal(g('d', -2))})`;
        }
        if (modulo === 'derivadas') {
            return `${g('a', 1)}x^${g('n', 3)} ${fmtSinal(g('b', -3))}x`;
        }
        if (modulo === 'integrais') {
            return `${g('a', 1)}x^${g('n', 2)}`;
        }
        return String(slots.expressao || 'x^2 - 4x - 5');
    },

    /**
     * Tenta converter uma expressão digitada no modo "Normal" (ex.: 2x^2 - 8x + 6)
     * para os quadradinhos correspondentes no modo "Fórmula pronta".
     */
    converterTextoParaSlots(exprStr, modulo = 'funcoes') {
        const limpo = String(exprStr || '')
            .replace(/f\s*\(\s*x\s*\)\s*=/i, '')
            .replace(/=\s*0\s*$/, '')
            .replace(/²/g, '^2')
            .replace(/³/g, '^3')
            .replace(/−/g, '-')
            .replace(/\s+/g, '');

        // Reconhece também termos ausentes: x², x² − 1, 2x e constantes.
        const polinomio = limpo.replace(/(\d)\*x/g, '$1x');
        const termos = polinomio.match(/[+-]?[^+-]+/g) || [];
        const coeficientes = { a: 0, b: 0, c: 0 };
        let reconhecido = termos.length > 0;
        for (const termo of termos) {
            const monomio = termo.match(/^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)?)x(?:\^(2))?$/);
            if (monomio) {
                const valor = monomio[1] === '-' ? -1 : Number((monomio[1] || '1').replace(',', '.'));
                coeficientes[monomio[2] ? 'a' : 'b'] += monomio[1] === '+' ? 1 : valor;
            } else if (/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(termo)) coeficientes.c += Number(termo.replace(',', '.'));
            else { reconhecido = false; break; }
        }
        if (reconhecido) {
            if (coeficientes.a !== 0) return { reconhecido: true, subtipo: 'quadratica', slots: coeficientes };
            if (coeficientes.b !== 0) return { reconhecido: true, subtipo: coeficientes.c === 0 ? 'linear' : 'afim', slots: { a: coeficientes.b, b: coeficientes.c } };
            return { reconhecido: true, subtipo: 'constante', slots: { b: coeficientes.c } };
        }

        // Detecta quadrática ax^2 + bx + c
        const quadMatch = limpo.match(/^([+-]?\d*(?:[.,]\d+)?)x\^2([+-]\d*(?:[.,]\d+)?)x([+-]\d+(?:[.,]\d+)?)$/i);
        if (quadMatch) {
            const parseCoef = (s, padrao = 1) => {
                if (!s || s === '+') return padrao;
                if (s === '-') return -padrao;
                return Number(s.replace(',', '.'));
            };
            return {
                reconhecido: true,
                subtipo: 'quadratica',
                slots: {
                    a: parseCoef(quadMatch[1], 1),
                    b: parseCoef(quadMatch[2], 1),
                    c: parseCoef(quadMatch[3], 0)
                }
            };
        }

        // Detecta afim ax + b
        const afimMatch = limpo.match(/^([+-]?\d*(?:[.,]\d+)?)x([+-]\d+(?:[.,]\d+)?)$/i);
        if (afimMatch) {
            const parseCoef = (s, padrao = 1) => {
                if (!s || s === '+') return padrao;
                if (s === '-') return -padrao;
                return Number(s.replace(',', '.'));
            };
            return {
                reconhecido: true,
                subtipo: 'afim',
                slots: {
                    a: parseCoef(afimMatch[1], 1),
                    b: parseCoef(afimMatch[2], 0)
                }
            };
        }

        // Detecta potência simples ax^n (Derivadas / Integrais)
        const potMatch = limpo.match(/^([+-]?\d*(?:[.,]\d+)?)x\^([+-]?\d+(?:[.,]\d+)?)$/i);
        if (potMatch) {
            const a = (!potMatch[1] || potMatch[1] === '+') ? 1 : (potMatch[1] === '-' ? -1 : Number(potMatch[1].replace(',', '.')));
            const n = Number(potMatch[2].replace(',', '.'));
            return {
                reconhecido: true,
                subtipo: 'potencia',
                slots: { a, n, b: 0 }
            };
        }

        return { reconhecido: false };
    },

    /**
     * Retorna uma explicação em linguagem simples + exemplo da vida real
     * para o botão "Explicar" em qualquer módulo.
     */
    obterExplicacaoVidaReal(modulo, subtipo = '') {
        const mapa = {
            funcoes: {
                titulo: 'O que essa função significa na prática?',
                resumo: 'Uma função é uma máquina que transforma uma entrada (x) em um resultado único f(x). Na função quadrática, o gráfico faz uma curva em formato de U chamada parábola.',
                exemplo: 'Vida real: quando você chuta uma bola ou joga água com uma mangueira, o caminho no ar é uma parábola! As raízes são onde a bola sai do chão e onde ela cai, e o vértice é a altura máxima que ela atinge.'
            },
            algebra: {
                titulo: 'O que significa resolver uma equação?',
                resumo: 'Resolver uma equação é descobrir qual valor secreto de x faz os dois lados da balança ficarem iguais (darem zero).',
                exemplo: 'Vida real: se uma empresa tem lucro L(x) = x² − 5x + 6, achar as raízes (x = 2 e x = 3) mostra exatamente as quantidades onde a empresa empata seus custos (lucro zero).'
            },
            limites: {
                titulo: 'O que é um Limite sem complicação?',
                resumo: 'O limite olha para onde o valor de y está caminhando quando x chega bem pertinho de um ponto — mesmo que naquele ponto exato exista um "buraco" (divisão 0/0).',
                exemplo: 'Vida real: imagine o velocímetro de um carro aproximando-se de um radar. Mesmo que você não olhe o instante exato, observar os milésimos antes e depois revela a velocidade para a qual o carro tendia.'
            },
            derivadas: {
                titulo: 'O que a Derivada mede de verdade?',
                resumo: 'A derivada f\'(x) é a velocidade instantânea de mudança da função e a inclinação da reta tangente naquele ponto. Quando f\'(x) = 0, a curva parou de subir ou descer (ponto de máximo ou mínimo).',
                exemplo: 'Vida real: se f(x) é a distância percorrida por um carro no tempo, a derivada f\'(x) é exatamente o que aparece no velocímetro naquele segundo.'
            },
            integrais: {
                titulo: 'O que a Integral calcula?',
                resumo: 'A integral soma infinitos pedacinhos muito finos debaixo da curva para descobrir o total acumulado (a área exata entre o gráfico e o eixo x).',
                exemplo: 'Vida real: se você sabe a vazão de água (litros por minuto) que entra numa caixa d\'água a cada instante, a integral soma tudo para dizer quantos litros entraram no total.'
            },
            geometria: {
                titulo: 'Para que servem Área, Perímetro e Volume?',
                resumo: 'O perímetro mede o contorno (cerca), a área mede a superfície interna (piso) e o volume mede a capacidade em 3 dimensões.',
                exemplo: 'Vida real: ao reformar um quarto, o rodapé usa o perímetro (m), a quantidade de porcelanato usa a área (m²) e o ar-condicionado é escolhido pelo volume de ar (m³).'
            },
            trigonometria: {
                titulo: 'Como Seno, Cosseno e Tangente funcionam?',
                resumo: 'No círculo de raio 1, o cosseno é a sombra horizontal (eixo x) e o seno é a altura vertical (eixo y) do ponto conforme o ângulo gira.',
                exemplo: 'Vida real: ondas sonoras, corrente elétrica alternada da tomada e o movimento de uma roda-gigante seguem exatamente a curva de seno e cosseno.'
            },
            vetores: {
                titulo: 'O que Vetores e Matrizes representam?',
                resumo: 'Um vetor tem tamanho, direção e sentido (como uma seta de força). Uma matriz é uma tabela organizada que transforma ou resolve vários dados de uma vez.',
                exemplo: 'Vida real: em jogos 3D e GPS, sua posição e velocidade são vetores (u + v), e girar a câmera na tela é feito multiplicando matrizes!'
            },
            estatistica: {
                titulo: 'Como ler Média, Mediana e Desvio Padrão?',
                resumo: 'A média é o ponto de equilíbrio, a mediana é o valor bem no meio da fila ordenada, e o desvio padrão diz se os números estão juntinhos ou espalhados.',
                exemplo: 'Vida real: se duas turmas têm média 7,0, mas uma tem desvio padrão 0,5 e outra 3,0, a primeira turma é super homogênea e a segunda tem notas muito distantes entre si.'
            },
            modelagem: {
                titulo: 'O que é Modelagem Matemática?',
                resumo: 'É traduzir um problema do mundo real (finanças, biologia, física) em uma fórmula para prever o futuro antes de acontecer.',
                exemplo: 'Vida real: calcular juros compostos ou a duplicação de uma colônia de bactérias permite prever exatamente quando um investimento ou população vai dobrar.'
            },
            cientifica: {
                titulo: 'Exato Simbólico vs. Aproximação Decimal',
                resumo: 'A calculadora mostra tanto o valor decimal quanto a fração/raiz exata para você não perder precisão nos passos intermediários.',
                exemplo: 'Vida real: em engenharia, arredondar cedo demais acumula erros; manter 1/3 ou π até o fim garante precisão máxima.'
            }
        };
        return mapa[modulo] || mapa.funcoes;
    }
};

/* ============================================================================
   RESOLVEDOR DE EQUAÇÕES EM x (Álgebra → "Resolver equação")
   Cada passo cita a propriedade usada: passar para o outro lado, inverter,
   elevar os dois lados, tirar a raiz, aplicar logaritmo... Toda solução é
   substituída na equação original; as estranhas são descartadas com o motivo.
   ============================================================================ */
Object.assign(MathLabCalc, {
    /* ---------- Leitura: texto → árvore ---------- */
    _eqTokens(src) {
        const s = String(src).replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/,/g, '.')
            .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/\bpi\b/gi, 'π').replace(/X/g, 'x');
        const nomes = { arcsin: 'arcsen', arctan: 'arctg', sin: 'sen', tan: 'tg' };
        const tokens = [];
        for (let i = 0; i < s.length;) {
            const resto = s.slice(i), ch = s[i];
            let m;
            if (/\s/.test(ch)) { i++; continue; }
            if ((m = resto.match(/^(?:\d+(?:\.\d+)?|\.\d+)/))) { tokens.push({ t: 'num', v: Number(m[0]) }); i += m[0].length; continue; }
            if ('+-*/^()|√'.includes(ch)) { tokens.push({ t: ch }); i++; continue; }
            if (ch === 'π') { tokens.push({ t: 'const', n: 'π' }); i++; continue; }
            if ((m = resto.match(/^log(?:_(\d+(?:\.\d+)?)|([₂₃]))/i))) {
                tokens.push({ t: 'fn', n: 'log', base: m[1] ? Number(m[1]) : (m[2] === '₂' ? 2 : 3) });
                i += m[0].length; continue;
            }
            if ((m = resto.match(/^(arcsen|arcsin|arccos|arctg|arctan|sqrt|sen|sin|cos|tg|tan|ln|log|abs|e|x)/i))) {
                const nome = m[1].toLowerCase();
                if (nome === 'x') tokens.push({ t: 'x' });
                else if (nome === 'e') tokens.push({ t: 'const', n: 'e' });
                else if (nome === 'sqrt') tokens.push({ t: '√' });
                else tokens.push({ t: 'fn', n: nomes[nome] || nome });
                i += m[0].length; continue;
            }
            if (/[a-zA-Z]/.test(ch)) throw new Error(`"${ch}" não é reconhecido: use x como incógnita.`);
            throw new Error(`Símbolo não reconhecido: "${ch}".`);
        }
        return tokens;
    },

    _eqParse(src) {
        const tk = this._eqTokens(src);
        if (!tk.length) throw new Error('Escreva uma expressão dos dois lados do sinal =.');
        let p = 0, absProf = 0;
        const ver = () => tk[p];
        const exigir = t => {
            if (tk[p]?.t !== t) throw new Error(t === ')' ? 'Feche todos os parênteses.' : t === '|' ? 'Feche as barras de módulo.' : `Esperava "${t}".`);
            p++;
        };
        const iniciaFator = tok => tok && (['num', 'x', 'const', 'fn', '(', '√'].includes(tok.t) || (tok.t === '|' && absProf === 0));
        const expr = () => {
            let n = termo();
            while (ver() && (ver().t === '+' || ver().t === '-')) { const o = tk[p++].t; n = { t: o, a: n, b: termo() }; }
            return n;
        };
        const termo = () => {
            let n = unario();
            for (;;) {
                const tok = ver();
                if (tok && (tok.t === '*' || tok.t === '/')) { p++; n = { t: tok.t, a: n, b: unario() }; }
                else if (iniciaFator(tok)) n = { t: '*', a: n, b: potencia() }; // multiplicação implícita: 2x, 3(x − 1)
                else break;
            }
            return n;
        };
        const unario = () => {
            if (ver()?.t === '-') { p++; return { t: 'neg', a: unario() }; }
            if (ver()?.t === '+') { p++; return unario(); }
            return potencia();
        };
        const potencia = () => {
            const base = primario();
            if (ver()?.t === '^') { p++; return { t: '^', a: base, b: unario() }; }
            return base;
        };
        const grupo = () => { p++; const e = expr(); exigir(')'); return e; };
        const primario = () => {
            const tok = ver();
            if (!tok) throw new Error('A expressão terminou antes do esperado.');
            switch (tok.t) {
                case 'num': p++; return { t: 'n', v: tok.v };
                case 'x': p++; return { t: 'x' };
                case 'const': p++; return { t: 'c', n: tok.n };
                case '(': return grupo();
                case '|': { p++; absProf++; const e = expr(); absProf--; exigir('|'); return { t: 'f', n: 'abs', a: e }; }
                case '√': p++; return { t: 'f', n: 'sqrt', a: ver()?.t === '(' ? grupo() : primario() };
                case 'fn': { p++; const a = ver()?.t === '(' ? grupo() : potencia(); return { t: 'f', n: tok.n, a, base: tok.base }; }
                default: throw new Error(`Símbolo "${tok.t}" fora de lugar.`);
            }
        };
        const arvore = expr();
        if (p < tk.length) throw new Error(tk[p].t === ')' ? 'Há um parêntese fechado sem abertura.' : `Símbolo "${tk[p].t === 'num' ? tk[p].v : tk[p].t}" fora de lugar.`);
        return arvore;
    },

    /* ---------- Utilidades da árvore ---------- */
    _eqTemX(n) { return n.t === 'x' || (n.a ? this._eqTemX(n.a) : false) || (n.b ? this._eqTemX(n.b) : false); },
    _eqContaX(n) { return n.t === 'x' ? 1 : (n.a ? this._eqContaX(n.a) : 0) + (n.b ? this._eqContaX(n.b) : 0); },

    _eqAvaliar(n, x) {
        const A = () => this._eqAvaliar(n.a, x), B = () => this._eqAvaliar(n.b, x);
        switch (n.t) {
            case 'n': return n.v;
            case 'x': return x;
            case 'c': return n.n === 'π' ? Math.PI : Math.E;
            case '+': return A() + B();
            case '-': return A() - B();
            case '*': return A() * B();
            case '/': { const d = B(); return d === 0 ? NaN : A() / d; }
            case 'neg': return -A();
            case '^': { const a = A(), b = B(); return a === 0 && b <= 0 ? NaN : this._potenciaReal(a, b); }
            case 'f': {
                const v = A();
                switch (n.n) {
                    case 'sqrt': return v < 0 ? NaN : Math.sqrt(v);
                    case 'ln': return v > 0 ? Math.log(v) : NaN;
                    case 'log': return v > 0 ? (n.base ? this._logBase(n.base, v) : Math.log10(v)) : NaN;
                    case 'abs': return Math.abs(v);
                    case 'sen': return Math.sin(v);
                    case 'cos': return Math.cos(v);
                    case 'tg': return this._tanSegura(v);
                    case 'arcsen': return Math.asin(v);
                    case 'arccos': return Math.acos(v);
                    case 'arctg': return Math.atan(v);
                    default: return NaN;
                }
            }
            default: return NaN;
        }
    },

    _eqNum(v) {
        if (!Number.isFinite(v)) return v > 0 ? '+∞' : v < 0 ? '−∞' : 'indefinido';
        const r = Number(v.toPrecision(12));
        return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',');
    },

    _eqPrec(n) {
        if (n.t === 'n') return n.v < 0 ? 3 : 6;
        return { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4 }[n.t] ?? 6;
    },

    /** Árvore → texto legível: 2x + 3, 3(x − 2), √(x + 5), x², |2x − 1|, log₂(x). */
    _eqImprimir(n) {
        const imp = m => this._eqImprimir(m);
        const par = (m, minimo) => (this._eqPrec(m) < minimo ? `(${imp(m)})` : imp(m));
        const sobrescrito = t => String(t).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
        switch (n.t) {
            case 'n': return this._eqNum(n.v);
            case 'x': return 'x';
            case 'c': return n.n;
            case '+': {
                if (n.b.t === 'neg') return `${imp(n.a)} − ${par(n.b.a, 2)}`;
                if (n.b.t === 'n' && n.b.v < 0) return `${imp(n.a)} − ${this._eqNum(-n.b.v)}`;
                return `${imp(n.a)} + ${imp(n.b)}`;
            }
            case '-': return `${imp(n.a)} − ${par(n.b, 2)}`;
            case 'neg': return `−${par(n.a, 3)}`;
            case '*': {
                // Coeficiente numérico colado: 2x, 3(x − 2), 2√x, 5sen(x), 2x².
                const colar = n.a.t === 'n' && n.a.v >= 0 && ['x', 'f', '^', '+', '-', 'c'].includes(n.b.t)
                    && !(n.b.t === '^' && n.b.a.t === 'n');
                if (colar) return `${this._eqNum(n.a.v)}${['+', '-'].includes(n.b.t) ? `(${imp(n.b)})` : imp(n.b)}`;
                return `${par(n.a, 2)}·${par(n.b, 3)}`;
            }
            case '/': return `${par(n.a, 2)}/${par(n.b, 3)}`;
            case '^': {
                const base = this._eqPrec(n.a) < 6 || n.a.t === 'f' && n.a.n !== 'abs' && n.a.n !== 'sqrt' ? `(${imp(n.a)})` : imp(n.a);
                if (n.b.t === 'n' && Number.isInteger(n.b.v) && n.b.v >= 0 && n.b.v <= 9) return base + sobrescrito(n.b.v);
                return `${base}^${['n', 'x', 'c'].includes(n.b.t) && !(n.b.t === 'n' && n.b.v < 0) ? imp(n.b) : `(${imp(n.b)})`}`;
            }
            case 'f': {
                if (n.n === 'abs') return `|${imp(n.a)}|`;
                if (n.n === 'sqrt') return ['x', 'n', 'c'].includes(n.a.t) ? `√${imp(n.a)}` : `√(${imp(n.a)})`;
                if (n.n === 'log' && n.base) return `log${n.base === 2 ? '₂' : n.base === 3 ? '₃' : '_' + this._eqNum(n.base)}(${imp(n.a)})`;
                return `${n.n}(${imp(n.a)})`;
            }
            default: return '?';
        }
    },

    /** Valor constante com grafia exata quando possível: 4, 3/2, −1/3, π/6. */
    _eqBonito(v) {
        if (!Number.isFinite(v)) return null;
        const r = Number(v.toPrecision(12));
        if (Math.abs(r - Math.round(r)) < 1e-9) return this._eqNum(Math.round(r));
        const sinal = r < 0 ? '−' : '', abs = Math.abs(r);
        for (let den = 2; den <= 200; den++) {
            const num = Math.round(abs * den);
            if (Math.abs(abs - num / den) < 1e-10) { const d = this._mdc(num, den); return `${sinal}${num / d}/${den / d}`; }
        }
        // Múltiplos racionais de π (ângulos notáveis): π/6, 2π/3.
        const k = abs / Math.PI;
        for (let den = 1; den <= 12; den++) {
            const num = Math.round(k * den);
            if (num > 0 && Math.abs(k - num / den) < 1e-10) {
                const d = this._mdc(num, den), nn = num / d, dd = den / d;
                return `${sinal}${nn === 1 ? '' : nn}π${dd === 1 ? '' : '/' + dd}`;
            }
        }
        // Potências inteiras de e: e, e², 1/e…
        const expoenteE = Math.log(abs), kInt = Math.round(expoenteE);
        if (kInt !== 0 && Math.abs(kInt) <= 9 && Math.abs(expoenteE - kInt) < 1e-10) {
            const sup = String(Math.abs(kInt)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
            return `${sinal}${kInt < 0 ? '1/' : ''}e${Math.abs(kInt) === 1 ? '' : sup}`;
        }
        return null;
    },

    _eqValor(v, simbolico) {
        const bonito = this._eqBonito(v);
        return { v, s: bonito ?? simbolico ?? `≈ ${this.fmtResultado(v, 4)}`, exato: bonito !== null || simbolico !== undefined };
    },

    _eqPar(s) { return /^−|[\s+−·/]/.test(String(s).replace(/^\(.*\)$/, '')) ? `(${s})` : s; },

    /* ---------- Estratégia 1: isolar x por operações inversas ---------- */
    _eqIsolar(L, C, passos, prefixo = '', ctx = {}) {
        const imp = n => this._eqImprimir(n);
        const P = s => this._eqPar(s);
        const tem = n => this._eqTemX(n);
        const valorDe = n => this._eqValor(this._eqAvaliar(n, 0), imp(n));
        const passo = (titulo, regra, novoL, bruto, novoC) => {
            const lado = imp(novoL);
            const math = bruto && bruto !== novoC.s ? `${lado} = ${bruto}  ⇒  ${lado} = ${novoC.s}` : `${lado} = ${novoC.s}`;
            passos.push({ titulo: prefixo + titulo, regra, math });
        };
        const semSolucao = motivo => { passos.push({ titulo: prefixo + 'Sem solução real', regra: 'Domínio', math: motivo }); return []; };
        const ramos = (casos) => casos.flatMap(([l, c], i) => {
            passos.push({ titulo: `${prefixo}Caso ${i + 1}`, regra: 'Separar em casos', math: `${imp(l)} = ${c.s}` });
            return this._eqIsolar(l, c, passos, `${prefixo}Caso ${i + 1} · `, ctx);
        });

        for (let guarda = 0; L.t !== 'x' && guarda < 60; guarda++) {
            if (L.t === '+' || L.t === '-') {
                const xNaEsquerda = tem(L.a), k = valorDe(xNaEsquerda ? L.b : L.a), resto = xNaEsquerda ? L.a : L.b;
                if (L.t === '+' || xNaEsquerda) {
                    const soma = L.t === '+';
                    const v = soma ? C.v - k.v : C.v + k.v;
                    const bruto = `${C.s} ${soma ? '−' : '+'} ${P(k.s)}`;
                    const novo = this._eqValor(v, bruto);
                    passo(`Passar ${k.s} para o outro lado: quem ${soma ? 'soma passa subtraindo' : 'subtrai passa somando'}`,
                        soma ? 'Quem soma passa subtraindo' : 'Quem subtrai passa somando', resto, bruto, novo);
                    L = resto; C = novo;
                } else {
                    // k − u = C  ⇒  u = k − C
                    const bruto = `${k.s} − ${P(C.s)}`;
                    const novo = this._eqValor(k.v - C.v, bruto);
                    passo(`Passar ${k.s} para o outro lado e multiplicar tudo por −1`, 'Trocar os sinais dos dois lados', resto, bruto, novo);
                    L = resto; C = novo;
                }
            } else if (L.t === 'neg') {
                const novo = this._eqValor(-C.v, `−${P(C.s)}`);
                passo('Multiplicar os dois lados por −1', 'Trocar os sinais dos dois lados', L.a, `−${P(C.s)}`, novo);
                L = L.a; C = novo;
            } else if (L.t === '*') {
                const xNaEsquerda = tem(L.a), k = valorDe(xNaEsquerda ? L.b : L.a), resto = xNaEsquerda ? L.a : L.b;
                if (k.v === 0) {
                    if (Math.abs(C.v) < 1e-12) { passos.push({ titulo: prefixo + 'Identidade', regra: 'Produto por zero', math: `0 = 0 vale para todo x do domínio` }); return [{ infinitas: true }]; }
                    return semSolucao(`0 = ${C.s} é falso: nenhum x satisfaz a equação.`);
                }
                const bruto = `${P(C.s)}/${P(k.s)}`;
                const novo = this._eqValor(C.v / k.v, bruto);
                passo(`Quem multiplica passa dividindo: dividir os dois lados por ${k.s}`, 'Quem multiplica passa dividindo', resto, bruto, novo);
                L = resto; C = novo;
            } else if (L.t === '/') {
                if (tem(L.a)) {
                    const k = valorDe(L.b), bruto = `${P(C.s)}·${P(k.s)}`;
                    const novo = this._eqValor(C.v * k.v, bruto);
                    passo(`Quem divide passa multiplicando: multiplicar os dois lados por ${k.s}`, 'Quem divide passa multiplicando', L.a, bruto, novo);
                    L = L.a; C = novo;
                } else {
                    const k = valorDe(L.a);
                    if (Math.abs(C.v) < 1e-12) {
                        if (k.v === 0) { passos.push({ titulo: prefixo + 'Identidade', regra: 'Fração nula', math: `0/(${imp(L.b)}) = 0 para todo x com ${imp(L.b)} ≠ 0` }); return [{ infinitas: true, condicao: `${imp(L.b)} ≠ 0` }]; }
                        return semSolucao(`Uma fração com numerador ${k.s} ≠ 0 nunca vale 0.`);
                    }
                    const bruto = `${P(k.s)}/${P(C.s)}`;
                    const novo = this._eqValor(k.v / C.v, bruto);
                    passo(`Inverter os dois lados: ${k.s}/${P(imp(L.b))} = ${C.s} ⇒ ${P(imp(L.b))}/${k.s} = 1/${P(C.s)}; depois, quem divide passa multiplicando`,
                        'Inverter as frações (recíproco)', L.b, bruto, novo);
                    L = L.b; C = novo;
                }
            } else if (L.t === '^') {
                if (tem(L.a) && !tem(L.b)) {
                    const n = this._eqAvaliar(L.b, 0), base = L.a;
                    if (n === 0) {
                        if (Math.abs(C.v - 1) < 1e-12) { passos.push({ titulo: prefixo + 'Identidade', regra: 'Expoente zero', math: `u⁰ = 1 para todo u ≠ 0` }); return [{ infinitas: true, condicao: `${imp(base)} ≠ 0` }]; }
                        return semSolucao(`Todo número não nulo elevado a 0 vale 1, e não ${C.s}.`);
                    }
                    if (Number.isInteger(n) && n < 0) {
                        if (C.v === 0) return semSolucao('Uma potência de expoente negativo é uma fração 1/uⁿ e nunca vale 0.');
                        const novoL = n === -1 ? base : { t: '^', a: base, b: { t: 'n', v: -n } };
                        const bruto = `1/${P(C.s)}`, novo = this._eqValor(1 / C.v, bruto);
                        passo(`Expoente negativo: u^${this._eqNum(n)} = 1/u^${this._eqNum(-n)}. Inverter os dois lados`, 'Inverter o expoente negativo', novoL, bruto, novo);
                        L = novoL; C = novo;
                    } else if (Number.isInteger(n)) {
                        const indice = n === 2 ? '√' : n === 3 ? '∛' : n === 4 ? '∜' : `${this._eqNum(n)}√`;
                        const nomeRaiz = n === 2 ? 'quadrada' : n === 3 ? 'cúbica' : `de índice ${n}`;
                        if (n % 2 === 0) {
                            if (C.v < 0) return semSolucao(`Uma potência de expoente par nunca é negativa em ℝ, e ${C.s} < 0.`);
                            if (C.v === 0) {
                                passos.push({ titulo: `${prefixo}Tirar a raiz ${nomeRaiz} dos dois lados`, regra: 'Raiz dos dois lados', math: `${imp(base)} = 0` });
                                L = base; C = this._eqValor(0); continue;
                            }
                            const raiz = this._eqValor(Math.pow(C.v, 1 / n), `${indice}${P(C.s)}`);
                            passos.push({ titulo: `${prefixo}Tirar a raiz ${nomeRaiz} dos dois lados (expoente par gera ±)`, regra: 'Raiz dos dois lados (±)',
                                math: `${imp(base)} = ±${indice}${P(C.s)}${raiz.s !== `${indice}${P(C.s)}` ? `  ⇒  ${imp(base)} = ±${raiz.s}` : ''}` });
                            return ramos([[base, raiz], [base, this._eqValor(-raiz.v, `−${raiz.s}`)]]);
                        }
                        const bruto = `${indice}${P(C.s)}`;
                        const novo = this._eqValor(this._potenciaReal(C.v, 1 / n), bruto);
                        passo(`Tirar a raiz ${nomeRaiz} dos dois lados (índice ímpar preserva o sinal)`, 'Raiz dos dois lados', base, bruto, novo);
                        L = base; C = novo;
                    } else {
                        // Expoente racional p/q: elevar os dois lados a q desfaz a raiz.
                        let q = 0;
                        for (let d = 2; d <= 12 && !q; d++) if (Math.abs(n * d - Math.round(n * d)) < 1e-9) q = d;
                        if (!q) throw new Error('fallback');
                        const pInt = Math.round(n * q);
                        if (q % 2 === 0 && C.v < 0) return semSolucao(`u^(${this._eqNum(pInt)}/${q}) envolve uma raiz de índice par e não pode valer ${C.s}.`);
                        const novoL = pInt === 1 ? base : { t: '^', a: base, b: { t: 'n', v: pInt } };
                        const bruto = `${P(C.s)}^${q}`;
                        const novo = this._eqValor(Math.pow(C.v, q), bruto);
                        passo(`Elevar os dois lados à potência ${q} (a potência desfaz a raiz)`, 'Elevar os dois lados', novoL, bruto, novo);
                        ctx.elevou = true;
                        L = novoL; C = novo;
                    }
                } else if (!tem(L.a) && tem(L.b)) {
                    const base = valorDe(L.a);
                    if (!(base.v > 0)) throw new Error('fallback');
                    if (base.v === 1) {
                        if (Math.abs(C.v - 1) < 1e-12) { passos.push({ titulo: prefixo + 'Identidade', regra: 'Base 1', math: '1 elevado a qualquer número vale 1' }); return [{ infinitas: true }]; }
                        return semSolucao(`1 elevado a qualquer número vale 1, e não ${C.s}.`);
                    }
                    if (!(C.v > 0)) return semSolucao(`Uma exponencial de base positiva é sempre positiva e não pode valer ${C.s}.`);
                    const ehE = L.a.t === 'c' && L.a.n === 'e';
                    const nomeLog = ehE ? 'ln' : base.v === 10 ? 'log' : `log${base.v === 2 ? '₂' : base.v === 3 ? '₃' : '_' + base.s}`;
                    const bruto = `${nomeLog}(${C.s})`;
                    const novo = this._eqValor(Math.log(C.v) / Math.log(base.v), bruto);
                    passo(ehE ? 'Aplicar ln nos dois lados: ln(eᵘ) = u' : `Aplicar ${nomeLog} nos dois lados: o logaritmo de base ${base.s} desfaz a potência`,
                        'Aplicar logaritmo nos dois lados', L.b, bruto, novo);
                    L = L.b; C = novo;
                } else throw new Error('fallback');
            } else if (L.t === 'f') {
                const u = L.a;
                switch (L.n) {
                    case 'sqrt': {
                        if (C.v < 0) return semSolucao(`A raiz quadrada nunca é negativa, e ${C.s} < 0.`);
                        const bruto = `${P(C.s)}²`, novo = this._eqValor(C.v * C.v, bruto);
                        passo('Elevar os dois lados ao quadrado: (√u)² = u', 'Elevar os dois lados ao quadrado', u, bruto, novo);
                        L = u; C = novo; break;
                    }
                    case 'ln': case 'log': {
                        const b = L.n === 'ln' ? Math.E : (L.base || 10);
                        const nomeBase = L.n === 'ln' ? 'e' : this._eqNum(b);
                        const expoente = /^\d$/.test(C.s) ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[C.s] : `^${P(C.s)}`;
                        const bruto = `${L.n === 'ln' ? 'e' : nomeBase}${expoente}`;
                        const novo = this._eqValor(Math.pow(b, C.v), bruto);
                        passo(L.n === 'ln' ? 'Aplicar a exponencial nos dois lados: e^(ln u) = u' : `Definição de logaritmo: log_${nomeBase}(u) = c ⇔ u = ${nomeBase}^c`,
                            'Definição de logaritmo', u, bruto, novo);
                        L = u; C = novo; break;
                    }
                    case 'abs': {
                        if (C.v < 0) return semSolucao(`O módulo nunca é negativo, e ${C.s} < 0.`);
                        if (C.v === 0) { passos.push({ titulo: prefixo + '|u| = 0 só quando u = 0', regra: 'Módulo', math: `${imp(u)} = 0` }); L = u; continue; }
                        passos.push({ titulo: `${prefixo}Módulo: |u| = c ⇔ u = c ou u = −c`, regra: 'Módulo', math: `${imp(u)} = ${C.s}  ou  ${imp(u)} = −${P(C.s)}` });
                        return ramos([[u, C], [u, this._eqValor(-C.v, `−${P(C.s)}`)]]);
                    }
                    case 'sen': case 'cos': case 'tg': {
                        if (L.n !== 'tg' && Math.abs(C.v) > 1) return semSolucao(`${L.n}(u) só assume valores entre −1 e 1, e ${C.s} está fora desse intervalo.`);
                        const inv = { sen: Math.asin, cos: Math.acos, tg: Math.atan }[L.n](C.v);
                        const nomeInv = { sen: 'arcsen', cos: 'arccos', tg: 'arctg' }[L.n];
                        const alfa = this._eqValor(inv, `${nomeInv}(${C.s})`);
                        ctx.periodo = L.n === 'tg' ? 'kπ' : '2kπ';
                        if (L.n === 'tg') {
                            passo(`Aplicar ${nomeInv} nos dois lados (solução principal; as demais somam kπ)`, 'Função inversa', u, null, alfa);
                            L = u; C = alfa; break;
                        }
                        const outro = L.n === 'sen' ? this._eqValor(Math.PI - inv, `π − ${P(alfa.s)}`) : this._eqValor(-inv, `−${P(alfa.s)}`);
                        if (Math.abs(outro.v - alfa.v) < 1e-12) { passo(`Aplicar ${nomeInv} nos dois lados`, 'Função inversa', u, null, alfa); L = u; C = alfa; break; }
                        passos.push({ titulo: `${prefixo}Aplicar ${nomeInv}: no ciclo trigonométrico há dois ângulos por volta`, regra: 'Função inversa',
                            math: `${imp(u)} = ${alfa.s}  ou  ${imp(u)} = ${outro.s}   (+ ${ctx.periodo})` });
                        return ramos([[u, alfa], [u, outro]]);
                    }
                    case 'arcsen': case 'arccos': case 'arctg': {
                        const faixa = { arcsen: [-Math.PI / 2, Math.PI / 2], arccos: [0, Math.PI], arctg: [-Math.PI / 2, Math.PI / 2] }[L.n];
                        if (C.v < faixa[0] - 1e-12 || C.v > faixa[1] + 1e-12) return semSolucao(`${L.n} só assume valores em [${this._eqBonito(faixa[0])}, ${this._eqBonito(faixa[1])}].`);
                        const direta = { arcsen: 'sen', arccos: 'cos', arctg: 'tg' }[L.n];
                        const bruto = `${direta}(${C.s})`;
                        const novo = this._eqValor({ sen: Math.sin, cos: Math.cos, tg: Math.tan }[direta](C.v), bruto);
                        passo(`Aplicar ${direta} nos dois lados`, 'Função inversa', u, bruto, novo);
                        L = u; C = novo; break;
                    }
                    default: throw new Error('fallback');
                }
            } else throw new Error('fallback');
        }
        return [C];
    },

    /* ---------- Estratégia 2: polinômios e frações de polinômios ---------- */
    _pAparar(p) { const r = p.slice(); while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop(); return r; },
    _pSoma(p, q, s = 1) { const r = []; for (let i = 0; i < Math.max(p.length, q.length); i++) r[i] = (p[i] || 0) + s * (q[i] || 0); return this._pAparar(r); },
    _pMult(p, q) { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return this._pAparar(r); },
    _pGrau(p) { return this._pAparar(p).length - 1; },

    _eqRacional(n) {
        if (!this._eqTemX(n)) { const v = this._eqAvaliar(n, 0); return Number.isFinite(v) ? { N: [v], D: [1] } : null; }
        const r = m => this._eqRacional(m);
        switch (n.t) {
            case 'x': return { N: [0, 1], D: [1] };
            case 'neg': { const a = r(n.a); return a && { N: a.N.map(c => -c), D: a.D }; }
            case '+': case '-': {
                const a = r(n.a), b = r(n.b); if (!a || !b) return null;
                return { N: this._pSoma(this._pMult(a.N, b.D), this._pMult(b.N, a.D), n.t === '+' ? 1 : -1), D: this._pMult(a.D, b.D) };
            }
            case '*': { const a = r(n.a), b = r(n.b); return a && b && { N: this._pMult(a.N, b.N), D: this._pMult(a.D, b.D) }; }
            case '/': { const a = r(n.a), b = r(n.b); return a && b && { N: this._pMult(a.N, b.D), D: this._pMult(a.D, b.N) }; }
            case '^': {
                if (this._eqTemX(n.b)) return null;
                const e = this._eqAvaliar(n.b, 0);
                if (!Number.isInteger(e) || Math.abs(e) > 12) return null;
                const a = r(n.a); if (!a) return null;
                let N = [1], D = [1];
                for (let i = 0; i < Math.abs(e); i++) { N = this._pMult(N, a.N); D = this._pMult(D, a.D); }
                return e >= 0 ? { N, D } : { N: D, D: N };
            }
            default: return null;
        }
    },

    /** Polinômio → texto: 2x² − 5x + 3. */
    _pTexto(p) {
        const q = this._pAparar(p);
        const termos = [];
        for (let i = q.length - 1; i >= 0; i--) {
            const c = Number(q[i].toPrecision(12));
            if (Math.abs(c) < 1e-12 && !(i === 0 && termos.length === 0)) continue;
            const abs = Math.abs(c), sinal = c < 0 ? '−' : '+';
            const coef = i > 0 && abs === 1 ? '' : (this._eqBonito(abs) ?? this.fmtResultado(abs, 4));
            const coefTexto = i > 0 && coef.includes('/') ? `(${coef})` : coef;
            const potencia = i === 0 ? '' : i === 1 ? 'x' : `x${String(i).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
            termos.push({ sinal, texto: coefTexto + potencia });
        }
        if (!termos.length) return '0';
        return termos.map((t, i) => (i === 0 ? (t.sinal === '−' ? '−' : '') + t.texto : ` ${t.sinal} ${t.texto}`)).join('');
    },

    _eqResolverPolinomio(Lp, Rp, passos, ctx) {
        const P = this._pSoma(Lp, Rp, -1);
        const grau = this._pGrau(P);
        const fmt = v => this._eqBonito(v) ?? this.fmtResultado(v, 4);
        if (grau <= 0) {
            if (Math.abs(P[0] || 0) < 1e-12) { passos.push({ titulo: 'Os dois lados são iguais para qualquer x', regra: 'Identidade', math: `${this._pTexto(Lp)} = ${this._pTexto(Rp)}  (0 = 0)` }); return [{ infinitas: true }]; }
            passos.push({ titulo: 'Os termos com x se cancelam e sobra uma igualdade falsa', regra: 'Contradição', math: `0 = ${fmt(-(P[0] || 0))} é falso` });
            return [];
        }
        if (grau === 1) {
            const l1 = Lp[1] || 0, r1 = Rp[1] || 0, l0 = Lp[0] || 0, r0 = Rp[0] || 0;
            if (Math.abs(r1) > 1e-12 || Math.abs(l0) > 1e-12) {
                const termoX = c => `${Math.abs(c) === 1 ? '' : fmt(Math.abs(c))}x`;
                const esq = [l1 && (l1 < 0 ? '−' : '') + termoX(l1), r1 && `${r1 > 0 ? '−' : '+'} ${termoX(r1)}`].filter(Boolean).join(' ');
                const dir = [r0 ? fmt(r0) : '', l0 ? `${l0 > 0 ? '−' : '+'} ${fmt(Math.abs(l0))}` : ''].filter(Boolean).join(' ') || '0';
                passos.push({ titulo: 'Passar os termos com x para o 1º membro e os números para o 2º (ao mudar de lado, o sinal troca)', regra: 'Passar para o outro lado', math: `${esq.replace(/^\+ /, '')} = ${dir.replace(/^\+ /, '').replace(/^− /, '−')}` });
            }
            const a = P[1], k = -P[0];
            passos.push({ titulo: 'Reduzir os termos semelhantes', regra: 'Termos semelhantes', math: `${this._pTexto([0, a])} = ${fmt(k)}` });
            if (Math.abs(a - 1) > 1e-12) passos.push({ titulo: `Quem multiplica passa dividindo: dividir os dois lados por ${fmt(a)}`, regra: 'Quem multiplica passa dividindo', math: `x = ${this._eqPar(fmt(k))}/${this._eqPar(fmt(a))}  ⇒  x = ${fmt(k / a)}` });
            return [this._eqValor(k / a)];
        }
        // Com o coeficiente líder negativo, passa-se tudo para o lado oposto (equivale a multiplicar por −1).
        const Q = P[P.length - 1] < 0 ? P.map(c => -c) : P;
        if (!(Math.abs(Rp.length === 1 ? Rp[0] : 1) < 1e-12) || Q !== P) {
            passos.push({ titulo: Q === P ? 'Passar todos os termos para o 1º membro (igualar a zero)' : 'Passar todos os termos para o lado em que x² fica positivo (igualar a zero)',
                regra: 'Passar para o outro lado', math: `${this._pTexto(Q)} = 0` });
        }
        return this._eqRaizesPolinomio(Q, passos, ctx);
    },

    _eqRaizesPolinomio(P, passos, ctx) {
        const fmt = v => this._eqBonito(v) ?? this.fmtResultado(v, 4);
        let p = this._pAparar(P);
        const raizes = [];
        // Fator xᵐ em evidência.
        let m = 0;
        while (p.length > 1 && Math.abs(p[0]) < 1e-12) { p = p.slice(1); m++; }
        if (m > 0 && p.length > 1) {
            passos.push({ titulo: `Colocar x${m > 1 ? String(m).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : ''} em evidência e usar o produto nulo (a·b = 0 ⇒ a = 0 ou b = 0)`, regra: 'Fator comum e produto nulo',
                math: `x${m > 1 ? String(m).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : ''}·(${this._pTexto(p)}) = 0  ⇒  x = 0  ou  ${this._pTexto(p)} = 0` });
            raizes.push(this._eqValor(0));
        }
        // Grau ≥ 3: raízes racionais (p/q) e divisão de Briot-Ruffini.
        while (this._pGrau(p) >= 3) {
            const r = this._eqRaizRacional(p);
            if (r === null) break;
            const q = [];
            let resto = 0;
            for (let i = p.length - 1; i >= 0; i--) { resto = resto * r + p[i]; q.unshift(resto); }
            q.shift();
            passos.push({ titulo: `x = ${fmt(r)} anula o polinômio: dividir por (x ${r < 0 ? '+' : '−'} ${fmt(Math.abs(r))}) com Briot-Ruffini`, regra: 'Teorema das raízes racionais',
                math: `${this._pTexto(p)} = (x ${r < 0 ? '+' : '−'} ${fmt(Math.abs(r))})·(${this._pTexto(q)})` });
            raizes.push(this._eqValor(r));
            p = this._pAparar(q);
        }
        const g = this._pGrau(p);
        if (g === 1) {
            passos.push({ titulo: 'Resolver o fator de 1º grau', regra: 'Quem multiplica passa dividindo', math: `${this._pTexto(p)} = 0  ⇒  x = ${fmt(-p[0] / p[1])}` });
            raizes.push(this._eqValor(-p[0] / p[1]));
        } else if (g === 2) {
            const [c, b, a] = p;
            if (Math.abs(b) < 1e-12) {
                const alvo = -c / a;
                passos.push({ titulo: 'Isolar x² (passar o termo independente e dividir pelo coeficiente)', regra: 'Passar para o outro lado', math: `x² = ${fmt(alvo)}` });
                if (alvo < 0) { passos.push({ titulo: 'Sem solução real', regra: 'Domínio', math: 'Um quadrado nunca é negativo em ℝ.' }); return raizes; }
                const raiz = this._eqValor(Math.sqrt(alvo), `√${this._eqPar(fmt(alvo))}`);
                passos.push({ titulo: 'Tirar a raiz quadrada dos dois lados (±)', regra: 'Raiz dos dois lados (±)', math: `x = ±${raiz.s}` });
                raizes.push(raiz, this._eqValor(-raiz.v, `−${raiz.s}`));
            } else {
                const delta = b * b - 4 * a * c;
                passos.push({ titulo: 'Calcular o discriminante Δ = b² − 4ac', regra: 'Bhaskara', math: `a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}  ⇒  Δ = (${fmt(b)})² − 4·(${fmt(a)})·(${fmt(c)}) = ${fmt(delta)}` });
                if (delta < -1e-12) { passos.push({ titulo: 'Δ < 0: sem raízes reais', regra: 'Bhaskara', math: 'A parábola não corta o eixo x.' }); return raizes; }
                const rd = Math.sqrt(Math.max(0, delta));
                const raizDelta = this._eqBonito(rd) ?? `√${fmt(delta)}`;
                const x1 = this._eqValor((-b + rd) / (2 * a), `(${fmt(-b)} + ${raizDelta})/${this._eqPar(fmt(2 * a))}`);
                const x2 = this._eqValor((-b - rd) / (2 * a), `(${fmt(-b)} − ${raizDelta})/${this._eqPar(fmt(2 * a))}`);
                passos.push({ titulo: 'Fórmula de Bhaskara: x = (−b ± √Δ)/2a', regra: 'Bhaskara',
                    math: Math.abs(delta) < 1e-12 ? `Δ = 0 ⇒ raiz dupla x = ${x1.s}` : `x₁ = ${x1.s},  x₂ = ${x2.s}` });
                raizes.push(x1);
                if (Math.abs(delta) >= 1e-12) raizes.push(x2);
            }
        } else if (g >= 3) {
            ctx.numerico = true;
            passos.push({ titulo: 'Sem raiz racional: aproximar as raízes restantes numericamente', regra: 'Método numérico', math: `${this._pTexto(p)} = 0` });
            raizes.push(...this._eqBuscaNumerica(x => p.reduceRight((acc, c) => acc * x + c, 0)).map(v => this._eqValor(v, `≈ ${this.fmt(v, 4)}`)));
        }
        return raizes;
    },

    _eqRaizRacional(p) {
        // Escala para coeficientes inteiros (até denominador 1000).
        let escala = 1;
        for (const c of p) { let d = 1; while (d <= 1000 && Math.abs(c * escala * d - Math.round(c * escala * d)) > 1e-9) d++; if (d > 1000) return null; escala *= d; }
        const inteiros = p.map(c => Math.round(c * escala));
        const a0 = Math.abs(inteiros[0]), an = Math.abs(inteiros[inteiros.length - 1]);
        if (a0 === 0) return 0;
        if (a0 > 1e6 || an > 1e6) return null;
        const divisores = n => { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; };
        const avaliar = x => inteiros.reduceRight((acc, c) => acc * x + c, 0);
        for (const num of divisores(a0)) for (const den of divisores(an)) for (const s of [1, -1]) {
            const x = s * num / den;
            if (Math.abs(avaliar(x)) < 1e-9 * Math.max(1, ...inteiros.map(Math.abs))) return x;
        }
        return null;
    },

    /* ---------- Estratégia 4: busca numérica ---------- */
    _eqBuscaNumerica(f, a = -100, b = 100, passo = 0.01) {
        const raizes = [];
        const adicionar = r => { if (!raizes.some(v => Math.abs(v - r) < 1e-6)) raizes.push(r); };
        let x0 = a, f0 = f(x0), fAnterior = NaN;
        for (let i = 1; i <= Math.round((b - a) / passo); i++) {
            const x1 = a + i * passo, f1 = f(x1);
            // Raiz sem troca de sinal (tangência): zero exato ou mínimo local de |f| quase nulo.
            if (Number.isFinite(f0) && (f0 === 0 || (Math.abs(f0) < 1e-10 && Math.abs(f0) < Math.abs(fAnterior) && Math.abs(f0) < Math.abs(f1)))) adicionar(x0);
            if (Number.isFinite(f0) && Number.isFinite(f1) && f0 * f1 < 0) {
                let lo = x0, hi = x1, flo = f0;
                for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (!Number.isFinite(fm)) break; if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
                const r = (lo + hi) / 2;
                if (Math.abs(f(r)) < 1e-6) adicionar(Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r); // descarta saltos de assíntota
            }
            fAnterior = f0; x0 = x1; f0 = f1;
        }
        return raizes.sort((u, v) => u - v);
    },

    /* ---------- Estratégia 3a: radical isolado → elevar ao quadrado ---------- */
    _eqIsolarRadical(L, R, passos) {
        const imp = n => this._eqImprimir(n);
        const tem = n => this._eqTemX(n);
        const contemRaiz = n => (n.t === 'f' && n.n === 'sqrt' && tem(n.a)) || (n.a && contemRaiz(n.a)) || (n.b && contemRaiz(n.b));
        if (!contemRaiz(L) && contemRaiz(R)) [L, R] = [R, L];
        for (let g = 0; g < 10; g++) {
            if ((L.t === '+' || L.t === '-') && (contemRaiz(L.a) !== contemRaiz(L.b))) {
                const raizEsq = contemRaiz(L.a), outro = raizEsq ? L.b : L.a;
                if (L.t === '+') R = { t: '-', a: R, b: outro };
                else R = raizEsq ? { t: '+', a: R, b: outro } : { t: '-', a: outro, b: R };
                const novoL = raizEsq ? L.a : (L.t === '-' ? L.b : L.b);
                passos.push({ titulo: `Isolar o radical: passar ${imp(outro)} para o outro lado`, regra: 'Passar para o outro lado', math: `${imp(novoL)} = ${imp(R)}` });
                L = novoL;
            } else if (L.t === '*' && !tem(L.a) && contemRaiz(L.b)) {
                R = { t: '/', a: R, b: L.a };
                passos.push({ titulo: `Quem multiplica passa dividindo: dividir por ${imp(L.a)}`, regra: 'Quem multiplica passa dividindo', math: `${imp(L.b)} = ${imp(R)}` });
                L = L.b;
            } else break;
        }
        if (!(L.t === 'f' && L.n === 'sqrt')) return null;
        const novoR = { t: '^', a: R, b: { t: 'n', v: 2 } };
        passos.push({ titulo: 'Elevar os dois lados ao quadrado: (√u)² = u. Atenção: isso pode criar soluções estranhas, conferidas no fim', regra: 'Elevar os dois lados ao quadrado',
            math: `${imp(L.a)} = ${imp(novoR)}` });
        return [L.a, novoR];
    },

    /* ---------- Estratégia 3b: exponenciais → aplicar ln ---------- */
    _eqLogaritmar(n) {
        if (!this._eqTemX(n)) { const v = this._eqAvaliar(n, 0); return v > 0 ? (v === 1 ? { t: 'n', v: 0 } : { t: 'f', n: 'ln', a: n }) : null; }
        if (n.t === '^' && !this._eqTemX(n.a)) {
            const b = this._eqAvaliar(n.a, 0);
            if (!(b > 0) || b === 1) return null;
            return Math.abs(b - Math.E) < 1e-12 ? n.b : { t: '*', a: n.b, b: { t: 'f', n: 'ln', a: n.a } };
        }
        if (n.t === '*' || n.t === '/') {
            const a = this._eqLogaritmar(n.a), b = this._eqLogaritmar(n.b);
            return a && b && { t: n.t === '*' ? '+' : '-', a, b };
        }
        return null;
    },

    /* ---------- Orquestrador ---------- */
    _eqNucleo(L, R, passos, ctx, profundidade = 0) {
        const imp = n => this._eqImprimir(n);
        if (profundidade > 3) throw new Error('fallback');
        const conta = this._eqContaX(L) + this._eqContaX(R);
        // 1) x aparece uma vez: isolar por operações inversas.
        if (conta === 1) {
            if (!this._eqTemX(L)) {
                passos.push({ titulo: 'Propriedade simétrica: escrever x no 1º membro', regra: 'Simetria da igualdade', math: `${imp(R)} = ${imp(L)}` });
                [L, R] = [R, L];
            }
            ctx.metodo = ctx.metodo || 'Isolamento por operações inversas';
            const C = this._eqValor(this._eqAvaliar(R, 0), imp(R));
            return this._eqIsolar(L, C, passos, '', ctx);
        }
        // 2) Polinômios e equações racionais.
        const rl = this._eqRacional(L), rr = this._eqRacional(R);
        if (rl && rr) {
            const denConst = this._pGrau(rl.D) === 0 && this._pGrau(rr.D) === 0;
            if (denConst) {
                const Lp = rl.N.map(c => c / rl.D[0]), Rp = rr.N.map(c => c / rr.D[0]);
                const desenvolvido = `${this._pTexto(Lp)} = ${this._pTexto(Rp)}`;
                if (desenvolvido !== `${imp(L)} = ${imp(R)}`) passos.push({ titulo: 'Desenvolver os produtos (distributiva) e reduzir os termos semelhantes', regra: 'Distributiva', math: desenvolvido });
                ctx.metodo = ctx.metodo || (Math.max(this._pGrau(Lp), this._pGrau(Rp)) <= 1 ? 'Equação do 1º grau' : 'Equação polinomial');
                return this._eqResolverPolinomio(Lp, Rp, passos, ctx);
            }
            const dens = [rl.D, rr.D].filter(d => this._pGrau(d) > 0).map(d => this._pTexto(d));
            passos.push({ titulo: 'Condição de existência: nenhum denominador pode ser zero', regra: 'Domínio', math: dens.map(d => `${d} ≠ 0`).join(',  ') });
            const Lp = this._pMult(rl.N, rr.D), Rp = this._pMult(rr.N, rl.D);
            passos.push({ titulo: 'Multiplicar cruzado: os denominadores passam multiplicando para o outro lado', regra: 'Multiplicação cruzada',
                math: `(${this._pTexto(rl.N)})·(${this._pTexto(rr.D)}) = (${this._pTexto(rr.N)})·(${this._pTexto(rl.D)})  ⇒  ${this._pTexto(Lp)} = ${this._pTexto(Rp)}` });
            ctx.metodo = ctx.metodo || 'Equação racional (multiplicação cruzada)';
            return this._eqResolverPolinomio(Lp, Rp, passos, ctx);
        }
        // 3) Módulo com x também no outro lado: |u| = v ⇔ (u = v ou u = −v), com v ≥ 0.
        if (!(L.t === 'f' && L.n === 'abs') && R.t === 'f' && R.n === 'abs') [L, R] = [R, L];
        if (L.t === 'f' && L.n === 'abs' && this._eqTemX(R)) {
            passos.push({ titulo: 'Módulo: |u| = v ⇔ u = v ou u = −v (vale só onde v ≥ 0)', regra: 'Módulo',
                math: `${imp(L.a)} = ${imp(R)}  ou  ${imp(L.a)} = −(${imp(R)}),  com ${imp(R)} ≥ 0` });
            ctx.metodo = ctx.metodo || 'Equação modular';
            const condicao = () => {
                const rr = this._eqRacional(R);
                if (rr && this._pGrau(rr.D) === 0 && this._pGrau(rr.N) === 1) {
                    const a = rr.N[1] / rr.D[0], b = rr.N[0] / rr.D[0], k = -b / a;
                    return `x ${a > 0 ? '≥' : '≤'} ${this._eqBonito(k) ?? this._eqNum(k)}`;
                }
                return `${imp(R)} ≥ 0`;
            };
            const casos = [[L.a, R], [L.a, { t: 'neg', a: R }]].flatMap(([u, v], i) => {
                passos.push({ titulo: `Caso ${i + 1}`, regra: 'Separar em casos', math: `${imp(u)} = ${imp(v)}` });
                const r = this._eqNucleo(u, v, passos, ctx, profundidade + 1);
                return r.map(c => (c.infinitas ? { ...c, condicao: condicao() } : c));
            });
            return casos;
        }
        // 4) Produto nulo: a·b = 0 ⇒ a = 0 ou b = 0.
        const zero = n => !this._eqTemX(n) && this._eqAvaliar(n, 0) === 0;
        if (zero(L) && R.t === '*') [L, R] = [R, L];
        if (zero(R) && L.t === '*' && this._eqTemX(L.a) && this._eqTemX(L.b)) {
            passos.push({ titulo: 'Produto nulo: se a·b = 0, então a = 0 ou b = 0', regra: 'Produto nulo', math: `${imp(L.a)} = 0  ou  ${imp(L.b)} = 0` });
            ctx.metodo = ctx.metodo || 'Produto nulo';
            return [L.a, L.b].flatMap((fator, i) => {
                passos.push({ titulo: `Fator ${i + 1}`, regra: 'Separar em casos', math: `${imp(fator)} = 0` });
                try { return this._eqNucleo(fator, { t: 'n', v: 0 }, passos, ctx, profundidade + 1); }
                catch (e) { if (e.message !== 'fallback') throw e; return this._eqBuscaNumerica(x => this._eqAvaliar(fator, x)).map(v => this._eqValor(v)); }
            });
        }
        // 5) Logaritmos: ln a + ln b = ln(a·b), ln a − ln b = ln(a/b), k·ln a = ln(aᵏ); ln é injetora.
        const juntarLog = n => {
            if (n.t === 'f' && (n.n === 'ln' || n.n === 'log')) return { u: n.a, nome: n.n, base: n.base };
            if (!this._eqTemX(n)) return null;
            if (n.t === '+' || n.t === '-') {
                const a = juntarLog(n.a), b = juntarLog(n.b);
                if (!a || !b || a.nome !== b.nome || a.base !== b.base) return null;
                return { ...a, u: { t: n.t === '+' ? '*' : '/', a: a.u, b: b.u }, combinou: true };
            }
            if (n.t === '*' && !this._eqTemX(n.a)) { const b = juntarLog(n.b); return b && { ...b, u: { t: '^', a: b.u, b: n.a }, combinou: true }; }
            return null;
        };
        const logL = juntarLog(L);
        if (logL) {
            const logR = this._eqTemX(R) ? juntarLog(R) : null;
            const nomeLog = (logL.nome === 'ln' ? 'ln' : logL.base ? `log_${this._eqNum(logL.base)}` : 'log');
            const novoL = { t: 'f', n: logL.nome, base: logL.base, a: logL.u };
            if (!this._eqTemX(R) || (logR && logR.nome === logL.nome && logR.base === logL.base)) {
                ctx.metodo = ctx.metodo || 'Equação logarítmica';
                if (logL.combinou || logR?.combinou) {
                    passos.push({ titulo: 'Propriedades do logaritmo: log a + log b = log(a·b), log a − log b = log(a/b), k·log a = log(aᵏ)', regra: 'Propriedades do logaritmo',
                        math: `${imp(novoL)} = ${logR ? imp({ t: 'f', n: logR.nome, base: logR.base, a: logR.u }) : imp(R)}` });
                }
                if (!logR) {
                    // Definição: log_b(u) = c ⇔ u = bᶜ (o domínio u > 0 é conferido no fim).
                    const b = logL.nome === 'ln' ? Math.E : (logL.base || 10);
                    const c = this._eqAvaliar(R, 0), alvo = Math.pow(b, c);
                    const textoAlvo = this._eqBonito(alvo) ?? `${logL.nome === 'ln' ? 'e' : this._eqNum(b)}^${this._eqPar(imp(R))}`;
                    passos.push({ titulo: `Definição de logaritmo: ${nomeLog}(u) = c ⇔ u = ${logL.nome === 'ln' ? 'e' : this._eqNum(b)}ᶜ`, regra: 'Definição de logaritmo',
                        math: `${imp(logL.u)} = ${textoAlvo}` });
                    return this._eqNucleo(logL.u, { t: 'n', v: alvo }, passos, ctx, profundidade + 1);
                }
                passos.push({ titulo: `${nomeLog} é injetora: ${nomeLog}(u) = ${nomeLog}(v) ⇒ u = v (com u > 0 e v > 0, conferido no fim)`, regra: 'Injetividade do logaritmo',
                    math: `${imp(logL.u)} = ${imp(logR.u)}` });
                return this._eqNucleo(logL.u, logR.u, passos, ctx, profundidade + 1);
            }
        }
        // 6a) Radical: isolar e elevar ao quadrado.
        const radical = this._eqIsolarRadical(L, R, passos);
        if (radical) {
            ctx.metodo = ctx.metodo || 'Equação irracional (elevar ao quadrado)';
            ctx.elevou = true;
            return this._eqNucleo(radical[0], radical[1], passos, ctx, profundidade + 1);
        }
        // 6b) Exponenciais: aplicar ln nos dois lados.
        const lnL = this._eqLogaritmar(L), lnR = this._eqLogaritmar(R);
        if (lnL && lnR && this._eqRacional(lnL) && this._eqRacional(lnR)) {
            passos.push({ titulo: 'Aplicar ln nos dois lados: ln(aᵘ) = u·ln(a) e ln(b·c) = ln(b) + ln(c)', regra: 'Aplicar logaritmo nos dois lados',
                math: `ln(${imp(L)}) = ln(${imp(R)})  ⇒  ${imp(lnL)} = ${imp(lnR)}` });
            ctx.metodo = ctx.metodo || 'Equação exponencial (logaritmo nos dois lados)';
            return this._eqNucleo(lnL, lnR, passos, ctx, profundidade + 1);
        }
        throw new Error('fallback');
    },

    /**
     * Resolve uma equação em x (ex.: "2x + 3 = 11", "√(x + 7) = x + 1").
     * Retorna { valido, equacao, metodo, passos[], solucoes[], descartadas[], infinitas, conjunto, verificacao[], fnL, fnR }.
     */
    resolverEquacao(textoBruto) {
        const texto = String(textoBruto ?? '').trim();
        const falha = mensagem => ({ valido: false, erro: true, mensagem, passos: [], solucoes: [], descartadas: [] });
        if (!texto) return { ...falha('Digite uma equação, por exemplo 2x + 3 = 11.'), vazio: true };
        if (texto.length > 300) return falha('Equação muito longa: use até 300 caracteres.');
        if (/[<>≤≥≠]/.test(texto)) return falha('Inequações ainda não são resolvidas aqui: use o sinal =.');
        const lados = texto.split('=');
        if (lados.length > 2) return falha('Use apenas um sinal de igual.');
        const semIgual = lados.length === 1;
        if (!semIgual && (!lados[0].trim() || !lados[1].trim())) return falha('Escreva uma expressão dos dois lados do sinal =.');
        let L, R;
        try {
            L = this._eqParse(lados[0]);
            R = semIgual ? { t: 'n', v: 0 } : this._eqParse(lados[1]);
        } catch (e) { return falha(e.message); }
        const imp = n => this._eqImprimir(n);
        const equacao = `${imp(L)} = ${imp(R)}`;
        const fnL = x => this._eqAvaliar(L, x), fnR = x => this._eqAvaliar(R, x);
        const base = { valido: true, erro: false, equacao, fnL, fnR, semIgual };

        if (!this._eqTemX(L) && !this._eqTemX(R)) {
            const a = fnL(0), b = fnR(0);
            const verdadeira = Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
            return { ...base, metodo: 'Comparação numérica', semX: true, verdadeira, infinitas: false, solucoes: [], descartadas: [],
                passos: [{ titulo: 'Não há x: comparar os dois lados', regra: 'Igualdade numérica', math: `${this._eqNum(a)} ${verdadeira ? '=' : '≠'} ${this._eqNum(b)}` }],
                conjunto: verdadeira ? 'Igualdade verdadeira' : 'Igualdade falsa', verificacao: [] };
        }

        const passos = [], ctx = {};
        if (semIgual) passos.push({ titulo: 'Sem sinal de igual: resolver a expressão igualada a zero', regra: 'Interpretação', math: equacao });
        let candidatos;
        try {
            candidatos = this._eqNucleo(L, R, passos, ctx);
        } catch (e) {
            if (e.message !== 'fallback') return falha(e.message);
            ctx.metodo = 'Busca numérica (bissecção)';
            ctx.numerico = true;
            passos.push({ titulo: 'Nenhuma propriedade algébrica isola x diretamente: procurar numericamente onde os dois lados se igualam', regra: 'Método numérico',
                math: `f(x) = (${imp(L)}) − (${imp(R)}) = 0, x ∈ [−100, 100]` });
            candidatos = this._eqBuscaNumerica(x => fnL(x) - fnR(x)).map(v => this._eqValor(v, `≈ ${this.fmt(v, 4)}`));
        }

        const infinitas = candidatos.find(c => c.infinitas);
        if (infinitas) {
            return { ...base, metodo: ctx.metodo, passos, infinitas: true, solucoes: [], descartadas: [], verificacao: [],
                conjunto: infinitas.condicao ? `S = {x ∈ ℝ | ${infinitas.condicao}}` : 'S = ℝ (todo x do domínio)' };
        }

        // Verificação: cada candidato volta à equação original.
        const solucoes = [], descartadas = [];
        for (const c of candidatos) {
            let v = c.v;
            if (Math.abs(v - Math.round(v)) < 1e-9) v = Math.round(v);
            if ([...solucoes, ...descartadas].some(s => Math.abs(s.valor - v) < 1e-9)) continue;
            const a = fnL(v), b = fnR(v);
            const texto = c.s.startsWith('≈') ? c.s : (this._eqBonito(v) ?? c.s);
            const aproximado = !this._eqBonito(v);
            const item = { valor: v, texto, decimal: this._eqNum(Number(v.toPrecision(10))), aproximado, esquerda: a, direita: b };
            const tol = 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
            if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol) solucoes.push(item);
            else descartadas.push({ ...item, motivo: !Number.isFinite(a) || !Number.isFinite(b)
                ? 'fora do domínio: anula um denominador ou gera raiz/log de valor inválido'
                : 'não satisfaz a equação original (solução estranha criada ao elevar ao quadrado)' });
        }
        solucoes.sort((p, q) => p.valor - q.valor);
        const rotulo = s => s.texto.startsWith('≈') ? s.texto.replace('≈ ', '≈') : s.texto;
        const conjunto = solucoes.length ? `S = {${solucoes.map(rotulo).join('; ')}}` : 'S = ∅ (sem solução real)';
        const verificacao = solucoes.map(s => `x = ${rotulo(s)}: ${imp(L)} = ${this._eqNum(s.esquerda)} e ${imp(R)} = ${this._eqNum(s.direita)}`);
        return { ...base, metodo: ctx.metodo, passos, solucoes, descartadas, conjunto, verificacao, infinitas: false,
            periodica: ctx.periodo ? `As funções trigonométricas são periódicas: some ${ctx.periodo} (k inteiro) a cada solução.` : '',
            numerico: Boolean(ctx.numerico), elevou: Boolean(ctx.elevou) };
    }
});
