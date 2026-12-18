# Terceiros, consentimento e analytics

**Resumo em 3 linhas**
- Padrão: Consent Mode v2 com tudo **negado** por padrão e GTM/gtag injetados **só depois** do consentimento (ou se já houver escolha guardada).
- Banner acessível com 3 categorias (essencial travada, analytics, marketing) e 3 ações (aceitar tudo, recusar opcionais, salvar seleção).
- Terceiros (chat, vídeo, mapas, pixels) entram por facade/idle/Partytown e contam no orçamento de JS.

**Quando usar / quando NÃO usar**
- Usar: qualquer site com GA/GTM/Ads/pixels no Brasil (LGPD) ou UE (GDPR).
- NÃO usar Partytown como solução padrão: ainda beta e quebra scripts que leem layout (11 §3). Preferir remover o terceiro, carregar tardio ou server-side.

## Como funciona (princípio)
`gtag('consent','default',{...negado})` roda **antes** de qualquer tag Google. Tags só são baixadas quando o usuário aceita (`gtag('consent','update', …)` + injeção do loader). A escolha é versionada em `localStorage` (valor ausente/inválido/falha de storage = tudo negado). Quem já aceitou carrega as tags cedo, sem esperar hidratação (07 §1.1, §3.9).

## Receita genérica
**1) `<head>` (HTML puro/qualquer stack — inline, antes de tudo):**
```html
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('consent','default',{ ad_storage:'denied', analytics_storage:'denied', ad_user_data:'denied',
  ad_personalization:'denied', wait_for_update:500 });
var KEY = 'cookie-consent:v1';
window.loadGoogleTags = function (c) {
  if (window.__gtagLoaded || !(c.analytics || c.marketing)) return; window.__gtagLoaded = true;
  var s = document.createElement('script'); s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX'; document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', 'G-XXXXXXX');
};
try { var c = JSON.parse(localStorage.getItem(KEY)); if (c && c.version === 1) {   // visitante recorrente
  gtag('consent','update',{ analytics_storage:c.analytics?'granted':'denied', ad_storage:c.marketing?'granted':'denied',
    ad_user_data:c.marketing?'granted':'denied', ad_personalization:c.marketing?'granted':'denied' });
  window.loadGoogleTags(c); } } catch (e) {}
</script>
```
**2) Banner acessível (HTML + JS):**
```html
<div id="cc" role="dialog" aria-labelledby="cc-t" aria-modal="false" hidden>
  <h2 id="cc-t">Privacidade e cookies</h2>
  <p>Usamos cookies essenciais e, com seu consentimento, de análise e marketing.</p>
  <label><input type="checkbox" checked disabled> Essenciais (sempre ativos)</label>
  <label><input type="checkbox" id="cc-an"> Análise</label>
  <label><input type="checkbox" id="cc-mk"> Marketing</label>
  <button id="cc-all">Aceitar todos</button> <button id="cc-no">Recusar opcionais</button> <button id="cc-save">Salvar seleção</button>
  <a href="/privacidade">Política de privacidade</a>
</div>
<script>
const box = document.getElementById('cc');
function save(an, mk){ const c={essential:true,analytics:an,marketing:mk,version:1};
  try{localStorage.setItem('cookie-consent:v1',JSON.stringify(c))}catch(e){}
  gtag('consent','update',{analytics_storage:an?'granted':'denied',ad_storage:mk?'granted':'denied',ad_user_data:mk?'granted':'denied',ad_personalization:mk?'granted':'denied'});
  window.loadGoogleTags(c); box.hidden=true; dispatchEvent(new CustomEvent('privacy-consent-changed',{detail:c})); }
cc-all.onclick=()=>save(true,true); cc-no.onclick=()=>save(false,false);
cc-save.onclick=()=>save(document.getElementById('cc-an').checked,document.getElementById('cc-mk').checked);
if(!localStorage.getItem('cookie-consent:v1')) setTimeout(()=>box.hidden=false,2000);   // site estudado A: após 2 s
</script>
```
```css
#cc { position:fixed; inset:auto 1rem calc(1rem + env(safe-area-inset-bottom)) 1rem; max-width:28rem; z-index:9998; /* fixed => sem CLS */ }
@media print { #cc { display:none } }
```
React/Next: componente `'use client'` carregado via `dynamic` após o 1º commit; script `<Script id="consent-default" strategy="beforeInteractive">` com o bloco 1; `@next/third-parties` para GTM só depois do aceite. Permitir **reabrir** o banner (link "Preferências de cookies" no rodapé).
**3) Facades e terceiros pesados:**
```html
<lite-youtube videoid="ID" playlabel="Reproduzir: título do vídeo"></lite-youtube>   <!-- playlabel DESCRITIVO (leitor de tela); inclua <noscript> com link/iframe para indexação -->
<!-- Privacidade: o lite-youtube faz preconnect AUTOMÁTICO a google.com/doubleclick.net ao passar o mouse/focar (contato com terceiro antes do clique): se exigir consentimento (LGPD), remova a pré-conexão. Corrigido em 2026-10-01 (doc 13 §7B). -->   <!-- ~1,5 KB gz; iframe só no clique, youtube-nocookie -->
```
Chat/mapa: botão que importa o widget no clique ou em idle (`requestIdleCallback(..., {timeout:3000})`). Partytown (opcional): `<script type="text/partytown" src="…gtag/js?id=…">` + `partytown={forward:['dataLayer.push','gtag']}`; lib copiada para o mesmo origin (`partytown copylib`).
**4) Filtros de analytics:** só em hosts de produção, ignorar bots/`navigator.webdriver`, excluir rotas privadas e chaves PII (`name|email|phone|cpf|token…`) do payload (07 §3.9).

