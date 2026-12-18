# MD de execução — `29-rodada7-repos-links-sites-apps`

```
Projeto:     aprendizado_frontend (super-repositório de front-end/UX)
Branch:      rodada-07 (git, na própria pasta)
Assignee:    Claude Code — chat orquestrador (sessões paralelas recusadas pelo ambiente; ver MD 36 T5)
Packet:      instrucoes/brief-rodada-repos-links-sites-apps.md com R=7, NN=29, tema "Moda, arte e cultura: layout
             editorial, imagem e movimento"; pedido do humano: "20 sites de grandes marcas de e-commerce, tecnologia,
             moda ou arte, assim como 20 apps/programas/plataformas dos mesmos setores de grande magnitude"; e, no meio
             da rodada: "anote os componentes de alto nível… organizações de scripts e HTMLs e ferramentas… para
             aprender a reconhecer e a encontrar em repositórios, sites e vídeos"
Ref_commit:  11d93d6 (main depois da rodada 6)
Aberta em:   2026-10-24
Atualizada em: 2026-10-24
Estado da branch: concluída; commit único da rodada pelo orquestrador
```

## Aceite
- [x] `29_rodada7_repos_links_sites_apps.md` com 10 repositórios, 10 links, 20 sites, 20 apps; formato dos docs 25/27.
- [x] Nada repetido dos docs 10–28, `05_terceiros/repos_ref/MANIFESTO.md` e `04_recursos/links/`.
- [x] Capturas no Drive `capturas/` (`r07-*`, 26 arquivos), listadas abaixo e no `DRIVE.md`.
- [x] Aplicações para a K2CON em (a)–(d), sem repetir o DS nem as listas dos docs 22–28.
- [x] **Novo:** pilha detectada em cada site (`04_recursos/ferramentas/detectar-pilha.js`) + tabela "pilha → onde aprender" (§3.1).
- [ ] Passe interativo a 375 px (menu, alvos de toque) — **não feito**: o tempo foi para pilha e malha de design;
  há capturas headless a 375 px de 13 sites.
- [x] Scratchpad limpo (na higiene da rodada).

## Tópicos

### T1 — Repositórios (10)
Estado: feito
Log:
- 2026-10-24 — Candidatos conferidos na API do GitHub; Barba, Theatre.js, Splitting e Masonry parados (registrados
  como contraste). Clones rasos/sparse em `05_terceiros/repos_ref/`; `medir-repo.py` em todos. Baseline conferida no webstatus.dev.

### T2 — Links (10)
Estado: feito
Log:
- 2026-10-24 — 10 links lidos (Codrops respondeu 403 ao WebFetch e foi lido no navegador; Godly redireciona para
  recent.design). Acrescentados a `04_recursos/links/inspiracao-visual.md` e conferidos.

### T3 — Sites (20) e capturas
Estado: feito (sem passe interativo a 375 px)
Log:
- 2026-10-24 — 20 sites com `detectar-pilha.js` no navegador embutido a 1440 px. Aesop e SSENSE: desafio da Cloudflare
  (não contornado); Vogue: recusado pelo navegador embutido. Entraram Osklen e It's Nice That.
- 2026-10-24 — Capturas headless (Chrome) de 13 sites; 7 bloqueados (HTTP/2 recusado ou 403: Gucci, Prada, LV, Chanel,
  Balenciaga, Aesop, COS). 26 PNGs copiados para o Drive pelo G: e links obtidos por `search_files`.

### T4 — Apps (20)
Estado: feito
Log:
- 2026-10-24 — Fichas da Google Play coletadas **na VM do Colab** (`google-play-scraper` 1.2.7, pt-BR/BR). Achado: a busca
  devolve cópias para Dribbble, Procreate, Vogue Runway e Unsplash (sem app oficial no Android ou no Brasil).

### T5 — Escrever o doc 29
Estado: feito
Log:
- 2026-10-24 — Doc escrito com §3.1 "pilha detectada → onde aprender" (19 linhas) e ligado à malha `03_conhecimento/design/` (doc 34).

## Uploads no Drive (`capturas/`, pasta `1IRifEgvY5mk6G0C7G0icibzk2pLi17iG`)
26 arquivos `r07-<site>-<desktop|375>-2026-10-24.png` (A24, Acne Studios, Farm Rio, Hermès, Louvre, MASP, The Met,
MoMA, Pentagram, Rijksmuseum, Serpentine, Tate, Vogue). Links no doc 29 §5 e no inventário do `DRIVE.md`.

## Sessões

### 2026-10-24 — orquestrador
- Feito: T1–T5.
- Não feito: passe interativo a 375 px (motivo acima).
- Bloqueios: antirrobô em 3 sites (registrado, não contornado).
- Teste rodado: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir` (0 pendências); `conferir-links.mjs` nos links novos.
- Próximo ato: retroaplicar `detectar-pilha.js` aos 40 sites das rodadas 5 e 6 (proposta ao humano).
