# CGV — Carta comercial como galáxia viva (zoom em níveis, constelações, processos, Universo)

Branch `claude/comercial-galaxia-viva-d4d8c6` (worktree `comercial-galaxia-viva-d4d8c6`). Chat: **comercial-galaxia-viva** (criado pelo chat galaxia-posicoes). Pedido do Gabriel (31/10/2026, palavras dele): "pensa também um chat para fazer esse nível de qualidade para a visualização do sistema de galáxia do Comercial... para aos poucos as constelações se formarem, processos comerciais e negociações acontecerem, etc... narrativas cada vez melhores, tudo com upscalling, zoom, etc". E, no meio do trabalho: **"inclui tudo depois na visão de universo completo"** (a carta entra como ambiente do `/universo`) e **"não deixa de ir fazendo os MDs de continuidade, de como tá fazendo"** (este MD é atualizado a cada tópico).

## RETOMADA (leia isto primeiro se o chat caiu)
- Estado: ver "Tópicos" e "Estado" abaixo (atualizados a cada passo).
- Onde está o código: `apps/painel/features/clientes/comercial/` (README lá), motor em `apps/painel/lib/universo/`, contrato do Universo em `docs/integracoes/universo.md` (§8 = ambiente novo), contrato de níveis da galáxia (outro chat) em `docs/integracoes/niveis-de-detalhe.md` quando existir.
- Como continuar: abrir este MD, pegar o primeiro tópico sem `[x]`, rodar `npm run test -w @sintetica/painel -- comercial` (testes puros) e `next build` antes de qualquer push.
- Avisar ao fim o chat `galaxia-posicoes` (`local_0ce32320-1de8-43f5-9eed-4aae78ebba0b`) em uma linha.

## Decisões (e por quê)
| Tema | Decisão |
|---|---|
| Câmera | A carta passa a usar a câmera compartilhada (`lib/universo/camera.ts`) em `ref`, aplicada direto no `<g>` do SVG (sem re-render por quadro); o nível de detalhe é um estado que só muda ao cruzar um limiar de zoom. Mundo = unidades da carta (1 unidade = 1 px no zoom 1) |
| Níveis | L0 carta inteira · L1 portal/etapa como estação com doca · L2 interior do negócio (empresa como planeta/estação, com proposta, contrato, contatos e atividades como partes) · L3 gente e agentes (Vega, Edwin, workers, comercial humano). Cada um só aparece ao aproximar; nome, painel e rádio só no foco; chave "Nomes" desligada por padrão |
| Dado | Toda posição tem `porque` em dado real (campo no cartão), padrão de `features/agentes/frota/POSICOES.md`. Constelação só com relação real (mesmo segmento, mesma origem/indicação, projeto em comum, contatos em comum); sem dado, não se desenha |
| Universo | A carta é o terceiro ambiente (`comercial`); portal `empresa:<slug>`: negócio ganho (cliente ativo) = planeta do cliente na galáxia, mesmo slug. Só onde existe nos dois lados |
| Arte | Peças novas pelo ChatGPT Imagem no navegador + upscaling no Gemini Pro, loops no Grok Imagine; descritor em `assets-src/comercial/<peca>.json`, prompt PromptLens em linha única |
| Terceirização | O que é arte vai para os geradores; nada pelo Vega nem pela API do Claude |

