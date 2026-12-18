# Memórias de aplicação — como este conhecimento já foi usado em projetos reais

> Destilado em 2026-10-29 (Claude Code, frente Distilla) dos 76 registros que o Cobaia (`grok-bot-1`) juntou na coleção
> `memorias-distilla` do painel (chaves `sintetica-site:*` e `k2con-parceiros:*`), mais os MDs de execução da K2CON e o
> histórico do site da Sintetica. Os projetos aparecem como **estudo de caso**; as regras valem para qualquer projeto.
> Fonte completa (MD por MD, com o texto inteiro): `consultar_colecao` em `memorias-distilla`.

## 1. O padrão que funcionou: rodadas curtas, de novo e de novo
| Projeto | Rodadas | Tempo | O que cada rodada fez |
|---|---|---|---|
| Portal de Parceiros K2CON (23–24/10/2026) | design system → polimento → UX 1 → UX 2 → redesenho "Cume" → UX 3 → rodada 4 → UX 4 (desempenho) → lote 2 | ~6 h no dia 23, +2 h no dia 24 | uma lente por rodada: tokens e componentes; hierarquia de ações e formulários; jornada e celular por tarefa; conceito visual; validação sem JS e movimento; escrita; desempenho e acessibilidade; aprendizados novos |
| Site da Sintetica v2 (25/10/2026) | redesign completo → reels e conversas reais → convites e WhatsApp → rodada 2 do Antigravity → benchmarking | ~70 min | cada rodada um commit publicado; a última comparou com sites de referência (prova social, LCP, contraste, peso de fonte) |

**Regras tiradas daí:**
1. **Uma lente por rodada** (é o polimento 5x do `DISTILLA.md` §4). Rodada sem foco vira retoque sem fim.
2. **Rodada termina publicada e conferida**: commit, deploy, captura em 375 e em desktop. A próxima parte do que está no ar.
3. **Em algum momento, um salto de conceito.** Na K2CON, o polimento convergia para "conversão de um artefato mal feito"
   até o Gabriel pedir: "se desprenda do estilo inicial, tome liberdade criativa". O redesenho "Cume" saiu do conceito do
   brandbook (o K2: chegar ao topo exige um bom guia) e foi o maior salto de qualidade. **Regra:** na rodada de
   componentes e peças (3), perguntar se a tela precisa de um conceito novo a partir da marca, não só de ajuste.
4. **A marca nos grafismos, não só na cor**: símbolo sangrando no canto da faixa de abertura, contorno do símbolo como
   grafismo da barra lateral, sobretítulo em caixa alta espaçada como no brandbook.

## 2. Como cada rodada foi feita (o que repetir)
1. **Auditoria por script** antes de opinar: `auditoria-botoes-campos.py`, `auditoria-tabelas-largas.py`,
   `estrutura-paginas.mjs` (forma sem `method`, `main`/`h1`, nome acessível repetido, texto direcional).
2. **Arquivo de melhorias "feito × backlog"**: cada item com a origem (guia ou doc desta pasta), e o backlog com
   **motivo** e **quem** (API, negócio, teste com pessoas). Nada fica sem dono.
3. **Aplicar só o que se sustenta**; o resto vai para o backlog com motivo.
4. **QA fixo**: capturas de todas as telas tocadas em desktop e 375 px (`capturas.mjs`), axe WCAG 2.2 AA com **0
   violações**, e2e verde, typecheck, lint e build no fim (não a cada arquivo).
5. **MD de execução e guia de merge** atualizados; higiene da worktree no fim.

## 3. Lições medidas (valem como checklist)
- **Infra antes de código:** a função da Vercel rodava nos EUA (`x-vercel-id: gru1::iad1`) com API e banco em São Paulo.
  Conferir a região antes de otimizar qualquer tela.
- **Medir o depois:** a primeira otimização de bundle **piorou** (154 → 164 KB). Só depois de olhar o manifesto de
  referências de cliente chegou a 134 KB (−13%).
