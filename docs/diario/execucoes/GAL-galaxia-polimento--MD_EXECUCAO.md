# GAL — polimento máximo da galáxia (página inicial `/`)

Branch: `claude/galaxia-polimento-9049e4` (worktree `galaxia-polimento-9049e4`). Pedido do Gabriel (30/10/2026, noite): "esse nível de zoom e qualidade que tá fazendo [no mapa do Spider], manda outro chat fazer para as constelações da página inicial também, por favor, polimentos máximos!". Modelo: `apps/painel/features/spider/mapa/`.

## O que ele quer (palavras dele sobre o mapa; vale igual aqui)
Tamanho legível, nada ilegível; mais níveis de zoom e mapa mais extenso; **nada de quadrado preto** ao redor de arte; **mais espaço entre os núcleos**; fundo com upscaling e, se possível, em vetor; **todos os botões retráteis** (estado lembrado); textos mais estilizados; conexão com as outras telas (link "Ver no mapa do Spider" em cada inspetor); peças novas de arte geradas nos Workers do navegador (2048 px, upscaling no Gemini Pro; originais fora do Git); polimento máximo.

## Decisões técnicas (e por quê)
| Tema | Decisão |
|---|---|
| Canvas ou SVG | A galáxia continua em **SVG**: os loops de vídeo com alfa (foreignObject), as órbitas em CSS, as naves, o rádio por `data-corpo` e a acessibilidade (cada corpo é um botão) dependem dele. O ganho do canvas do Spider (zoom e nitidez) vem de outro jeito: câmera em ref com transformação direta no `<g>` a cada quadro (sem renderizar a árvore), texto de tamanho fixo por variável CSS e céu em canvas vetorial. |
| Câmera | Reaproveita `features/spider/mapa/camera.ts` (zoom sob o ponteiro, arrastar, enquadrar, voo suave `aproximar`). Zoom **relativo ao quadro que mostra tudo**: 0,5x a 24x (antes 0,6x a 6x). Roda com `exp(-deltaY)`, pinça por ponteiros, setas, `+ − 0`, `F` tela cheia. Quadro inicial = `caixaDoSistema(s)` (todos os corpos + órbitas + nomes), deixando livre a coluna dos controles em tela larga. |
| Espaço | `ESPACO` em `galaxia.ts` (paisagem 1,4; retrato 1,3) estica os anéis e os cantos da sede e dos especialistas; ângulos, ordem e `porque` ficam (POSICOES.md atualizado). |
| Texto | Classe `.rotuloTela` + componente `Rotulo`: `font-size`, contorno, espaçamento e distância do corpo em **pixels de tela** × `--inv` (1 / px por unidade), posto no `<svg>` a cada quadro. Fonte de exibição, caixa alta com espaçamento, contorno escuro. Detalhe por zoom (`data-nivel` longe/medio/perto): longe só planetas, diretores, sol e sede; meia distância as estações; de perto todos os agentes. |
| Céu | `ceu.ts` (gerador determinístico, sem `Math.random`) + `CeuVetorial.tsx` (canvas): 4 camadas com paralaxe, estrelas de raio fixo em px, nebulosas com gradiente, filamentos em Bézier, estrelas grandes com raios de luz; o mesmo conteúdo vira SVG pelo botão "Céu em SVG". Substitui as 3 imagens emendadas (`CeuDaGalaxia.tsx` removido) e a imagem de fundo do card. |
| Controles | `HudDaGalaxia.tsx`: `GrupoRetratil` (recolhe, `aria-expanded`, estado em `localStorage` com try/catch; no celular, sem estado lembrado, abre recolhido), busca (`busca-galaxia.ts`), minimapa, camadas ligáveis (órbitas, rotas e naves, linhas de comando, fios do Spider, nomes, céu; lembradas). Tela cheia pela API do navegador, com a janela inteira como reserva (celular). |
| Link para o Spider | `Ver no mapa do Spider` → `/spider?foco=<slug>` no cartão do agente (agora o cartão espera 260 ms e aceita o mouse, para dar tempo de chegar ao link) e no painel do projeto/sede/especialista. A rota de volta é do chat do Spider. |
| Quadrado preto | Todas as peças do catálogo da galáxia foram medidas: as 32 imagens e as minis têm alfa de verdade (canto com alfa 0) e os 24 loops WebM saem com `alpha_mode=1`. |