## Tópicos
- [x] 1. Ler MDs, README, código do comercial, Universo e Spider (o contrato `niveis-de-detalhe.md` do chat galaxia-posicoes ainda não existia em 31/10; a carta segue o padrão do mapa do Spider: níveis por zoom, `porque`, foco sem texto fixo)
- [x] 2. Puros: `mundo.ts` (níveis, docas, partes, equipe, fluxos, constelações, foco, portais) + `porque` em `carta.ts`; 19 testes em `tests/unit/comercial-mundo.test.ts` passando
- [x] 3. `CartaComercial.tsx` reescrita (câmera em ref, L0–L3, Nomes, constelações ligáveis, pinça, handle do Universo); conferida na tela em 31/10 (página demo com dado de exemplo, servida pela VPS por túnel SSH)
- [x] 4. Constelações, propostas, reuniões, follow-ups, WhatsApp, naves e docas, Edwin/Vega/workers (conferido na demo; correções da conferência abaixo)
- [ ] 5. Ambiente `comercial` no Universo (handle, portais `empresa:`), contrato e testes. O handle já existe na carta (`aoViajarPara`, `empresasComPortal`); falta registrar o ambiente em `lib/universo` e no contrato
- [ ] 6. Peças: descritores PromptLens, geração (GPT → Gemini → Grok), catálogo. As partes do interior (L2) ainda são ícones em disco; viram peças com alfa nesta etapa
- [~] 7. Memória (R11) e push na main feitos (`6932339`, Vercel READY); falta conferir no ar logado em 1440/375 e avisar o galaxia-posicoes

## Conferência na tela (31/10, rodada 2, conta nova)
- Sem compilar no computador do Gabriel: clone de trabalho na VPS (`~/build/cgv`, `git worktree` do `~/build/sintetica`), `npm ci`, `tsc --noEmit` e `vitest` lá; `next dev` na VPS com túnel `ssh -L 3157:127.0.0.1:3157`. Para ver a demo sem login, só no clone da VPS (nunca no Git), `/comercial-demo` entrou na exceção de desenvolvimento do `middleware.ts`.
- Corrigido: (a) as portas das docas eram retângulos cinza opacos e grandes no L1/L2 → translúcidas, borda de luz, menores; (b) o casco da nave ficava a 15% no L2 → some de vez; (c) a carta rolava por dentro ao focar uma nave grande → `overflow: clip`; (d) no L3 a equipe ficava fora do quadro (anel 1,0 nave, zoom 9) → anel 0,42 nave entre o planeta e as partes, limiar L3 6,2, zoom máximo 12, membros menores; (e) a dica de uso era texto fixo → some sozinha em 7 s.
- Tipos: único erro do `tsc` é de outro chat (`tests/unit/spider-mapa.test.ts:297`), não desta branch.
- A página demo saiu da branch antes do merge (não é a tela final) e o `.claude/launch.json` voltou ao da main.

## Estado
Código conferido na demo; publicação na main em seguida. Falta: Universo (tópico 5) e peças de arte das partes (tópico 6).
- Dado da carta: `useComercial` agora traz também as versões de proposta (só negócios em follow-up, em proposta ou ganhos) e os pedidos do Edwin; `useCartaComercial` monta tudo (a página e o Universo usam o mesmo gancho).
- Sem `node_modules` no worktree: junction `apps/painel/node_modules` apontando para o `node_modules` do app no checkout principal (como nos outros worktrees; fora do Git).

## Para quem continuar
(a preencher)

## Para a VPS (pedidos que o controle enfileira; cada um numa branch própria a partir da main)
Briefs no método PromptLens (do geral ao particular, fecha com o que evitar). Código em `apps/painel/features/clientes/comercial/`; contrato de níveis e geometria no topo de `mundo.ts`.

