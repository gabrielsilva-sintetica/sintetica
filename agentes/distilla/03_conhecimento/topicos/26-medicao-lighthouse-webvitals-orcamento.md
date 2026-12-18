# Medição de performance: Lighthouse, web-vitals em campo, orçamento e CI

**Resumo em 3 linhas**
- Lab (Lighthouse/DevTools) diagnostica e serve de regressão; campo (web-vitals/CrUX, p75) diz a verdade do usuário. Use os dois: lab para achar o porquê, campo para saber se importa.
- Defina um orçamento por tipo de página (doc 11 §C) e faça o CI falhar quando estourar (`size-limit` + `lighthouse --budget-path`/Lighthouse CI).
- Meça em build de produção, mobile com throttling, 3-5 rodadas (mediana). Medidas feitas em painel oculto ou sem paint (como o doc 06) NÃO valem para FCP/LCP.

## Quando usar / quando NÃO usar
- Sempre: antes de começar (baseline), a cada PR (orçamento no CI), e após deploy (campo).
- RUM com web-vitals: em produção, mesmo em amostra (5-10%). NÃO para sites sem analytics/consentimento definido: respeite LGPD (agregue, sem PII).
- unlighthouse: sites com muitas rotas; para landing de 1 página, PageSpeed/Lighthouse bastam (doc 11 §11).
- NÃO otimize por nota do Lighthouse isolada (varia +-5); otimize LCP/INP/CLS reais.

## Como funciona (princípio)
- **Lab**: Lighthouse simula Moto G com CPU 4x mais lenta; score = FCP 10% + LCP 25% + TBT 30% + CLS 25% + SI 10% (doc 11 §11). TBT e LCP somam 55%: JS e imagem hero mandam. Curvas: LCP mobile p10 2500 ms / mediana 4000 ms; TBT p10 200 / mediana 600.
- **Campo**: `web-vitals` mede LCP (último entry, relativo à ativação), CLS (janelas de sessão: gap < 1 s, janela < 5 s, maior sessão) e INP (maior das 10 piores interações; p98 estimado a cada 50 interações) com limiares LCP 2,5/4 s, INP 200/500 ms, CLS 0,1/0,25 (doc 11 §1).
- **Orçamento**: teto de KB e de métricas, automatizado; muda "otimizar" de ato heroico para guarda de regressão.

## Receita genérica
**1. RUM mínimo (~3 KB gz; 5,2 KB com attribution)**
```html
<script type="module">
// carregue em idle; não bloqueia. HTML puro: self-host ou CDN; bundlers: import normal.
import { onLCP, onINP, onCLS } from 'https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.js?module';
const send = m => {
  const body = JSON.stringify({ n: m.name, v: Math.round(m.name === 'CLS' ? m.value * 1000 : m.value), r: m.rating,
    id: m.id, nav: m.navigationType, a: m.attribution && (m.attribution.element || m.attribution.interactionTarget) });
  (navigator.sendBeacon && navigator.sendBeacon('/vitals', body)) || fetch('/vitals', { method: 'POST', body, keepalive: true });
};
onLCP(send); onINP(send); onCLS(send);
</script>
```
(O doc 11 mediu a v6.2.2; a URL/versão acima é ilustrativa: confirme a versão que usa.) Next: `useReportWebVitals` (usa a lib por baixo, doc 11 §1). Envie só com consentimento de analytics quando houver identificação; sem PII.
**2. Lighthouse CLI e orçamento**
```bash
npx lighthouse https://site --preset=perf --form-factor=mobile --throttling-method=simulate \
  --budget-path=budget.json --output=html --output-path=./lh.html   # repita 3-5x, use a mediana
```
```json
[{"path":"/*","resourceSizes":[{"resourceType":"script","budget":90},{"resourceType":"stylesheet","budget":25},{"resourceType":"image","budget":700},{"resourceType":"font","budget":80},{"resourceType":"total","budget":1000}],
  "timings":[{"metric":"largest-contentful-paint","budget":2500},{"metric":"total-blocking-time","budget":200},{"metric":"cumulative-layout-shift","budget":0.1}]}]
```
(valores = linha "Landing com animação", doc 11 §C; ajuste pela tabela abaixo.)
**3. size-limit no CI (JS/CSS gzip)**
```json
"size-limit": [
  {"path": "dist/assets/*.js",  "limit": "90 kB", "gzip": true},
  {"path": "dist/assets/*.css", "limit": "25 kB", "gzip": true}
], "scripts": { "size": "size-limit" }
```
`npm i -D size-limit @size-limit/file` (ou `@size-limit/esbuild-why` e `--why` para ver o que pesa; `size-limit-action` comenta o delta no PR, doc 11 §12). Next: aponte para `.next/static/chunks/*.js`; Astro/Vite: `dist/`.
**4. Lighthouse CI em GitHub Actions**: `npx @lhci/cli autorun` com `assertions` (LCP, TBT, CLS, `total-byte-weight`) [NÃO CONFIRMADO: arquivo de config não foi testado nos docs].
**5. Medição manual**: DevTools > Performance (mobile, CPU 4x, rede "Fast 4G"/"Slow 4G"): leia Interactions (INP), Layout Shifts, LCP no Timings, Long Tasks; Coverage para JS/CSS não usado; Network com "Disable cache".

