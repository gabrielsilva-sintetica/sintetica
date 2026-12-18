# MD de execução — `25-rodada5-repos-links-sites-apps`

```
Projeto:     aprendizado_frontend (super-repositório de conhecimento de front-end/UX)
Branch:      rodada-05 (ativa; esta sessão não roda git que mude estado)
Assignee:    Claude Code — sessão de pesquisa 5A (filha de local_2b353817-ef42-4bea-bd42-357b006a780d, o orquestrador)
Packet:      brief `instrucoes/brief-rodada-repos-links-sites-apps.md` com {R}=5, {RR}=05, {NN}=25,
             tema "Conversão, e-commerce e landing pages" (página de produto, carrinho e checkout, landing page,
             prova social, copywriting de conversão, formulários curtos); pedido do humano: três rodadas novas (5, 6, 7),
             cada uma com 10 repositórios, 10 links, 20 sites de grandes marcas e 20 apps
Ref_commit:  5d2752e (rodada-05 no início); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); nada commitado (o orquestrador faz o commit da rodada)
```

## Aceite

- [x] `25_rodada5_repos_links_sites_apps.md` na raiz, formato do METODO §12: 10 repositórios, 10 links, 20 sites, 20 apps (ou motivo e substituto), sem repetir a base.
- [x] Repositórios: clone raso/sparse, licença × `package.json`, grep (`'use client'`, `style=`, reduced motion, `aria-`/`role=`/`<label`), MCP/`llms.txt`.
- [x] Sites: navegador embutido em 1440 px e 375 px, grade do §8, [OBSERVADO] com data e largura; home + no máximo 1–2 páginas públicas; sem login, conta, compra, cookies não essenciais, CAPTCHA.
- [x] Capturas com `04_recursos/ferramentas/capturar-telas.mjs --rodada=05`, copiadas para o Drive `capturas/`, link pelo conector; cada upload listado aqui.
- [x] Apps: nada instalado, nenhuma conta; origem marcada (web pública × loja × doc oficial × vídeo oficial).
- [x] Aplicações para a K2CON em (a) MCPs/CLIs com JSON, (b) componentes/pacotes, (c) regras do DESIGN_SYSTEM, (d) padrões de grandes marcas para o Portal de Parceiros (sem JS obrigatório, CSP estrita), sem repetir DS, backlog nem docs 22–24.
- [x] Nenhum arquivo existente editado; nada em `C:\dev\K2CON` (só leitura); nada global; sem subagentes; scratchpad limpo.
- [x] Relatório final ≤ 250 palavras.

## Ler (e só isto)

- `AGENTS.md`, `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md` (Rodada 5 e Cotas), o brief-modelo.
- Para não repetir: `05_terceiros/repos_ref/MANIFESTO.md` (lista de `05_terceiros/repos_ref/`), `04_recursos/links/*.md`, grep dos candidatos em `*.md` e `03_conhecimento/topicos/`.
- Modelo: `23_mais_repos_e_links_estudados_r4.md` (§0, fichas, padrões, erratas, fontes, aplicações).
- K2CON (só leitura): `docs/arquitetura/DESIGN_SYSTEM.md`, `docs/diario/execucoes/arquivo/*--MELHORIAS.md`; listas já repassadas nos docs 22 §6, 23 §6 e 24 §4.

## Touch

- `25_rodada5_repos_links_sites_apps.md` (novo)
- `docs/diario/execucoes/25-rodada5-repos-links-sites-apps--MD_EXECUCAO.md` (este, novo)
- `05_terceiros/repos_ref/<nome>/` (clones novos)
- Drive `capturas/` (PNGs `r05-*`)

## Do not touch

- README, `03_conhecimento/topicos/`, `04_recursos/links/`, `04_recursos/mcp/`, `DRIVE.md`, `05_terceiros/repos_ref/MANIFESTO.md`, METODO, PLANO, docs existentes, `04_recursos/ferramentas/` (só executar).
- `C:\dev\K2CON\**`. Arquivos da sessão do doc 26.
- Git: nada de `add`, `commit`, `checkout`, `switch`, `stash`.

## Tópicos

### T1 — Contexto e escolha
Estado: feito
Log:
- 2026-10-23 — Grep na base: nenhum candidato de repositório da rodada 5 estudado antes (Payload só como palavra comum; Cal.com só como dono do coss ui no doc 17; GrowthBook e PostHog só como adaptadores do Flags SDK no doc 23). Links: só NN/g e Baymard já aparecem (`04_recursos/links/ux-pesquisa.md`, `04_recursos/links/ecommerce-conversao.md`) — entram com artigos novos, não com a home.
- 2026-10-23 — K2CON: o Portal tem páginas públicas de conversão (`/p/[slug]`, "Seja parceiro", landing pages geridas em `admin/landing-pages`); é para elas que a lista (d) aponta.
- 2026-10-23 — API do GitHub: `vercel/commerce` **arquivado** (2026-10-19, README aponta `vercel/shop`); `medusajs/nextjs-starter-medusa` **arquivado** (aponta `dtc-starter`); `calcom/cal.com` redireciona para `calcom/cal.diy` (MIT, edição comunitária). Troquei pelos sucessores.

