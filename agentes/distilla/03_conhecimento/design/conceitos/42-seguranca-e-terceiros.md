---
id: seguranca-e-terceiros
titulo: "Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)"
familia: qualidade
grupo: confianca
pergunta: "que código de fora roda nesta página, quem autorizou, e o que impede um script injetado de rodar?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "web.dev, Mitigate cross-site scripting (XSS) with a strict Content Security Policy (atualizado 2024-09-13), web.dev/articles/strict-csp — 2026-10-28"
  - "web.dev, Third-party JavaScript (atualizado 2019-08-13), web.dev/articles/third-party-javascript — 2026-10-28"
  - "GOV.UK Design System, Cookie banner, design-system.service.gov.uk/components/cookie-banner — 2026-10-28"
  - "doc 14 §2 (CSP e cabeçalhos: conjunto-base, helmet, Next com e sem nonce, verificação) — 2026-10-01"
  - "tópico 19 (Consent Mode v2, tudo negado por padrão, banner com 3 ações) — 2026-10-01"
  - "tópico 29 §G e §H (terceiros, consentimento, segurança) — 2026-10-01"
  - "tópico 36 passos 6 e 16 (dado pessoal fora da URL; Rejeitar no 1º nível em 3 de 20) — 2026-10-23"
  - "doc 17 P5 (CSPProvider do Base UI; checar style=) e doc 25 §2.8 (PostHog 102 style=) — 2026-10-23"
  - "medição própria: cabeçalhos de 14 páginas iniciais por curl (script-src analisado por diretiva) e hosts de terceiros por carga na VM do Colab (medir-qualidade-layout.py) — 2026-10-28"
medidas:
  - "CSP aplicada (não só report-only) com script-src por nonce ou hash, sem 'unsafe-inline' efetivo, object-src 'none', base-uri 'none' ou 'self' | curl -I, csp-evaluator | web.dev strict-csp"
  - "0 requisições a analytics ou marketing antes do consentimento | DevTools Network em visita limpa | tópico 19"
  - "hosts de terceiros na 1ª carga ≤ 3, cada um com dono e motivo escritos | medir-qualidade-layout.py, Lighthouse third-parties | seção Regras"
  - "HSTS, X-Content-Type-Options: nosniff e frame-ancestors presentes | curl -I | doc 14 §2.1"
topicos: [19, 29, 36, 23]
docs: [14, 17, 25, 23]
repos: [csp-evaluator, helmet, dompurify, partytown, lite-youtube-embed, file-type, ratelimit-js]
vm: []
ferramentas: [medir-qualidade-layout.py, detectar-pilha.js]
toolkits: [pesquisa-na-vm]
starter_kit: [nextjs]
links: [formularios-e-seguranca.md]
mcp: [chrome-devtools-mcp]
conceitos: [velocidade-de-carga, estabilidade-visual, melhoria-progressiva, fronteira-cliente-servidor, atrito]
tensoes: []
---

# 42 — Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)

## Em uma frase
Só roda na página o script que o servidor autorizou naquela resposta (nonce ou hash), cada terceiro tem dono, motivo e
lugar no orçamento, e nada de analytics ou marketing carrega antes de a pessoa dizer sim.

## Quando importa e quando não usar
- Sempre que há formulário, conta, pagamento, conteúdo de usuário, ou qualquer terceiro (analytics, chat, A/B, vídeo,
  pixel, mapa).
- Sinais: CSP com `'unsafe-inline'` em `script-src` ou só em modo de relatório; GTM no `<head>` antes do consentimento;
  dezenas de domínios na primeira carga; dado pessoal em parâmetro de URL; `style=` gerado por biblioteca que trava a
  CSP de estilo.
- Peso e LCP dos terceiros são também do [34](34-velocidade-de-carga.md); aqui é autorização e confiança.

## O que a evidência diz
- [LIDO 2026-10-28: web.dev, strict CSP] CSP estrita = baseada em nonce (aleatório por resposta, ≥ 128 bits) ou hash
  (SHA-256 do script inline), com `'strict-dynamic'` (scripts confiáveis podem carregar outros), `object-src 'none'` e
  `base-uri 'none'`. CSP de lista de domínios é contornável e dá pouca proteção contra XSS.
- [LIDO 2026-10-28: web.dev, Third-party JavaScript] Terceiro síncrono atrasa o documento; scripts de A/B atrasam a
  renderização mesmo assíncronos; orçamento para terceiros; dois fornecedores para a mesma função é desperdício.
