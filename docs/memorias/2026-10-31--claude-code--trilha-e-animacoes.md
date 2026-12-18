# Trilha por área, vozes de bordo e animações em tudo — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code (conta anterior + retomada "trilha-animacoes" na conta nova) · **Projeto/branch:** painel / claude/trilha-animacoes-0c3ba8, publicada na main em d16fe9c

## 1. Estado em uma tela
- **Música por área:** `apps/painel/lib/trilha-areas.ts` liga rota → área → famílias de estilo (tabela em `components/sons/README.md`). O tocador (`lib/trilha.ts`) troca com transição de 3,5 s quando a faixa tocando não é de uma família da área nova, pesa a família própria e nunca repete em menos de 4 h (o Gabriel pediu 2 h). A galáxia também troca de faixa: o tema dela virou uma das faixas da família `galaxia`, sem loop.
- **Leva nova:** 12 famílias por área (`AREAS` em `scripts/pecas/musica_em_lote.py`, 4 variações excêntricas cada, 5 min) geradas no Lyria e publicadas no bucket `trilhas`; lista em `lib/trilhas-geradas.json`.
- **Animações:** bloco "ANIMAÇÕES EM TUDO" no fim de `packages/ui/src/styles/globals.css` e a pílula da trilha tingida pela área (`data-area`), com o nome acendendo a cada faixa.
- **Vozes de bordo:** `scripts/pecas/vozes_de_bordo.py` (Gemini TTS `gemini-3.8-flash-tts` → AAC → bucket público `vozes`), `lib/vozes-geradas.json`, `lib/voz-gravada.ts`. Ao chegar numa área: som de chegada + voz do comandante; a música abaixa enquanto fala. Anúncios de fliperama na esteira (caem na voz do navegador se faltar a gravação).
- **Universo:** dentro de `/universo`, `TrilhaDaPlataforma` escuta `universo:viajar`; no início da travessia, voz "Atravessando o portal" / "De volta à galáxia"; no fim, a música passa para a área do ambiente de destino. Conferido no dev local: a pílula vai universo → spider → galaxia.

## 2. Decisões e o porquê
- Janela mantida em 4 h (mais que as 2 h pedidas; nunca baixar do que o Gabriel pediu).
- Melhor sem voz do que com a errada: o script tira do manifesto toda voz mais longa que `1,5 + 0,12 × letras` s e refaz.
- Typecheck e teste rodaram na VPS (worktree `~/build/tra-check`), não no PC (ordem do Gabriel de 31/10).

## 3. O que aprendi
- **Gemini TTS lia a instrução de estilo** no formato "estilo: texto" (≈10 s para "Frota."). Roteiro com `### DIRECTOR'S NOTES` e `### TRANSCRIPT` resolve na maioria; da 3ª tentativa em diante o script manda só a frase. Conferir sem ouvir: `ffmpeg -af silencedetect` (várias falas = leu demais).
- **Cota gratuita do TTS é o gargalo:** 429 em sequência; ~1 voz a cada vários minutos. O script espera 65 s em cada 429.
- `gemini-2.5-flash` não aceita conta nova; usar `gemini-3.8-flash`.
- O preview do app lê o `.claude/launch.json` da pasta principal (`C:\dev\Sintetica`), não o do worktree: acrescentar a entrada lá (`painel-trilha`, porta 3151) sem mexer nas dos outros.
- Worktree sem `node_modules`: junctions para o da main, **exceto `@painel`**, que aponta para `packages/` do próprio worktree.

## 4. Como continuar
1. Vozes que faltam: `python -I -u scripts/pecas/vozes_de_bordo.py` (pula as boas, refaz as longas e as que faltam); depois commit de `lib/vozes-geradas.json` e push na main. Completo em 02/11 (78279364): 23 vozes (12 áreas, 2 portais, eventos da VPS, 5 anúncios); 10 vieram do executor da VPS (pedido 3cabf78a). A cota gratuita do TTS zera por dia: o que bater 429 fica para o dia seguinte.
2. Mais faixas: variações em `AREAS` e `python -I scripts/pecas/musica_em_lote.py --juntas 6`.
3. Pedidos para a VPS (vozes de eventos, filtro que segue a aproximação do portal, pílula do Antigravity, `--batida`): seção "Para a VPS" do MD de execução.

## 5. Pendências e riscos
- Faixa pulada em poucos segundos já conta na janela de 4 h.
- Sem a voz gravada de uma área, a chegada fica só com o som (sem voz do navegador).

## 6. Ligações
`docs/diario/execucoes/TRI-trilha-animacoes--MD_EXECUCAO.md`, `components/sons/README.md`, `agentes/spider/TREINAMENTO.md` (7.x Vozes), `TRN-transicoes-jogo--MD_EXECUCAO.md`, `docs/integracoes/universo.md`.
