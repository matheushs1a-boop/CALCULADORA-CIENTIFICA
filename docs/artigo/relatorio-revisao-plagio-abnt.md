# Relatório Completo de Revisão ABNT, Originalidade, Plágio e Qualidade Linguística

**Artigo auditado:** [artigo-calclab-abnt.md](artigo-calclab-abnt.md) (com versões exportadas em [PDF A4 ABNT](artigo-calclab-abnt.pdf), [Word DOCX ABNT](artigo-calclab-abnt.docx) e [HTML A4 ABNT](artigo-calclab-abnt.html))  
**Data da auditoria:** 30 de novembro de 2026  
**Escopo:** Verificação de plágio na internet, validação bibliográfica, conformidade normativa ABNT/IBGE, revisão ortográfica/gramatical/de pontuação, checagem factual contra o código-fonte e testes automatizados do repositório CalcLab.

---

## 1. Investigação de Plágio e Originalidade na Internet

Foram selecionados nove trechos distintos e representativos abrangendo todas as seções do artigo (Resumo, Abstract, Introdução, Fundamentação Teórica, Implementação, Limitações e Considerações Finais) e submetidos à busca literal entre aspas na internet para detecção de eventuais coincidências textuais.

| Nº | Seção amostrada | Trecho submetido à busca literal | Coincidência literal encontrada | Resultado |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Resumo | `"barreiras conceituais quando estudantes obtêm respostas numéricas isoladas sem compreender"` | Nenhuma ocorrência literal | Original (0%) |
| 2 | Abstract | `"Teaching Differential and Integral Calculus frequently faces conceptual barriers when students obtain isolated numerical answers"` | Nenhuma ocorrência literal | Original (0%) |
| 3 | Introdução | `"diferentemente de ferramentas comerciais de código fechado ou dependentes de servidores remotos"` | Nenhuma ocorrência literal | Original (0%) |
| 4 | Seção 2.1 | `"coordenação entre múltiplos registros de representação semiótica de um mesmo objeto matemático"` | Nenhuma ocorrência literal (conceito atribuído a Duval, 2003) | Original (0%) |
| 5 | Seção 2.2 | `"subtração de grandezas quase iguais destrói algarismos significativos relevantes"` | Nenhuma ocorrência literal (conceito atribuído a Burden; Faires; Burden, 2016) | Original (0%) |
| 6 | Seção 2.3 | `"sistemas de software confiáveis dependem de modularidade arquitetural, separação de responsabilidades, controle sistemático"` | Nenhuma ocorrência literal (conceito atribuído a Sommerville, 2018) | Original (0%) |
| 7 | Seção 4.4 | `"dupla confirmação independente" "derivada numérica da primitiva" "Regra de Simpson"` | Nenhuma ocorrência literal | Original (0%) |
| 8 | Seção 5.3 | `"o rigor científico exige explicitar as fronteiras técnicas do sistema sem atribuir-lhe capacidades"` | Nenhuma ocorrência literal | Original (0%) |
| 9 | Seção 6 | `"superou a limitação das calculadoras convencionais ao articular simultaneamente os registros algébrico, gráfico, tabular"` | Nenhuma ocorrência literal | Original (0%) |

**Veredicto de originalidade:** **0% de plágio detectado**. Todas as ideias provenientes da literatura encontram-se devidamente parafraseadas em redação autoral própria e acompanhadas das respectivas chamadas autor-data segundo a ABNT NBR 10520:2023.

---

## 2. Validação Bibliográfica das Referências (ABNT NBR 6023:2018)

Todas as oito obras listadas na seção `REFERÊNCIAS` foram verificadas na internet quanto à existência real, autoria, edição, editora, local, ano e identificadores (ISBN ou URI oficial), mantendo correspondência biunívoca (1:1) com as citações no texto.