## Parâmetros recomendados (orçamento por tipo de página, doc 11 §C; gzip/brotli, 1ª carga mobile)
| Tipo | JS | CSS | Imagens | Fontes | Total | Meta de campo p75 |
|---|---|---|---|---|---|---|
| Landing estática | <= 30 KB (ideal 0-15) | <= 15 KB | hero <= 100 KB / total <= 400 KB | <= 60 KB | <= 600 KB | LCP <= 2,0 s; INP <= 150 ms; CLS <= 0,05; TBT <= 100 ms |
| Landing com animação (Lenis/motion/canvas) | <= 90 KB (animação <= 30 KB, lazy) | <= 25 KB | hero <= 150 KB / total <= 700 KB | <= 80 KB | <= 1,0 MB | LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1; TBT <= 200 ms |
| Serviço com formulário/prova social | <= 60 KB | <= 20 KB | total <= 600 KB | <= 80 KB | <= 900 KB | LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 |
| Site/app (Next/React) | <= 170 KB (React ~69 incluso) | <= 40 KB | total <= 800 KB | <= 100 KB | <= 1,3 MB | idem |
Regras: JS é o KB mais caro (parse+execução; 3-10x o custo de imagem em main thread); terceiros contam; nenhuma imagem > 150 KB acima da dobra; revisar trimestralmente; orçamento é teto, não meta (doc 11 §C).

## Acessibilidade e reduced-motion
- Rode Lighthouse a11y e axe junto com a performance; um score de performance alto não implica acessível.
- Meça com `prefers-reduced-motion: reduce` emulado também: o caminho "estático" deve ficar mais leve; se ficar mais pesado, há bug.
- INP ruim costuma estar em menus/acordeões: use o `attribution` para achar o elemento (doc 11 §1).

## Performance (custo das próprias ferramentas)
- web-vitals 3,1 KB gz (5,2 com attribution); size-limit/Lighthouse rodam fora do navegador do usuário (0 KB).
- Lighthouse CI adiciona minutos ao pipeline; rode em páginas-chave, não no site inteiro.