## Parâmetros recomendados
- Consent default: **todos negados**, `wait_for_update:500`; versão da escolha (`version:1`) para reconsentir quando mudar a política.
- Banner após **~2 s** na 1ª visita (não bloqueia LCP); 3 categorias; respeitar `safe-area-inset-bottom`.
- Orçamento: terceiros contam no JS; GTM + 2 pixels frequentemente > 150 KB (11 §C). Snippet Partytown ~1,3 KB + 13–14 KB gz lazy.
- Eventos úteis (site estudado A): `cta_click`, `scroll_depth` 25/50/75/100, `time_on_page` 15/30/60/120/300 s (aba visível), `web_vitals`.

## Acessibilidade e reduced-motion
Banner com `role="dialog"` + título, controles reais com `<label>`, foco visível, alvo ≥44 px, alcançável por teclado e sem armadilha de foco (não modal). Animação de entrada do banner respeita reduce (15). Não usar "dark patterns": "Recusar" tão visível quanto "Aceitar".

## Performance
Sem consentimento: 0 KB de tags Google. Com: GTM ≈ dezenas de KB + tags. Chat do site estudado A trouxe `vendor-markdown` 196 KB gz (06 §6): carregue no clique. `facade` troca ~500 KB+ de iframe por 1,5 KB.

## Armadilhas
- Carregar GTM no `<head>` "e depois pedir consentimento": viola o objetivo.
- Esquecer `wait_for_update` ou o default antes do loader.
- Chat/cookie carregados no 1º commit (não idle) como no site estudado A: ainda custam TBT (07 §3.10).
- Partytown com COOP/COEP pode quebrar embeds; testar se o pixel realmente dispara.
- `localStorage` indisponível (modo privado): tratar em try/catch = negado.
- Prerender/Speculation Rules executam analytics da página destino (usar `document.prerendering`).
- Banner `static` empurra conteúdo (CLS): usar `fixed`.

## Como validar/medir
- Network em visita limpa: nenhuma requisição a `googletagmanager`/`google-analytics` antes do aceite; depois do aceite, aparece. DevTools > Application: chave de consentimento.
- Google Tag Assistant / `dataLayer` no console para ver `consent default/update`.
- Lighthouse `third-parties-insight`; Performance: TBT com/sem consentimento. Testar recusar e reabrir preferências.

## Checklist
- [ ] `consent default` negado inline antes de qualquer tag.
- [ ] Tags só após aceite; recorrente carrega cedo via `localStorage`.
- [ ] 3 categorias + 3 ações + link de política + reabrir preferências.
- [ ] Banner `fixed`, acessível, com `safe-area`.
- [ ] Facades para vídeo/mapa/chat; terceiros em idle/clique.
- [ ] Filtros: host de produção, bots, rotas privadas, PII.
- [ ] Orçamento de terceiros medido.

## Estudos de caso
- **Web Star** (02 §4, 07 §1.1, §3.9, 12 §4): Consent Mode v2 `denied` + `wait_for_update:500` + `__wssLoadGoogleTags`; `cookie-consent:v1` (migra chave legada, evento `wss:privacy-consent-changed`); banner após 2 s, 3 categorias/3 ações, atributo `data-cookie-banner-open` no `<html>`; analytics filtrado por host/bots/PII; Chat e Cookie via `Deferred` (1º commit, não idle).
- **Sintetica** (09): sem analytics/consent documentados; links `wa.me` sem `?text=`, formulário sem consentimento LGPD (09). [NÃO CONFIRMADO] se há terceiros hoje.

## Fontes
02 §4; 04 §10; 07 §1.1, §3.9–§3.10; 09; 11 §3, §13, C; 12 §4; 06 §1, §6.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Espaço negativo e figura/fundo](../design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Estabilidade visual (CLS)](../design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
<!-- indice:fim -->