## Tópicos
- [x] 1. Ler MDs, modelo do Spider e a galáxia atual.
- [x] 2. `galaxia.ts`: `ESPACO`, anéis e cantos esticados, `caixaDoSistema`.
- [x] 3. Câmera (ref, voo, zoom, pinça, teclado) e texto de tamanho fixo.
- [x] 4. Céu vetorial, busca, minimapa, camadas, tela cheia, grupos retráteis.
- [x] 5. Links "Ver no mapa do Spider".
- [x] 6. Testes: `galaxia-polimento.test.ts`, `galaxia-controles.test.tsx`; `frota.test.tsx` ajustado (o mundo passa do quadro de 720×1000 de propósito).
- [x] 7. Peças novas de arte: folha de asteroides do Gemini Pro (2048 px) no método Prompt-Lens (3 rodadas; `assets-src/galaxia/asteroides.json`), recorte por silhueta (`scripts/pecas/asteroides.py`), `CinturaoDeAsteroides.tsx`.
- [x] 8. Publicado na main e conferido no ar em 1440 e 375 (a Vercel ficou presa por `loading`/`decoding` em `<image>`: retirado pelo chat do Spider).
- [x] 9. Memória em `docs/memorias/2026-10-31--claude-code--galaxia-polimento.md`.
- [x] 10. Pedidos dos chats irmãos (31/10): `/?foco=<slug>` foca o corpo ao abrir (link de volta do mapa do Spider); **nomes desligados por padrão** (nome só com o mouse, o foco, o projeto focado ou o corpo mais perto do centro com zoom de 5x em diante, que também abre o painel e fala no rádio); espaço do mundo 1,6 (retrato 1,45); leque dos especialistas aberto; no celular as cabeças dos grupos ficam numa linha só.

## Para quem continuar
- Teste local sem login: API falsa (dados de exemplo) + `next dev` com `PAINEL_API_URL` apontando para ela e cookie `sintetica_session` (base64url de `{userId,email,role,createdAt,expiresAt}`), porque a sessão real vem da API. O `@painel/ui` do `next dev` num worktree resolve pelo `node_modules` do checkout principal (tokens do Spider podem faltar localmente; na Vercel vêm do código publicado).
- Para ajustar o espaço entre os corpos: `ESPACO` em `galaxia.ts`. Para o tamanho dos nomes: `--fs` de cada classe em `galaxia.module.css` (px de tela).

## Rodada 2 (31/10, depois do polimento) — divisão com o chat de posições e superfície do planeta
- **Divisão com `galaxia-posicoes`** (mensagem enviada; ele mantém docas, estações de serviço da sede, naves e workers entrando, contrato `niveis-de-detalhe.md`, `SedeDaSintetica`/`Orbitas`/rotas; eu fico com a "superfície do planeta", câmera, céu, HUD, nomes, e o documento de métodos). Arquivo comum: `GalaxiaDaFrota.tsx`; combinado `git merge origin/main` antes de cada push.
- **Superfície do planeta** (Gabriel: "planetas com partes internas, continentes... vai só aumentando o nível de detalhes"): `SuperficieDoPlaneta.tsx`. Quando o planeta passa de 380 px na tela a imagem dele se dissolve (até 640 px) numa visão orbital plana recortada no círculo, com luz de uma estrela e ar na borda; gira devagar. Duas texturas do Gemini Pro (2048 px, PromptLens): continentes com cidades e arquipélago industrial; estável pelo projeto. A textura só é pedida quando aparece. Descritor com as rodadas: `assets-src/galaxia/superficies.json`; script `scripts/pecas/superficies.py --previa`.
- **Lição de prompt**: para textura que vai numa máscara circular, "planet limb" no AVOID não basta (saiu globo, com a Ásia reconhecível); funcionou pedir "flat top-down terrain map texture, NOT a globe, camera straight down, orthographic" e proibir "globe, sphere, space".
- **Métodos replicáveis para o Spider**: `docs/integracoes/metodos-pecas-e-visualizacoes.md` (prompt PromptLens, geradores e armadilhas do navegador, alfa por silhueta, câmera em ref e texto fixo, céu vetorial, HUD retrátil, teste sem login, checklist de peça).
- Próximo (não feito): superfícies específicas por projeto (K2CON com o sistema de parcerias como continentes), workers e gerentes sobre a superfície (depende do contrato de níveis do outro chat), loops do Grok Imagine sobre a superfície.