| Referência | Verificação externa (edição / identificador) | Citada no texto? |
| :--- | :--- | :--- |
| BURDEN; FAIRES; BURDEN (2016) | *Análise numérica*, 3. ed. (trad. da 10. ed. americana), São Paulo: Cengage Learning, 2016 | Sim (Seções 2.2, 4.3, 4.4) |
| DUVAL (2003) | Capítulo em MACHADO (org.), *Aprendizagem em matemática*, Campinas: Papirus, 2003, p. 11-33 | Sim (Seção 2.1) |
| GUIDORIZZI (2018) | *Um curso de cálculo*, 6. ed., v. 1, Rio de Janeiro: LTC, 2018 (ISBN 978-85-216-3543-7) | Sim (Seção 2.1) |
| IEEE (2019) | *IEEE Std 754-2019: IEEE Standard for Floating-Point Arithmetic*, New York: IEEE, jul. 2019 | Sim (Seção 2.2) |
| NIELSEN (1993) | *Usability engineering*, San Francisco: Morgan Kaufmann, 1993 | Sim (Seções 2.3, 5.1) |
| SOMMERVILLE (2018) | *Engenharia de software*, 10. ed., São Paulo: Pearson Education do Brasil, 2018 | Sim (Seção 2.3) |
| STEWART (2017) | *Cálculo*, v. 1, trad. da 8. ed. norte-americana por Helena Maria Ávila de Castro, São Paulo: Cengage Learning, 2017 (ISBN 978-85-221-2685-9) | Sim (Seções 2.1, 4.4) |
| W3C (2018) | *Web Content Accessibility Guidelines (WCAG) 2.1*, W3C Recommendation, 5 jun. 2018, URI oficial `REC-WCAG21-20180605` | Sim (Seções 2.3, 3.3, 5.1) |

---

## 3. Matriz de Conformidade Normativa (ABNT e IBGE)

| Norma | Requisitos auditados | Situação final |
| :--- | :--- | :--- |
| **ABNT NBR 6022:2018** | Elementos pré-textuais (título e subtítulo nos dois idiomas, autoria com nota de afiliação/orientação, resumo e *abstract*), textuais (Introdução, Desenvolvimento, Considerações Finais) e pós-textuais na ordem obrigatória (**Referências → Agradecimentos**) | **Conforme** |
| **ABNT NBR 6028:2021** | Resumo em parágrafo único, voz ativa na 3ª pessoa, 226 palavras (faixa exigida: 100–250 palavras); *Abstract* com 207 palavras; *Palavras-chave* e *Keywords* separadas por `;`, iniciais minúsculas (salvo nomes próprios) e encerradas por ponto final `.`; ausência de negrito ou siglas não definidas no resumo | **Conforme** |
| **ABNT NBR 6024:2012** | Numeração progressiva em algarismos arábicos até a seção terciária, sem ponto/hífen/travessão após o número (`1 INTRODUÇÃO`, `2.1 ...`), 20 seções numeradas em sequência estrita; elementos pré/pós-textuais sem numeração; uso de alíneas (`a)`, `b)`, `c)`) no corpo textual | **Conforme** |
| **ABNT NBR 10520:2023** | Citações autor-data com sobrenomes em minúsculas (inicial maiúscula) dentro dos parênteses — ex.: `(Burden; Faires; Burden, 2016)`, `(Stewart, 2017)` —, siglas oficiais mantidas em maiúsculas (`IEEE`, `W3C`), ponto final sempre após o fechamento dos parênteses | **Conforme** |
| **ABNT NBR 6023:2018** | Referências em ordem alfabética estrita, alinhadas à esquerda, espaço simples com separação entre entradas, títulos em negrito, subtítulos sem negrito, edição especificada, URL sem `< >` e data de acesso padronizada (`30 nov. 2026`) | **Conforme** |
| **IBGE (1993) / Ilustrações** | Distinção rigorosa entre **Tabelas 1 e 2** (dados numéricos, bordas laterais abertas no HTML/DOCX, nota de arredondamento na Tabela 1) e **Quadros 1 a 4** (dados qualitativos/heterogêneos, bordas fechadas); **Figuras 1 a 10** com título acima (`Figura N – ...`), `Fonte:` abaixo e chamada prévia obrigatória no texto; **Equações (1) a (7)** numeradas à direita (`\tag{n}`) e referenciadas no texto | **Conforme** |
| **Diagramação A4 (DOCX / HTML)** | Papel A4, margens 3 cm (superior/esquerda) e 2 cm (inferior/direita), fonte *Times New Roman* 12 pt, espaçamento 1,5, recuo de parágrafo 1,25 cm, legendas/fontes/notas em 10 pt com espaçamento simples, paginação no canto superior direito a partir da 2ª folha | **Conforme** |