1. **Claude da VPS: ambiente `comercial` no Universo** (branch `claude/cgv-universo-comercial`). Contexto: a carta comercial já expõe `aoViajarPara` e `empresasComPortal`, e `useCartaComercial` monta os dados. Objetivo: registrar a carta como terceiro ambiente em `apps/painel/lib/universo/` e no `/universo`, com portais `empresa:<slug>` só onde o slug existe na galáxia e na carta (negócio ganho = planeta do cliente). Arquivos: `lib/universo/*`, `docs/integracoes/universo.md` §8, testes em `tests/unit/`. Pronto: afastar da carta volta ao Universo e aproximar do planeta de um cliente ganho entra na carta naquela empresa. Evitar: dado de exemplo, portal sem par real, texto fixo.
2. **Antigravity da VPS: peças das partes do interior (L2)**. Contexto: proposta, contrato, contatos, reuniões, atividades e próximo passo hoje são ícones em disco. Objetivo: seis peças com alfa, no estilo das estações do porto (metal escuro, luz violeta e verde-água), descritor em `assets-src/comercial/<peca>.json` com prompt PromptLens em linha única, saída `public/painel/comercial/parte-<tipo>.webp` (512 e 1024), depois upscaling no Gemini. Trocar `ICONE_DA_PARTE` por `PecaNoSvg`. Evitar: fundo, texto ou letra na peça, contorno branco.
3. **Antigravity da VPS: membros da equipe no L3**. Comercial humano hoje é um disco com iniciais; Edwin é SVG à mão. Objetivo: peça do humano (astronauta pequeno, sem rosto definido) e do Edwin no mesmo estilo, com alfa, registradas no catálogo de peças. Evitar: rosto realista, texto.
4. **Claude da VPS: zoom por pinça e roda conferido em toque real** (branch `claude/cgv-toque`). Conferir em 375 e 768 com emulação de toque que a pinça passa por L0→L3 sem saltar, que o cartão não cobre o corpo em foco no retrato (mover para baixo quando o corpo está no topo) e que os rótulos "04 Em proposta" e o nome da nave não se sobrepõem no L1. Evitar: mudar limiares sem refazer a conta de anéis (Distilla, receita 13).
5. **Claude da VPS: desempenho da carta** (branch `claude/cgv-desempenho`). Medir quadros por segundo com 40 naves no L0 e no L2; se cair abaixo de 50, desligar vídeos fora do foco e usar `content-visibility`/camadas. Evitar: re-render por quadro (a câmera fica em `ref`).

## Registro da VPS: item 1 (ambiente `comercial` no Universo), branch `vps/cgv-universo-comercial`
- Feito: `comercial` em `IdDoAmbiente`/`AMBIENTES`; `chaveDeEmpresa` e `montarPortaisDaCarta` (portais `empresa:<slug>`, só com planeta na galáxia e presença na carta); `Universo.tsx` hospeda a terceira camada (`AmbienteComercial`), filtra `empresasComPortal` pela carta e mapeia o id para o shell (`idNoShell`); `UniversoPagina` monta a carta com `useCartaComercial`; menu mostra o tipo do portal; docs `universo.md` §8.1.
- Testes: `vitest run tests/unit/universo.test.ts tests/unit/comercial-mundo.test.ts` → 36 passam (3 novos de portal de empresa). `tsc` sem erro nos arquivos tocados (restante só acusa `lucide-react` ausente do worktree, ambiente).
- Sem conferir: navegação real no navegador (aproximar o planeta e entrar na carta; afastar e voltar), `next build` e Playwright; HUD de ambientes mostra a carta como "Universo" (o shell não conhece `comercial`).

## Registro da VPS: item 5 (desempenho da carta), branch `vps/cgv-desempenho`
- Medição: `apps/painel/tests/e2e/medir-carta.mjs` (Playwright, `PAINEL_MOCK=1`, login do mock, `/api/crm` e `/api/clients` respondidos com 40 negócios; 1440x900, Chromium headless sem GPU, 5 s por nível, ~1013 nós SVG). Uso: `PAINEL_MOCK=1 npx next dev -p 3111` e `node tests/e2e/medir-carta.mjs`.
- Antes: L0 52,4 a 59,4 qps; **L2 30,9 qps** (5 vídeos montados, 1 tocando: portais e sede).
- Otimização única: portal de salto e sede ficam em imagem parada quando `nivel >= 2` (`CartaComercial.tsx`, duas linhas); só o cargueiro escolhido segue com vídeo.
- Depois: L0 55,3 qps; **L2 36,9 qps** (0 vídeos). Continua abaixo de 50 neste navegador sem GPU; ganho de ~6 qps, com variação de alguns qps entre rodadas. Sem GPU o custo parece vir do SVG (1013 nós, filtros), não dos vídeos; `content-visibility`/camadas não foram aplicados (fora do pedido). Conferir em navegador com GPU.
- `tsc --noEmit` em `apps/painel` passa; `git grep '^<<<<<<< '` vazio.