## Rodada 3 (31/10, retomada na conta nova)
- Conferido pelo Git: itens 7 a 9 e a superfície do planeta (`0fe209c`, `bed425b`) já estão na `origin/main`; o deploy de produção da Vercel está `READY` em `dd47e63`, que contém os dois. A linha "faltam itens 7 a 9" do `CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md` estava desatualizada.
- A conferência visual no ar desta rodada parou na tela de login (o navegador da sessão nova não tem a sessão do painel); quem tiver a sessão aberta confere `/?v=N` em 1440 e 375.
- Próximo de verdade continua o da rodada 2: superfícies por projeto, workers e gerentes sobre a superfície, loops do Grok Imagine sobre a superfície.
- **Superfícies por projeto (em andamento):** cinco prompts PromptLens com o porquê de cada projeto em `assets-src/galaxia/superficies.json` (`projetos`): K2CON (núcleo e quatro tipos de parceiro), IOCUS (domos e circuito), Áurea (cofres e moedas), FENSOR (torres e rios de tráfego), Via Permuta (malha de ilhas). O código usa `superficie-<chave>.webp` quando existir e cai nas genéricas para os outros. Geração parou: o navegador do app não está logado no Gemini nesta conta nova.

## Para a VPS (31/10, 1h50; o controle enfileira daqui)
Cada item numa branch própria cortada de `origin/main` (`vps/gal-<item>`), publicada por push na main depois de conferida em 1440 e 375. Contexto: este MD, `docs/integracoes/metodos-pecas-e-visualizacoes.md`, `apps/painel/features/agentes/frota/SuperficieDoPlaneta.tsx`.
1. **Peças perfeccionistas: superfícies por projeto** (Claude da VPS, se tiver Gemini logado; senão este chat faz). Brief: gere as 5 texturas de `assets-src/galaxia/superficies.json` → `projetos.variantes`, uma por conversa, 2048 px; descarte se sair globo, curvatura ou texto; originais em `C:/dev/_painel_assets_originais/galaxia/superficies/superficie-<chave>.jpg` (na VPS, `~/pecas/galaxia/superficies/`); trate com `scripts/pecas/superficies.py --previa` e confira a prévia no círculo. Evitar: Terra reconhecível, letreiros, cores fora da paleta.
2. **Elemento para o Antigravity: nuvens sobre a superfície.** Brief PromptLens: camada de nuvens finas em loop (6 s, vista de cima, alfa, paleta lavanda #c084fc a 20%), a ser posta sobre a superfície com deriva lenta (paralaxe 0,6 da textura); entregar WebM com alfa por `alfa.sh` + mini; arquivo `public/painel/galaxia/nuvens-superficie-loop.webm`. Evitar: borda visível do loop, nuvem opaca que esconda a cidade.
3. **Transformação de código: workers e gerentes sobre a superfície.** Quando a superfície estiver inteira (`opacidadeDaSuperficie = 1`), os agentes do projeto aparecem como naves pequenas pousadas nas plataformas da textura (posições fixas por `hash` da chave, sem sorteio), com nome só no foco. Depende do contrato de níveis de detalhe do chat Galáxia no celular (`features/agentes/frota/`): ler antes e não reescrever posições/conexões dele.
4. **Polimento: luz da superfície pela estrela real.** Hoje o gradiente de luz é fixo (36%, 34%); calcular a direção pelo ângulo entre o planeta e o sol no mundo e girar o `radialGradient`. Arquivo: `SuperficieDoPlaneta.tsx`; teste em `tests/unit/galaxia-polimento.test.ts`.