### T2 — Clonar e medir os 10 repositórios
Estado: feito
Log:
- 2026-10-23 — Clones sparse em `05_terceiros/repos_ref/`: `vercel-shop` f4c2d46, `medusa-dtc-starter` 204130a, `saleor-storefront` a6e357a, `hydrogen` 9b81fff, `dawn` 0522253, `payload` aebbf75, `formbricks` f77455c, `growthbook` 7c856b5, `posthog-js` 670189f, `cal-diy` 0f19cc4 (pastas na tabela do doc 25). Primeiro grep usou `git ls-files` (lista arquivos fora do sparse) — refeito com `find` só no que está no disco.
- 2026-10-23 — Achados: Hydrogen responde 303 à página de origem em envio de formulário do carrinho; Medusa com rótulo flutuante sem `id` no campo (0 de 61 `<Input>` no endereço); Saleor Paper é **FSL-1.1-ALv2**; Dawn só pode ser usado para temas Shopify; Payload Form Builder sem `autocomplete` e largura por `style`; Formbricks aplica nonce de CSP aos `<style>`; PostHog publica várias versões por dia (fixar 1.438.6).
- 2026-10-23 — Aperto de mão (cache do npm no scratchpad): `@shopify/dev-mcp@1.16.0` → 5 ferramentas (com `OPT_OUT_INSTRUMENTATION=true`); `@growthbook/mcp@2.2.0` → `GrowthBook MCP Thin 2.2.0`, 4 ferramentas (env fictícia). Não testados: Landingfolio MCP (conta + token), `@stripe/mcp` (chave real). `@posthog/mcp` não é servidor.