- **Componente de marcação sem `"use client"`**; ícone estático sem biblioteca de cliente (o `Icon` do lucide 1.x hidrata).
- **Buscas de Server Component em paralelo** (`Promise.all`), série só quando decide redirect.
- **Barra lateral só a partir de `lg`**: em 768 px ela roubava metade da tela.
- **Nome acessível único por destino** ("Confirmar: fechar o pedido 123"), o que o axe não pega.
- **Contraste do foco** também conta: foco × fundo deu 2,91:1; resolvido com halo de 2 px na cor do fundo.
- **Site:** hero presente na primeira pintura; seções abaixo da dobra com `content-visibility`; vídeo de fundo só depois
  do `load` e nunca em conexão lenta; fonte mono só com os pesos usados; zoom liberado; sem preloader fixo; reveal com
  failsafe (o conteúdo aparece mesmo se o JS falhar).
- **Exemplos reais vendem mais que ilustração**: telas reais recriadas dos sistemas, conversas reais, reels com vídeo no
  clique, com dado pessoal borrado.

## 4. O que deu errado (não repetir)
- **Trabalho perdido na limpeza:** o polimento feito depois de um merge ficou só na pasta e foi apagado com a worktree.
  Commit antes de qualquer limpeza.
- **Commit "de SEO" mudou texto e estilo** e o Gabriel reverteu (site, 22/10). Rodada de um assunto não mexe em outro.
- **Limite de 4,5 MB da Vercel** recusa upload grande antes de chegar à API: subir direto para o armazenamento com URL
  assinada.
- **Dado pessoal na URL** de redirecionamento de erro: corrigido; nunca pôr dado de pessoa em query string.
- **Peças geradas sem registro:** nem a K2CON nem o site guardaram os prompts dos geradores. No painel isso mudou: todo
  prompt vai literal no descritor `assets-src/<frente>/<peca>.json`.