## Armadilhas
- **Limitação do doc 06**: o navegador embutido ficava parcialmente oculto, `paint` e `largest-contentful-paint` vieram vazios; **FCP e LCP: [NÃO MEDIDO]**, CLS lido = 0 com a mesma ressalva, tempos de rede só dão ordem de grandeza (TTFB ~1,2 s, DCL/load ~2,4 s no ambiente, doc 06 §0-§1). Nunca cite esses números como Lighthouse. Para FCP/LCP reais: janela visível, Lighthouse/PageSpeed, ou web-vitals em campo.
- `scrollHeight` variável com `content-visibility` e placeholders errados (3,5k a 16,8k px, doc 06 §1) pode esconder instabilidade: CLS lido 0 não significa "sem salto" visual (a barra de rolagem pulava).
- Rodar em dev server, com extensões ou em aba normal; medir sem throttling; 1 rodada só.
- Comparar lab de 2 máquinas diferentes; orçamento folgado demais nunca falha (doc 11 §12).
- Confundir TBT (lab) com INP (campo); Lighthouse não mede INP real (doc 11 §11).
- Prefetch/prerender (Speculation Rules) distorce LCP da 2ª página: use `navigationType` e `activationStart` (doc 11 §2).
- Bots no RUM; INP/CLS só finalizam ao ocultar a aba (use `sendBeacon` em `visibilitychange`).

## Como validar/medir (rotina sugerida)
1. Baseline: 5 runs Lighthouse mobile da home e de 1 página interna; guarde a mediana.
2. Alterou algo: `npm run build && npm run size` (JS/CSS) + Lighthouse local contra `next start`/`vite preview`.
3. PR: size-limit-action + Lighthouse CI com asserts.
4. Pós-deploy: PageSpeed Insights (inclui CrUX) e painel próprio com p75 de LCP/INP/CLS por rota e por dispositivo.
5. Mensal: unlighthouse (`npx unlighthouse --site https://exemplo.com`) para achar a rota-problema.

## Checklist
- [ ] Orçamento escolhido por tipo de página e versionado no repo (`budget.json`, `size-limit`).
- [ ] CI falha ao estourar JS/CSS gzip e LCP/TBT/CLS de lab.
- [ ] Medição em build de produção, mobile + throttling, mediana de 3-5 rodadas.
- [ ] web-vitals em produção (LCP/INP/CLS com attribution), p75 por rota.
- [ ] Terceiros inventariados e contados no orçamento.
- [ ] LCP element identificado (insight `lcp-discovery`/`lcp-breakdown`) e imagem hero sem lazy.
- [ ] CLS: imagens/embeds com dimensões; fontes com fallback ajustado.
- [ ] Registrar limitações de cada medição (ex.: painel oculto) no relatório.

## Estudos de caso
- **Web Star (medido, doc 06)**: home 50 requests, ~1,03 MB transferidos, JS 36 arquivos ~597 KB gz / 1,87 MB decodificado, bundle principal 175 KB gz, `vendor-motion` 83 KB gz, `vendor-markdown` 196 KB gz baixado só por causa do chat, ~980 nós DOM, 3 canvas. Frente ao orçamento "landing com animação" (JS <= 90 KB), estaria ~6,6x acima; fica na linha "site/app" apenas com ressalvas (JS 597 KB gz vs. 170). Esse é um exemplo de por que medir: dá para ter ótimo visual e JS fora de orçamento.
- **Sintetica**: First Load ~103-112 kB (documento original, doc 01), sem testes/CI/bundle analyzer (doc 09: dívida baixa "sem testes/eslint/CI; sem bundle analyzer").

## Fontes
Docs: 01, 06 §0/§1/§2/§6, 09, 11 §0/§1/§2/§11/§12/§A/§B/§C.
Repos: `05_terceiros/repos_ref/web-vitals/src/{onLCP,onCLS,onINP}.ts`, `05_terceiros/repos_ref/lighthouse/core/config/default-config.js`, `05_terceiros/repos_ref/unlighthouse`, `05_terceiros/repos_ref/size-limit`, `05_terceiros/repos_ref/quicklink`, `05_terceiros/repos_ref/instant.page`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Velocidade de carga e orçamento de peso (LCP)](../design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Resposta à interação (INP) e desempenho percebido](../design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Experimentação (A/B)](../design/conceitos/61-experimentacao.md) — Conversão e posicionamento
- [Decisão registrada e medição (os pares do treino)](../design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