### T3 — Links
Estado: feito
Log:
- 2026-10-23 — Status/`llms.txt` por curl: Baymard 200 (90 KB), Growth.Design 200 (13 KB, seção para agentes + `/markdown`), Really Good Emails 200 (1,7 KB); CXL, Copyhackers e Lapa Ninja 403 ao curl (Cloudflare), lidos no navegador. Baymard `/blog/…` redireciona para `/research-articles/…`.
- 2026-10-23 — Lidos: GoodUI (home, testes #672–673), Baymard (campos do checkout), CXL ("AI for CRO research"), Growth.Design (2 estudos em Markdown), Copyhackers (página de preços SaaS), Really Good Emails (categorias), Landingfolio (home + página do MCP), Lapa Ninja, Unbounce (benchmark, formulário de 10 campos), NN/g ("sludge").

### T4 — Sites (20) e capturas
Estado: feito
Log:
- 2026-10-23 — `node 04_recursos/ferramentas/capturar-telas.mjs --rodada=05` com 34 alvos (20 sites + 14 apps com web pública): 15 bloqueados (403 ou sala de espera/verificação: Nike, Zara, Mercado Livre, Magalu, Farfetch, ASOS, Sephora, Uniqlo, H&M, Netshoes, Boticário, Patagonia, Shopee, iFood, Mercado Pago). Os PNGs de bloqueio **não** subiram.
- 2026-10-23 — Navegador embutido, 1440 px e 375 px, home + até 2 páginas públicas, script de console para landmarks, nomes, `style=`, reduced motion, JSON-LD, CSP, formulários e barras fixas. Nenhum cookie aceito, nenhum login, nada adicionado ao carrinho. PDPs bloqueados por Akamai: Nike, Farfetch, Sephora; lista do Mercado Livre pediu verificação de conta; PDP da Patagonia caiu em sala de espera.
- 2026-10-23 — **Magalu** bloqueada também no navegador embutido (3 tentativas) → substituída por **Americanas** (varejo brasileiro do mesmo porte). Americanas não tem captura no Drive (entrou depois do lote).
- 2026-10-23 — Na página de apps do Stripe usei um clique em "View demo" (demo pública, sem envio de nada).

### T5 — Apps (20)
Estado: feito
Log:
- 2026-10-23 — Nada instalado, nenhuma conta. Origens: ficha e galeria do Google Play (pt-BR, BR) para 15 apps (4 primeiras capturas abertas numa sobreposição local na própria página para leitura, nada salvo); web pública para Airbnb (home + anúncio), Hotmart, Kiwify, Gumroad (produto público); demo pública do Stripe Checkout. Shopify admin web exige conta → app da loja.

### T6 — Escrever doc 25
Estado: feito
Log:
- 2026-10-23 — `25_rodada5_repos_links_sites_apps.md` no formato do METODO §12 (clones, §0 em 5 tabelas, fichas, padrões com contagem, erratas, fontes, aplicações (a)–(d)). Contagens do §5 conferidas contra os dados coletados e corrigidas antes de fechar.
- 2026-10-23 — K2CON só leitura: DESIGN_SYSTEM.md (mudou durante a sessão: §6.2 de `d82ef2a`, relido), backlogs, `(publico)/seja-parceiro`, `(publico)/p/[slug]`, `app/error.tsx`, `layout-area.tsx`, `services/parceiros-api/src/rotas/publico.rs`. **Achado:** o redirecionamento de erro do `/p/[slug]` põe `nome` e `telefone` do contato na query string.

## Uploads no Drive (`capturas/`, pasta `1IRifEgvY5mk6G0C7G0icibzk2pLi17iG`) — 2026-10-23

| Arquivo | Link |
|---|---|
| r05-amazon-desktop-2026-10-23.png | https://drive.google.com/file/d/1RQDMdjdb21JOpCnA6GF-KGtPNt0a8xaI/view |
| r05-amazon-375-2026-10-23.png | https://drive.google.com/file/d/1WPHWEbxnku7_x3_UJsGyptTxhND_Wjr3/view |
| r05-apple-store-desktop-2026-10-23.png | https://drive.google.com/file/d/1WaVoH36mlXFkjmxNLt92CdhcopQ0_Rhx/view |
| r05-apple-store-375-2026-10-23.png | https://drive.google.com/file/d/1_R1heJ3mBSvMgJSetE-OjoZrJEMapj7K/view |
| r05-natura-desktop-2026-10-23.png | https://drive.google.com/file/d/1WdMf1kTNO1HjxYbSgR-sK3LwbHFzSktA/view |
| r05-natura-375-2026-10-23.png | https://drive.google.com/file/d/1-ekF9ldAAPcZnkxAgdGYTGGAkQ8uxZpB/view |
| r05-ikea-desktop-2026-10-23.png | https://drive.google.com/file/d/105lr1TGXtYBKBD6OkImbRji-5gK2DN6o/view |
| r05-ikea-375-2026-10-23.png | https://drive.google.com/file/d/11rTzbXY49UtcsevN1BEiHzG1u5mGNhIA/view |
| r05-allbirds-desktop-2026-10-23.png | https://drive.google.com/file/d/1lJr8JBby-7nSkaOEMICl9QLcmgWr7aCw/view |
| r05-allbirds-375-2026-10-23.png | https://drive.google.com/file/d/1spp-2P07w0GnkO6POquJfRwFyTrUXE7D/view |
| r05-glossier-desktop-2026-10-23.png | https://drive.google.com/file/d/1BjxuQxV2KJVb9G7uSawxG_LC7xt9AGhv/view |
| r05-glossier-375-2026-10-23.png | https://drive.google.com/file/d/1IFdxQJ2zz_FE7r1_EaYMYAG91VBsqfp6/view |
| r05-renner-desktop-2026-10-23.png | https://drive.google.com/file/d/1FzTODbSBqI7nRIxK1b5_HY2lYgmBtF8p/view |
| r05-renner-375-2026-10-23.png | https://drive.google.com/file/d/1poS_2dlaPauA2Ihpkm4qKnNGxhxTkQsq/view |
| r05-shopify-desktop-2026-10-23.png | https://drive.google.com/file/d/1_3r7ksWjB9xRWm92CLjpg8gvnKnQdZDF/view |
| r05-shopify-375-2026-10-23.png | https://drive.google.com/file/d/1cgRcnbeCvfhMkqLj2m4twU-pItXq7Z2f/view |
| r05-app-airbnb-desktop-2026-10-23.png | https://drive.google.com/file/d/110ZiYBi0PZKlqY66ssUZ3nHLtmE93je0/view |
| r05-app-airbnb-375-2026-10-23.png | https://drive.google.com/file/d/1rynReB-dag5bEOV_Rh1-m7jzbYc_Nr1U/view |
| r05-app-booking-desktop-2026-10-23.png | https://drive.google.com/file/d/1L0QwcSxnWayVS_j5PRoN0POwPFjSfUCK/view |
| r05-app-booking-375-2026-10-23.png | https://drive.google.com/file/d/1cgRSekTzkqigXxqVyCwgrjoG-QZ86381/view |
| r05-app-nubank-desktop-2026-10-23.png | https://drive.google.com/file/d/1BQKLgQU_knzoqdOSSHafcyGUCwmwoj9a/view |
| r05-app-nubank-375-2026-10-23.png | https://drive.google.com/file/d/14NpvU014uCUk9gAo8DBfnJMnlsqCd0DO/view |
| r05-app-stripe-checkout-desktop-2026-10-23.png | https://drive.google.com/file/d/1NEyLeQ8GptDkrWenyCfJK5Jx6BauM1m0/view |
| r05-app-stripe-checkout-375-2026-10-23.png | https://drive.google.com/file/d/1N4SYNWEO0b9mIlak5kfH7nNnTml0U3HO/view |
| r05-app-gumroad-desktop-2026-10-23.png | https://drive.google.com/file/d/1jPPMKNr7TrzWOvexGGshv25jW9YWUDE5/view |
| r05-app-gumroad-375-2026-10-23.png | https://drive.google.com/file/d/1TQAWXboVGVWqqrnAy0F59zAYrT9Ds2t8/view |
| r05-app-hotmart-desktop-2026-10-23.png | https://drive.google.com/file/d/1RevdMFpAbnYquZqP53mXHMD8p3zcHT43/view |
| r05-app-hotmart-375-2026-10-23.png | https://drive.google.com/file/d/1po6OV6M4HPbjRlcJQ4t-bUKWXuB5liqE/view |
| r05-app-kiwify-desktop-2026-10-23.png | https://drive.google.com/file/d/1aOgkWmwgikRsp-9tvcefOP2l0Nslq-QH/view |
| r05-app-kiwify-375-2026-10-23.png | https://drive.google.com/file/d/1FSAgtsSSF7aT10EMhNijmQ3AjLCiu19p/view |
| r05-app-picpay-desktop-2026-10-23.png | https://drive.google.com/file/d/1Tcpy1E_a29t7kfsjBNjMgHYgvrOsWKXI/view |
| r05-app-picpay-375-2026-10-23.png | https://drive.google.com/file/d/16TSQ6f6MQrE-G5rOVVzzlAy4njwOA-Y5/view |
| r05-app-inter-desktop-2026-10-23.png | https://drive.google.com/file/d/1LUwE1s9nxZaTDY_UNYIskpxc0iEu3pSw/view |
| r05-app-inter-375-2026-10-23.png | https://drive.google.com/file/d/1N10Q1nRBiBHRS5LDf_-8-J9zyKvjLDzS/view |
| r05-app-rappi-desktop-2026-10-23.png | https://drive.google.com/file/d/1LevIw-KcLj7WmebqWJ72Y-EkOgdS-rK6/view |
| r05-app-rappi-375-2026-10-23.png | https://drive.google.com/file/d/1dYfcD919qCbNv6_9VLwk9xMJLyI7AWYN/view |
| r05-app-uber-desktop-2026-10-23.png | https://drive.google.com/file/d/1KKNgsP9qqG_MPgQvJ-mCmr0THmA9eUbh/view |
| r05-app-uber-375-2026-10-23.png | https://drive.google.com/file/d/1-aPPsqMP_3xuGU-5m5-MdUOJR5uFeWWe/view |

Total: 38 PNGs (≈ 17 MB). Bloqueados e não subidos: Nike, Zara, Mercado Livre, Magalu, Farfetch, ASOS, Sephora, Uniqlo, H&M, Netshoes, Boticário, Patagonia (sala de espera), Shopee (verificação), iFood, Mercado Pago.

## Sessões

### Sessão 1 — 2026-10-23 (sessão de pesquisa 5A)
**Feito**
- Doc `25_rodada5_repos_links_sites_apps.md`: 10 repositórios, 10 links, 20 sites, 20 apps, 2 MCPs com aperto de mão, padrões, erratas, fontes e aplicações (a)–(d).
- 10 clones sparse novos em `05_terceiros/repos_ref/` (lista no T2; o orquestrador gera o manifesto).
- 38 capturas no Drive (tabela acima).

**Não feito (motivo)**
- Magalu como site: bloqueio 403 em headless e no navegador embutido → substituída por Americanas.
- PDP de Nike, Farfetch, Sephora e Patagonia; lista do Mercado Livre: bloqueio de robô/sala de espera. Ficou a home (e lista, onde houve).
- Captura da Americanas: entrou depois do lote; observação só no navegador embutido.
- Aperto de mão do Landingfolio MCP e do Stripe MCP: exigiriam conta/chave real.

**Bloqueios:** nenhum que precise do humano.

**Teste rodado:** grep por repositório (find no sparse); script de console nos 20 sites a 1440/375; aperto de mão de 2 MCPs; `npm view` para fixar versões.

**Próximo ato (orquestrador):** integrar o doc 25 no índice; `node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`; passar as 38 linhas acima ao inventário do `DRIVE.md`; corrigir as URLs da Baymard em `04_recursos/links/ecommerce-conversao.md` (`/blog/` → `/research-articles/`); repassar à K2CON o achado do telefone na URL do `/p/[slug]` (§8 (c)7) e as listas (a)–(d).
