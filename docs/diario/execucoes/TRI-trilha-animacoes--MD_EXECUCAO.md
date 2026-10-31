# TRI — Trilha, vozes de bordo e animações (MD de execução)

```
Chat:        Trilha e animações (filho do chat Universo, 31/10/2026); retomado na conta nova em 31/10 (sessão "trilha-animacoes")
Branch:      claude/trilha-animacoes-0c3ba8 (worktree .claude/worktrees/trilha-animacoes-0c3ba8)
Pedido:      Gabriel, 31/10/2026 — "mais músicas novas na plataforma inteira (vai usando o Gemini), mais no estilo excêntrico e
             conectado com cada página, sempre música nova rolando, nunca quero ouvir uma música repetida em menos de 2 horas,
             tudo na vibe de cada área, de cada página e de tudo que estamos criando. E mais animações legais em tudo."
             Depois: "vai gerando efeitos sonoros também e vozes".
```
(O chat que retomou pediu um MD `TRA-…`; este `TRI-…` já existia na branch e segue sendo o MD desta frente.)

## RETOMADA
- Estado: branch com 4 commits WIP da conta anterior + merge de origin/main (31/10). Nada publicado ainda.
- Próximo ato: ver a tabela abaixo.

## O que a branch tem (de `git log origin/main..HEAD` e do código)
- Música por área: `lib/trilha-areas.ts` (rota → área → famílias), `lib/trilha.ts` (troca com transição, janela de 4 h), `lib/trilhas-geradas.json` (12 famílias × 4, Lyria), `scripts/pecas/musica_em_lote.py`, teste `tests/unit/trilha.test.ts`.
- Pílula da trilha tingida pela área (`components/sons/Trilha.tsx`, `trilha.module.css`).
- Animações: bloco "ANIMAÇÕES EM TUDO" em `packages/ui/src/styles/globals.css`.
- Sons de chegada por área (`lib/sons.ts`: `chegadaComercial`… `chegadaArquivo`).
- Vozes de bordo (último WIP): `scripts/pecas/vozes_de_bordo.py` (Gemini TTS → AAC → bucket público `vozes`), `lib/vozes-geradas.json`, `lib/voz-gravada.ts`; voz da área ao chegar e anúncios do fliperama da esteira em `lib/sons.ts`.

## Ler / Touch / Do not touch
- Ler: `lib/trilha.ts`, `components/sons/*`, `scripts/pecas/*`, `TRN-transicoes-jogo--MD_EXECUCAO.md`, `docs/integracoes/universo.md`.
- Touch: `lib/trilha*.ts`, `lib/voz-gravada.ts`, `lib/vozes-geradas.json`, `components/sons/*`, `scripts/pecas/vozes_de_bordo.py`, `scripts/pecas/musica_em_lote.py`, CSS de animação.
- Do not touch: `lib/universo/`, `features/universo/`, `lib/viagem/` (só escutamos os eventos deles).

## Andamento
| Tópico | Estado |
|---|---|
| Merge de origin/main (conflito só no índice de memórias) | feito |
| Defeito nas vozes: o TTS lia a instrução de estilo junto (≈10 s por palavra, várias falas no silencedetect) | corrigido: roteiro com DIRECTOR'S NOTES / TRANSCRIPT, corte de silêncio no fim e recusa de áudio mais longo que a frase |
| Vozes regeneradas (12 áreas, 5 anúncios, 2 de portal) | em andamento |
| Trilha no Universo: atravessar um portal troca a música para a área do destino; voz "Atravessando o portal" / "De volta à galáxia" | feito no código (escuta `universo:viajar`) |
| Conferência (typecheck/teste pela Vercel e pela VPS) | a fazer |
| Publicado e conferido no ar em 1440 e 375 | a fazer |
| Memória + push | a fazer |

## Para a VPS
Cada pedido em branch própria a partir da main (`vps/tri-<nome>`); a frente TRI não mexe nos mesmos arquivos enquanto o pedido está na fila.

1. **Mais vozes de bordo (Claude da VPS, `vps/tri-vozes`).** Contexto: painel de nave; `scripts/pecas/vozes_de_bordo.py` gera falas curtas no Gemini TTS (roteiro com DIRECTOR'S NOTES e TRANSCRIPT). Tarefa: acrescentar em `FRASES` as falas de eventos reais (tarefa concluída, worker caiu, pedido da VPS terminou, proposta enviada) e ligá-las nos pontos já existentes de `lib/sons.ts`. Estilo: comandante calmo, 1 a 3 palavras. Saída: entradas novas em `lib/vozes-geradas.json`. Evitar: frase longa, voz lendo a nota de direção (o script recusa áudio mais longo que `1,5 + 0,12 × letras` s).
2. **Trilha que respira com o Universo (Claude da VPS, `vps/tri-aproximacao`).** Contexto: `/universo` emite `universo:aproximando` (progresso 0–1). Tarefa: em `lib/trilha.ts`, um filtro passa-baixa (Web Audio) que fecha conforme o portal se aproxima e abre na chegada. Arquivos: `lib/trilha.ts`, `components/sons/Trilha.tsx`, teste em `tests/unit/trilha.test.ts`. Evitar: mexer em `lib/universo/`.
3. **Peças perfeccionistas para a pílula da trilha (Antigravity, `vps/tri-pilula`).** Prompt PromptLens: "cápsula de vidro de painel de nave, equalizador de luz interno em 5 barras, tom por área (variável CSS `--cor-da-area`), fundo transparente, alfa real, 512×128, sem texto, estilo HUD limpo; evitar: letras, moldura pesada, brilho estourado". Destino: `public/painel/som/pilula/`, aplicada em `components/sons/trilha.module.css`. Passa por upscaling no Gemini antes da tela.
4. **Animação por batida (Claude da VPS, `vps/tri-batida`).** Ler o nível da música (AnalyserNode) e expor `--batida` (0–1) no `<html>`; o bloco "ANIMAÇÕES EM TUDO" de `packages/ui/src/styles/globals.css` usa `--batida` no brilho de selos e da pílula. Respeitar movimento reduzido (com ele, `--batida` fica 0).
