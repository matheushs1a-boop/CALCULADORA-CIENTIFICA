/* ============================================================================
   CALCLAB — TESTE DE ADAPTAÇÃO MOBILE, LINK GITHUB E AUTOMAÇÃO GIT
   ============================================================================ */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(raiz, 'src/css/estilos.css'), 'utf8');
const graficoJs = fs.readFileSync(path.join(raiz, 'src/js/motor-grafico.js'), 'utf8');
const appJs = fs.readFileSync(path.join(raiz, 'src/js/app.js'), 'utf8');
const workflow = fs.readFileSync(path.join(raiz, '.github/workflows/calclab-ci-e-pages.yml'), 'utf8');
const hookPrePush = fs.readFileSync(path.join(raiz, '.githooks/pre-push'), 'utf8');

// 1. Link discreto do GitHub no cabeçalho e no modal Sobre
assert.match(html, /id="btn-open-github"/, 'Falta o link #btn-open-github no cabeçalho');
assert.match(html, /href="https:\/\/github\.com\/matheushs1a-boop\/CALCULADORA-CIENTIFICA"/, 'URL do repositório GitHub ausente no cabeçalho');
assert.match(html, /id="btn-open-github"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/, 'Link GitHub precisa abrir em nova aba com rel seguro');
assert.match(appJs, /github\.com\/matheushs1a-boop\/CALCULADORA-CIENTIFICA/, 'Link GitHub deve constar também em Sobre o CalcLab');
console.log('[OK] Link discreto do GitHub verificado no cabeçalho e em Sobre o CalcLab.');

// 2. Viewport e regras responsivas completas para mobile
assert.match(html, /viewport-fit=cover/, 'Meta viewport deve incluir viewport-fit=cover para telas com recorte');
assert.match(css, /@media \(max-width: 850px\)/, 'Falta breakpoint tablet/mobile (850px)');
assert.match(css, /@media \(max-width: 600px\)/, 'Falta breakpoint celular (600px)');
assert.match(css, /@media \(max-width: 440px\)/, 'Falta breakpoint celular estreito (440px)');
assert.match(css, /env\(safe-area-inset-bottom\)/, 'Falta respeito à safe-area inferior');
assert.match(css, /#main-graph-canvas\s*\{\s*touch-action:\s*none;/, 'Canvas deve bloquear rolagem da página durante arraste touch');
console.log('[OK] Regras CSS responsivas e de acessibilidade touch verificadas.');

// 3. Gestos touch reais (arraste/pan e pinça/zoom) no motor gráfico
const ctx = vm.createContext({
    Math,
    console,
    Date,
    Number,
    Array,
    window: { devicePixelRatio: 1, addEventListener() {} },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
        body: { contains: () => true },
        documentElement: { getAttribute: () => 'dark' },
        getElementById: () => ({ hidden: true, textContent: '' }),
        querySelector: () => null,
        createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} })
    }
});
vm.runInContext(graficoJs + '; this.G = MathLabGraph;', ctx);
const G = ctx.G;
const fakeCanvas = {
    style: {},
    parentElement: { getBoundingClientRect: () => ({ width: 360, height: 320 }) },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 320 }),
    getContext: () => ({
        setTransform() {}, clearRect() {}, fillRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
        stroke() {}, arc() {}, fill() {}, closePath() {}, setLineDash() {}, fillText() {},
        measureText: () => ({ width: 20 }), save() {}, restore() {}, rect() {}, clip() {}
    })
};
G.conectarCanvas(fakeCanvas, { janela: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 }, curvas: [] });
const xMinAntes = G.janela.xMin;
fakeCanvas.ontouchstart({ touches: [{ clientX: 100, clientY: 100 }] });
fakeCanvas.ontouchmove({ touches: [{ clientX: 136, clientY: 100 }], preventDefault() {} });
fakeCanvas.ontouchend({ touches: [], changedTouches: [{ clientX: 136, clientY: 100 }] });
assert(G.janela.xMin < xMinAntes, 'Arraste touch (pan) deve deslocar a janela horizontalmente');

const spanAntes = G.janela.xMax - G.janela.xMin;
fakeCanvas.ontouchstart({ touches: [{ clientX: 100, clientY: 150 }, { clientX: 200, clientY: 150 }] });
fakeCanvas.ontouchmove({ touches: [{ clientX: 80, clientY: 150 }, { clientX: 220, clientY: 150 }], preventDefault() {} });
fakeCanvas.ontouchend({ touches: [], changedTouches: [] });
assert((G.janela.xMax - G.janela.xMin) < spanAntes, 'Pinça touch (zoom in) deve aproximar a janela do gráfico');
console.log('[OK] Gestos touch do gráfico (arraste e pinça de zoom) validados.');

// 4. Executador automático no GitHub Actions (CI + Pages) e hook Git pre-push
assert.match(workflow, /npm test/, 'Workflow GitHub precisa rodar npm test');
assert.match(workflow, /npm run test:golden/, 'Workflow GitHub precisa rodar npm run test:golden');
assert.match(workflow, /actions\/deploy-pages@v4/, 'Workflow GitHub precisa publicar no GitHub Pages');
assert.match(hookPrePush, /npm test/, 'Hook pre-push precisa rodar npm test');
assert.match(hookPrePush, /npm run test:golden/, 'Hook pre-push precisa rodar npm run test:golden');
console.log('[OK] Workflow GitHub Actions (CI + Pages) e hook Git pre-push verificados.');