- [LIDO 2026-10-28: GOV.UK, Cookie banner] Não grava cookie não essencial antes do aceite; guarda a escolha por 1 ano;
  versão de servidor sem JS; Aceitar e Rejeitar com o mesmo componente de botão.
- [LIDO 2026-10-01: doc 14 §2] Conjunto-base de cabeçalhos (CSP, HSTS, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, `frame-ancestors`); Next com nonce gerado no middleware/proxy; verificação com csp-evaluator.
- [LIDO 2026-10-01: tópico 19] Consent Mode v2 com tudo negado por padrão e o carregador só depois do aceite; banner com
  essencial travado, analytics e marketing; aceitar tudo, recusar opcionais, salvar seleção.
- [OBSERVADO 2026-10-23: tópico 36 passos 6 e 16] Dado pessoal nunca na URL; "Rejeitar" no 1º nível e no mesmo peso em
  só 3 de 20 sites de tecnologia (Microsoft, Netlify, Atlassian).
- [MEDIDO 2026-10-23: doc 25 §2.8] Widget de replay/analytics injetando 102 `style=` (PostHog): conflito com CSP de estilo.

## Regras de decisão
- **CSP aplicada com `script-src` por nonce ou hash e `'strict-dynamic'`; `object-src 'none'`; `base-uri 'none'`**
  (web.dev, strict-csp). Report-only só como etapa de transição com data para virar aplicada.
- **`'unsafe-inline'` em `script-src` só como fallback ao lado de nonce + `'strict-dynamic'`** (navegador moderno ignora);
  sozinho, nunca (web.dev, strict-csp).
- **0 requisições de analytics/marketing antes do consentimento**; Rejeitar no mesmo nível e peso de Aceitar (tópico 19;
  GOV.UK cookie banner; tópico 36 passo 16).
- **Terceiros na 1ª carga ≤ 3 hosts**, cada um com dono, motivo e KB no orçamento [INFERÊNCIA 2026-10-28: limiar desta
  frente, a partir da medição abaixo — GOV.UK, Apple e Shopify carregam 0; IBM 55]; vídeo e chat por fachada (clique
  carrega) (doc 13 §7B; web.dev, third-party).
- **Cabeçalhos mínimos: HSTS, `nosniff`, `frame-ancestors`, `Referrer-Policy`** (doc 14 §2.1).
- **Biblioteca que injeta `style=` em massa → fora, ou isolada**, se a CSP de estilo é estrita (doc 17 P5; doc 25 §2.8).
- **Dado pessoal nunca em URL** (tópico 36 passo 6); conteúdo de usuário em HTML só sanitizado (DOMPurify).

## Como vira interface
```http
Content-Security-Policy: script-src 'nonce-R4nd0m' 'strict-dynamic' 'unsafe-inline' https:; object-src 'none';
  base-uri 'none'; frame-ancestors 'self'; form-action 'self'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```
- Banner de consentimento como formulário de servidor (funciona sem JS; ver [38](38-melhoria-progressiva.md)) e sem
  cobrir o foco ([36](36-estabilidade-visual.md)).
- Fachada de vídeo: imagem + botão; o player só carrega no clique.