---

## 4. Correções Aplicadas após a Revisão Independente e Auditoria Automatizada

A revisão combinou três camadas independentes: (i) auditor automatizado em Python + `aspell` (inglês); (ii) suíte `npm test` (incluindo `tests/documentacao-links.test.js` para validar os vínculos das figuras); e (iii) parecer crítico linha a linha focado em ABNT, Língua Portuguesa e conferência factual contra o código-fonte. Todos os apontamentos foram corrigidos:

1. **Ordem pós-textual NBR 6022:2018 (Crítico C6):** `REFERÊNCIAS` foi movida para antes de `AGRADECIMENTOS`.
2. **Métricas atualizadas ao estado exato do repositório (Críticos C1–C4):** atualização de `18.527` linhas totais (`5.647` em `app.js`, `3.665` em `motor-matematico.js`, `3.167` em `tests/`, `2.926` em `estilos.css`), `85` funções em `MathLabCalc` (`36` públicas e `49` auxiliares), `235` casos em `propriedades-calculo.test.js` e `152` vínculos em `16` arquivos `.md` (com regeneração das Figuras 1 e 10 e remoção de títulos duplicados internos nos PNGs).
3. **Nota de arredondamento IBGE e contraste WCAG (Críticos C4–C5):** inclusão da nota de arredondamento na Tabela 1 e correção do fundo escuro de referência na Tabela 2 de `#0B1220` para `#111B2E` (`--bg-surface`), explicitando tratar-se do *menor contraste medido*.
4. **Classificação IBGE e dupla contagem (Importante I3):** conversão da antiga Tabela 3 heterogênea para **Quadro 4**, correção de `trigonometria-modulo.test.js` para `7 blocos + 243 combinações` e expansão de `(4.000 comparações)`.
5. **Equações, siglas, autoria e referências (Importantes I1, I2, I4–I7):** adoção de `\tag{1}` a `\tag{7}` com chamada explícita no texto e definição de $r_1, r_2$ e $h$; introdução de todas as siglas na primeira ocorrência (`AP2`, `QA`, `IA`, `DOM`, `DPR`, `OFL 1.1`, `UI`, `IEEE`, `W3C`); correção de `alto DPI` para `alta densidade de pixels (DPR)`; inclusão de `src/js/interface/abertura.js` na Camada 1 e Tabela 1; registro do navegador Brave ($n = 10$) e do CLS inicial (`0,226`) em `test:abertura`; ajuste de edição em Stewart (2017) e local/editora em W3C (2018).
6. **Ortografia, gramática, pontuação e estilo (Importante I8 e Sugestões):** correção de `re-renderização` → `rerrenderização`, `desvio padrão` → `desvio-padrão`, `1º e 2º grau` → `1º e 2º graus`, substituição de ocorrências impróprias de `onde` por `na qual`/`nos quais`/`nas quais`/`em que`, eliminação de redundâncias de citação no mesmo parágrafo, ajuste de vírgulas, padronização de itálico em todos os estrangeirismos, refinamento do *Abstract* em inglês e substituição de listas por alíneas (`a)`, `b)`, `c)`).
7. **Verificação visual das figuras:** substituição de glifo incompatível `ℝ²` por `R²` na legenda interna da Figura 9 e centralização dos rótulos do eixo horizontal na Figura 10; todas as 10 figuras foram inspecionadas visualmente antes da exportação.

---

## 5. Resultado Final das Verificações Automatizadas

- **Auditor ABNT/Numeração/Pontuação (`auditar_abnt.py`):** `0 erro(s), 0 aviso(s)` (Resumo: 226 palavras; Abstract: 207 palavras; Aspell `en_US`: 0 erros; 20 seções numeradas; 10 figuras; 2 tabelas; 4 quadros; 7 equações; 8 referências em ordem alfabética e correspondência 1:1).
- **Validação OOXML do `.docx`:** 15 entradas íntegras, 10 imagens PNG embutidas, XML 100% válido.
- **Suíte do projeto (`npm test` e `npm run test:golden`):** 12 suítes Node.js 100% aprovadas, 235 casos de propriedades aprovados, 309 entradas *golden master* reproduzidas e integridade total dos links relativos na documentação.
