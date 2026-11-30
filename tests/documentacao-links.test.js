/* ============================================================================
   CALCLAB — LINKS E ÂNCORAS DA DOCUMENTAÇÃO
   Arquivo: tests/documentacao-links.test.js
   Execução: node tests/documentacao-links.test.js
   Confere, em todos os .md do projeto, que cada link relativo aponta para um
   arquivo existente e que cada âncora (#seção) existe no destino, com as regras
   de slug do GitHub.
   ============================================================================ */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const arquivos = [];
(function percorrer(pasta) {
    for (const nome of fs.readdirSync(pasta)) {
        if (['node_modules', '.git'].includes(nome)) continue;
        const caminho = path.join(pasta, nome);
        if (fs.statSync(caminho).isDirectory()) percorrer(caminho);
        else if (nome.endsWith('.md')) arquivos.push(caminho);
    }
})(raiz);

const semCodigo = texto => texto.replace(/```[\s\S]*?```/g, '');
const slug = titulo => titulo.trim().toLowerCase().replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const cacheAncoras = new Map();
function ancoras(arquivo) {
    if (!cacheAncoras.has(arquivo)) {
        const vistos = {};
        const texto = semCodigo(fs.readFileSync(arquivo, 'utf8'));
        const titulos = [...texto.matchAll(/^#{1,6}\s+(.+)$/gm), ...texto.matchAll(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/g)];
        cacheAncoras.set(arquivo, new Set(titulos.map(m => {
            let s = slug(m[1]);
            if (vistos[s] !== undefined) s += '-' + ++vistos[s]; else vistos[s] = 0;
            return s;
        })));
    }
    return cacheAncoras.get(arquivo);
}

const problemas = [];
let total = 0;
for (const arquivo of arquivos) {
    const texto = semCodigo(fs.readFileSync(arquivo, 'utf8'));
    for (const m of texto.matchAll(/\]\(([^)\s]+)\)|(?:src|srcset|href)="([^"]+)"/g)) {
        const alvo = m[1] || m[2];
        if (/^(https?:|mailto:)/.test(alvo)) continue;
        total++;
        const [parte, ancora] = alvo.split('#');
        const destino = parte ? path.resolve(path.dirname(arquivo), decodeURI(parte)) : arquivo;
        const origem = path.relative(raiz, arquivo);
        if (!fs.existsSync(destino)) problemas.push(`${origem} → ${alvo} (arquivo inexistente)`);
        else if (ancora && destino.endsWith('.md') && !ancoras(destino).has(decodeURI(ancora))) {
            problemas.push(`${origem} → ${alvo} (âncora inexistente)`);
        }
    }
}

assert.deepStrictEqual(problemas, [], `Links quebrados:\n${problemas.join('\n')}`);
console.log(`[OK] ${total} links relativos em ${arquivos.length} arquivos .md apontam para arquivos e âncoras existentes.`);