## Tokens e componentes
- Componente `Terceiro` (ou registro) com dono, motivo, categoria de consentimento e KB — a lista é a fonte da CSP.
- Peças: [tópico 19](../../topicos/19-terceiros-consent-analytics.md), [tópico 29](../../topicos/29-checklist-qa-final.md)
  §G–§H, [tópico 23](../../topicos/23-formularios-e-upload.md) (formulário e anti-spam); `04_recursos/ferramentas/detectar-pilha.js`
  (terceiros), `04_recursos/ferramentas/medir-qualidade-layout.py` (cabeçalhos e hosts em lote, na VM via `04_recursos/toolkits/pesquisa-na-vm`);
  `04_recursos/starter_kit/nextjs` (cabeçalhos); referências **não clonadas nesta máquina**:
  [csp-evaluator](https://github.com/google/csp-evaluator) (avaliar a política), [helmet](https://github.com/helmetjs/helmet)
  (cabeçalhos no Node), [dompurify](https://github.com/cure53/DOMPurify) (sanitizar HTML),
  [partytown](https://github.com/BuilderIO/partytown) (terceiro em worker; beta, ver tópico 19),
  [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed) (fachada).

## Piso técnico
- CSP estrita é o piso do MANIFESTO; nonce exige HTML dinâmico (servidor) ou hash para inline estático.
- Consentimento acessível: botões reais, foco gerido, sem padrão escuro.
- Nenhum segredo no cliente ([37](37-fronteira-cliente-servidor.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: curl -I das páginas iniciais, `script-src` lido por diretiva; hosts de terceiros = mediana de 5
cargas na VM]

| Marca | CSP aplicada | `script-src` | `object-src 'none'` | Hosts de terceiros |
|---|---|---|---|---|
| GOV.UK | sim | nonce, sem `unsafe-inline` | sim | 0 |
| GitHub | sim | hash, sem `unsafe-inline` | não | 1 |
| Stripe (resposta 307) | sim | hash, sem `unsafe-inline` | sim | 2 |
| Mercado Livre | sim (+ report-only) | nonce + `strict-dynamic` (+ `unsafe-inline` de fallback) | não | — |
| Airbnb | sim | hash (+ `unsafe-eval`) | não | 1 |
| Apple | sim | `unsafe-inline` + `unsafe-eval` | não | 0 |
| Linear, Notion, Figma | sim | `unsafe-inline` + `unsafe-eval` | Figma sim | 0, 3, 3 |
| Vercel | **só report-only** + aplicada com `unsafe-inline` | lista | não | 1 |
| Shopify, BBC, Nubank | **não** | — | — | Shopify 0 |
| IBM | sim (resposta 303) | — | — | **55** |

- Leitura: só GOV.UK, GitHub e Stripe chegam perto da CSP estrita do web.dev (nonce ou hash, sem `unsafe-inline`); o
  Mercado Livre usa o padrão exato recomendado (nonce + `strict-dynamic` com fallback). Todas as 14 enviam HSTS. O
  número de terceiros varia de 0 (GOV.UK, Apple, Shopify, Linear) a 55 (IBM, que também foi a mais lenta: LCP 25,7 s
  na mesma condição).
- [LIDO 2026-10-28: web.dev strict-csp] O Google publica a política estrita e a recomenda no lugar da lista de domínios.
- [OBSERVADO 2026-10-23: tópico 36 passo 16] Microsoft, Netlify e Atlassian com "Rejeitar" no 1º nível.

## Como medir
1. `curl -sI <url>` → ler a CSP por diretiva; colar em csp-evaluator; Lighthouse "Ensure CSP is effective against XSS".
2. Visita limpa (perfil novo): Network filtrado por domínio — nada de analytics antes do aceite; depois do aceite, aparece.
3. `medir-qualidade-layout.py`: hosts de terceiros e KB por carga; Lighthouse `third-parties-insight`.
4. `grep -rnE "(nome|email|telefone|cpf)=" ` nas rotas de redirecionamento.

## Treino
1. Escreva a CSP estrita de uma página Next com nonce; prove com csp-evaluator e com um `<script>` injetado que não roda.
2. Faça o inventário de terceiros de um site real (dono, motivo, KB, categoria) e corte o primeiro sem dono.
3. Reescreva um banner com "Aceitar" grande e "Configurar" escondido para 3 ações no mesmo peso, funcionando sem JS.

## Tensões e erros comuns
- **Marketing × CSP**: tag manager quer `unsafe-inline`/`unsafe-eval`; use nonce com `strict-dynamic` e governança da tag.
- Report-only eterno (Vercel); CSP só na resposta de redirecionamento; nonce fixo (não muda por resposta).
- Consentimento × medição: sem aceite, medir no servidor e agregado (tópico 19).

## Onde aplicar
- **Landing:** 0–3 terceiros, banner de servidor, CSP com hash (estática).
- **Loja:** pagamento em iframe do provedor; `form-action` restrito; avaliações sanitizadas.
- **SaaS/painel:** nonce por resposta; conteúdo de usuário sanitizado; `frame-ancestors 'none'`.
- **App web:** segredos só no servidor; terceiros de suporte por clique.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [19](../../topicos/19-terceiros-consent-analytics.md) · [29](../../topicos/29-checklist-qa-final.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [23](../../topicos/23-formularios-e-upload.md)
- **Docs:** [14](../../../02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [23](../../../02_estudos/04_repositorios/23_mais_repos_e_links_estudados_r4.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [csp-evaluator](https://github.com/google/csp-evaluator) · [helmet](https://github.com/helmetjs/helmet) · [dompurify](https://github.com/cure53/DOMPurify) · [partytown](https://github.com/BuilderIO/partytown) · [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed) · [file-type](https://github.com/sindresorhus/file-type) · [ratelimit-js](https://github.com/upstash/ratelimit-js)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Atrito: pedir pouco](59-atrito.md)
- **Quem aponta para cá:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
