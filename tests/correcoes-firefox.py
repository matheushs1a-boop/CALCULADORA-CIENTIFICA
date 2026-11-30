"""Aceitação das correções da auditoria (docs/relatorio-correcoes.md) em Firefox real.

Inicie geckodriver --port 4444 --allow-system-access e npm start (porta 8000).
CALCLAB_URL e CALCLAB_WEBDRIVER (ou os nomes antigos MATHLAB_*) alteram os endereços.
Usa apenas a biblioteca padrão do Python.
"""
import atexit
import json
import os
import sys
import time
import urllib.error
import urllib.request

BASE = os.environ.get('CALCLAB_WEBDRIVER') or os.environ.get('MATHLAB_WEBDRIVER', 'http://127.0.0.1:4444')
URL = os.environ.get('CALCLAB_URL') or os.environ.get('MATHLAB_URL', 'http://127.0.0.1:8000/index.html')
URL += ('&' if '?' in URL else '?') + 'sem-abertura'


def request(path, data=None, method=None):
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(BASE + path, body, {'Content-Type': 'application/json'}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            return json.load(response)['value']
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()) from error


session = request('/session', {'capabilities': {'alwaysMatch': {
    'browserName': 'firefox', 'moz:firefoxOptions': {'args': ['-headless']}
}}})['sessionId']
atexit.register(lambda: request('/session/' + session, method='DELETE'))


def js(script, *args):
    return request(f'/session/{session}/execute/sync', {'script': script, 'args': args})


def aguardar(condicao, limite=5):
    fim = time.time() + limite
    while time.time() < fim:
        if js(condicao):
            return True
        time.sleep(.05)
    return False


falhas = []


def conferir(nome, obtido, esperado):
    ok = esperado(obtido) if callable(esperado) else obtido == esperado
    print(json.dumps([nome, 'PASSOU' if ok else 'FALHOU', obtido], ensure_ascii=False))
    if not ok:
        falhas.append(nome)


def modulo(nome):
    js("document.querySelector(`.module-tab[data-module='${arguments[0]}']`).click()", nome)
    aguardar("return !!document.getElementById('left-panel-body')")


def cientifica(texto):
    js("""const i = document.getElementById('sci-expr-input'); i.focus(); i.value = arguments[0];
          i.dispatchEvent(new Event('input', {bubbles: true}));
          const a = document.getElementById('sci-expr-input'); a.focus(); a.setSelectionRange(a.value.length, a.value.length);""", texto)
    return js("""return [document.getElementById('sci-expr-input').value,
        document.getElementById('sci-res-primary').textContent.trim(),
        document.querySelector('.state-banner-desc')?.textContent.trim() ?? '']""")


def tecla(seletor):
    js("document.getElementById('sci-expr-input').focus(); document.querySelector(arguments[0]).click()", seletor)


def painel():
    return js("return document.getElementById('right-panel-body').innerText.replace(/\\s+/g, ' ')")


request(f'/session/{session}/url', {'url': URL})
aguardar("return !!document.getElementById('sci-expr-input')", 10)
js("window.__errosCorrecoes = []; addEventListener('error', e => __errosCorrecoes.push(e.message));")

# Científica
conferir('B1 log(100)', cientifica('log(100)')[1], '2')
conferir('B2 |−3|', cientifica('|−3|')[1], '3')
conferir('B3 3²', cientifica('3²')[1], '9')
conferir('B4 (0)^0', cientifica('(0)^0')[2], lambda m: '0⁰' in m)
conferir('B5 tg(3π/2)', cientifica('tg(3π/2)')[2], lambda m: 'tangente' in m)
conferir('B7 arcsen(1)', cientifica('arcsen(1)')[1], '1,5708')
conferir('Porcentagem 200+10%', cientifica('200+10%')[1], '220')
conferir('Porcentagem 200−10%', cientifica('200−10%')[1], '180')
conferir('Porcentagem 200*15%', cientifica('200*15%')[1], '30')
conferir('AP2 2+3×4', cientifica('2+3×4')[1], '14')

# Teclado: memória e sinal
tecla('.scientific-keypad [data-key-mem="mc"]')
cientifica('0.1'); tecla('.scientific-keypad [data-key-mem="m+"]')
cientifica('0.2'); tecla('.scientific-keypad [data-key-mem="m+"]')
cientifica(''); tecla('.scientific-keypad [data-key-mem="mr"]')
conferir('B9 M+ 0,1 + 0,2 e MR', js("return document.getElementById('sci-expr-input').value"), '0,3')
tecla('.scientific-keypad [data-key-mem="mc"]')
cientifica('−(2)+(3)'); tecla('.scientific-keypad [data-key-act="sign"]')
conferir('B11 ± em −(2)+(3)', js("return [document.getElementById('sci-expr-input').value, document.getElementById('sci-res-primary').textContent.trim()]"), ['−(−(2)+(3))', '-1'])

# Geometria
modulo('geometria')


def figura(nome):
    js("const s = document.getElementById('geo-shape-select'); s.value = arguments[0]; s.dispatchEvent(new Event('change', {bubbles: true}))", nome)


def medida(campo, valor):
    js("const i = document.getElementById('geo-inp-' + arguments[0]); i.value = arguments[1]; i.dispatchEvent(new Event('input', {bubbles: true}))", campo, valor)


figura('cubo'); medida('a', '3')
conferir('B12 cubo a = 3', painel(), lambda t: 'V = 27 cm³' in t)
figura('circulo'); medida('r', '0')
conferir('B13 círculo r = 0', painel(), lambda t: 'maior que zero' in t and 'A = 1π' not in t)

# Vetores
modulo('vetores')
for campo, valor in [('ux', '0.1'), ('uy', '0'), ('vx', '0.2'), ('vy', '0')]:
    js("const i = document.getElementById('vec-' + arguments[0]); i.value = arguments[1]; i.dispatchEvent(new Event('input', {bubbles: true}))", campo, valor)
conferir('B14 u + v com decimais', painel(), lambda t: '(0,3, 0)' in t and '0.30000000000000004' not in t)

# Matrizes 3×3
js("document.querySelector('[data-vm-tab=matrizes]').click()")
js("const s = document.getElementById('mat-op-sel'); s.value = 'determinante'; s.dispatchEvent(new Event('change', {bubbles: true}))")
js("document.getElementById('btn-mat-toggle-dim').click()")
conferir('B16 grade 3×3 visível', js("return document.querySelectorAll('.matrix-cell-input[data-mat=\"A\"]').length"), 9)
for r, linha in enumerate([[1, 2, 3], [0, 1, 4], [5, 6, 0]]):
    for c, valor in enumerate(linha):
        js("""const i = [...document.querySelectorAll('.matrix-cell-input')].find(e => e.dataset.mat === 'A' && e.dataset.r == arguments[0] && e.dataset.c == arguments[1]);
              i.value = arguments[2]; i.dispatchEvent(new Event('input', {bubbles: true}))""", r, c, str(valor))
conferir('B16 det 3×3 = 1', painel(), lambda t: 'det(A) = 1' in t)
conferir('B18 resumo descreve a matriz', painel(), lambda t: 'u=(' not in t and 'Aguardando resultado válido' not in t)

conferir('Sem erros de JavaScript', js('return window.__errosCorrecoes'), [])
if falhas:
    print(f'FALHA: {len(falhas)} verificação(ões): {", ".join(falhas)}')
    sys.exit(1)
print('SUCESSO: correções confirmadas em Firefox real.')