## 5. O que cada projeto deixou de pronto para reaproveitar
| Peça | Onde | Serve para |
|---|---|---|
| Brief de design a partir do brandbook | `04_recursos/toolkits/direcao-de-design/brief-de-design.md` (modelo) e o brief da K2CON | começar qualquer projeto com princípios ordenados |
| Skill de design system do projeto + skill `revisao-de-design` | `.claude/skills/` do projeto | o Antigravity e o Claude Code revisarem com o mesmo critério |
| Catraca de mensagens na CI (palavras proibidas na copy) | K2CON `scripts/qa/catraca-mensagens` | copy sem "inválido/ilegal" |
| Troca de página com `@view-transition` (150 ms, só com movimento permitido) | K2CON `tema.css` | transição barata e acessível |
| Fluxo GPT → Grok → Antigravity com scripts | painel: `docs/integracoes/pecas-visuais.md`, `scripts/pecas/` | peças de alto nível com loop e alfa de verdade |
| Ícone de cartão com alfa real (`<picture>` 1x/2x WebP + PNG) | painel: `apps/painel/components/pwa/PwaDoPainel.tsx`, `pwa.module.css` (`.iconeAndroid`), `public/painel/app/icone-android-{128,256}.{webp,png}` | trocar o quadrado preto (`background: #000; box-shadow`) por `background: transparent; filter: drop-shadow(...)` quando a peça tem silhueta própria com canal alfa |
| Módulos orbitais L2 no lugar de ícones Lucide em disco (`PecaNoSvg` + `PECA_DA_PARTE`) | painel: `features/clientes/comercial/CartaComercial.tsx`, `scripts/pecas/partes_comercial.py` (memória `2026-10-31--antigravity--cgv-pecas-partes.md`) | substituir `<circle>` + ícone vetorial por peça WebP RGBA em 512/1024 px dentro do `<svg>`, mantendo estado (`viva`, `feita`, `alerta`, `espera`) via `drop-shadow` e anel pulsante sem halo branco |
| Gerador SDF + optical sizing para ícones de desktop (`.ico` 16–256 px e PNG RGBA) | `apps/desktop/scripts/gerar-icones.mjs`, `apps/desktop/tests/icones.test.js` (memória `2026-10-31--antigravity--win-icone-alta.md`) | ícones vetoriais da marca em vidro escuro e filete com leitura nítida em 16 px na bandeja (alinhamento à grade de pixels em 16×16 e 24×24 e supersampling pré-multiplicado sem franja escura no alfa) |
| Ícones-ilustração 512 px RGBA com vidro fumê e halo neon (`IconeDaAcao`, `IconeDaFaixaDoRadar`) | painel: `apps/painel/features/clientes/pecas/Icones.tsx`, `public/clientes/acoes/*.webp`, `assets-src/clientes/acoes-vega-e-radar.json` (memória `2026-10-31--antigravity--clientes-acoes-arte.md`) | substituir ícones genéricos de ações de IA e faixas de alerta por peças geométrico-vítreas na paleta de `packages/ui`, separando interior vítreo (`#111114`, `alpha=235`) do halo neon desmultiplicado |
| Membros de equipe espacial no L3 (`edwin` e `astronauta` em `PecaNoSvg`) | painel: `apps/painel/features/clientes/comercial/CartaComercial.tsx`, `public/painel/comercial/{edwin,astronauta}.webp`, `assets-src/comercial/{edwin,astronauta}.json` (memória `2026-10-31--antigravity--cgv-pecas-equipe.md`) | substituir avatares em disco com iniciais e SVGs manuais por peças 512 px RGBA no catálogo (`PECAS`), mantendo indicadores vivos em SVG (`ondas`, `envio`, `feixe`) e foco de teclado no anel de toque |
| Remodelagem inteira pela frota da VPS (orquestrador + briefs + bancada antes × depois + registro de reversão) | `04_recursos/toolkits/remodelagem-pela-vps/` (memória `docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md`; primeiro uso: Admin da IOCUS, 50 rotas, 0 função perdida) | remodelar o visual de qualquer app web grande em ~2 h sem compilar no PC e com prova de função |
| Funcionalidade criativa nova pelo mesmo orquestrador (Motor + Dados + Ateliê → Tela), aprovado pelo Gabriel: "esse reuso do orquestrador é bem o tipo de coisa que quero" | `04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/` (primeiro uso: Planta dos salões de Salões e Mesas do Admin IOCUS, 31/10) | visualização ou módulo novo grande sobre um produto já remodelado, com regras lidas do backend e insumos reais do dono |

## 6. Tempo de referência (para planejar)
- Rodada de polimento com uma lente: **30 a 60 min** (K2CON), **10 a 25 min** num site já no ar.
- Design system a partir do brandbook aplicado em todas as telas: ~1 h.
- Peça do GPT em resolução cheia: 1 a 3 min por chat (vários em paralelo); loop do Grok: 1 a 2 min por aba.
- Remodelagem de um Admin inteiro (50 rotas) pela frota da VPS: ~2 h (base 25 min, telas em paralelo ~50 min, integração ~45 min).

### 7.x A obra de front-end aparece na galáxia do painel (31/10; memória `2026-10-31--claude-code--gvi-agentes-visiveis.md`)
- Commit de chat do Claude Code que mexe em tela (tsx, jsx, css, svg, imagem) numa seção de front-end vira passagem da **Distilla** na seção (`scripts/galaxia/rastros_das_secoes.py`); a nave age enquanto o chat commita (20 min) e depois fica o rastro com as telas tocadas (rota pelo caminho do arquivo).
- Para a tela contar bem: commits pequenos com assunto que diga a tela (`fix(admin/crm): ...`), branch por frente, e telas nas pastas do roteador (`app/.../page.tsx`).
