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
- Estado: publicado na main (d16fe9c, 31/10 ~2h). Vozes no ar: Galáxia, Universo, Comando; o resto gera no ritmo da cota gratuita do TTS.
- Próximo ato: rodar `python -I -u scripts/pecas/vozes_de_bordo.py` até completar e publicar `lib/vozes-geradas.json`.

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
| Vozes regeneradas (12 áreas, 5 anúncios, 2 de portal) | 3 prontas; o resto preso na cota gratuita (429), o script segue |
| Trilha no Universo: atravessar um portal troca a música para a área do destino; voz "Atravessando o portal" / "De volta à galáxia" | feito no código (escuta `universo:viajar`) |
| Conferência: tsc limpo e 36 testes (trilha + mapa do Spider) na VPS; erro de tipo antigo do teste do mapa corrigido | feito |
| Conferido no dev local em 1440 e 375 (pílula por área, gancho do Universo); publicado por push na main | feito |
| Memória (`docs/memorias/2026-10-31--claude-code--trilha-e-animacoes.md`) + receita no Spider (7.x) | feito |
| Pílula da trilha (`vps/tri-pilula`): o Antigravity da VPS falhou duas vezes (subagente de imagem sem arquivo); feita por código: cápsula de vidro em SVG inline em `components/sons/Trilha.tsx` + CSS em `trilha.module.css`, equalizador de luz em 5 barras com altura por `--batida` (`var(--batida, 0)`), tom por `--cor-da-area`, sem texto, movimento reduzido desliga animação e transição. Peças raster e `pilula_trilha.py` removidos. Atenção: `--batida` ainda não é escrita por nenhum código na main (só o item 4 a cria); até lá as barras ficam no piso e só respiram o brilho | feito |

## Para a VPS
Cada pedido em branch própria a partir da main (`vps/tri-<nome>`); a frente TRI não mexe nos mesmos arquivos enquanto o pedido está na fila.

1. **Mais vozes de bordo (Claude da VPS, `vps/tri-vozes`).** Contexto: painel de nave; `scripts/pecas/vozes_de_bordo.py` gera falas curtas no Gemini TTS (roteiro com DIRECTOR'S NOTES e TRANSCRIPT). Tarefa: acrescentar em `FRASES` as falas de eventos reais (tarefa concluída, worker caiu, pedido da VPS terminou, proposta enviada) e ligá-las nos pontos já existentes de `lib/sons.ts`. Estilo: comandante calmo, 1 a 3 palavras. Saída: entradas novas em `lib/vozes-geradas.json`. Evitar: frase longa, voz lendo a nota de direção (o script recusa áudio mais longo que `1,5 + 0,12 × letras` s).
2. **Trilha que respira com o Universo (Claude da VPS, `vps/tri-aproximacao`).** Contexto: `/universo` emite `universo:aproximando` (progresso 0–1). Tarefa: em `lib/trilha.ts`, um filtro passa-baixa (Web Audio) que fecha conforme o portal se aproxima e abre na chegada. Arquivos: `lib/trilha.ts`, `components/sons/Trilha.tsx`, teste em `tests/unit/trilha.test.ts`. Evitar: mexer em `lib/universo/`.
3. **Pílula da trilha (`vps/tri-pilula`) — FEITA POR CÓDIGO (31/10/2026).** SVG/CSS no componente, sem imagem: ver a linha da tabela acima. Teste em `tests/unit/trilha.test.ts`.
4. **Animação por batida (Claude da VPS, `vps/tri-batida`).** Ler o nível da música (AnalyserNode) e expor `--batida` (0–1) no `<html>`; o bloco "ANIMAÇÕES EM TUDO" de `packages/ui/src/styles/globals.css` usa `--batida` no brilho de selos e da pílula. Respeitar movimento reduzido (com ele, `--batida` fica 0).

## Item 4 (vps/tri-batida) — feito em 2026-10-31
- `apps/painel/lib/trilha.ts`: AnalyserNode (fft 256) ligado a cada `Audio` via `createMediaElementSource`; laço em rAF escreve `--batida` (0–1) em `<html>` a partir dos graves (`nivelDaBatida`, com pico adaptativo ao volume). Com movimento reduzido o laço não roda e `--batida` fica 0; ao desligar a música ou pausar, volta a 0. Faixas de outra origem (Storage) ganham `crossOrigin='anonymous'` (a análise exige CORS; se o bucket não enviar o cabeçalho, a faixa não carrega — conferir no navegador).
- `packages/ui/src/styles/globals.css` (bloco ANIMAÇÕES EM TUDO): `.s-badge` e a pílula (`[data-ligada='true'][data-sem-som]`) ganham `filter: brightness/saturate` por `--batida`.
- Teste: `tests/unit/trilha.test.ts` (nivelDaBatida); `tsc --noEmit` limpo. Não testado: som real no navegador.

## Execução `vps/tri-aproximacao` (31/10, Spider/Claude da VPS)
Item 2 feito. `lib/trilha.ts`: passa-baixa Web Audio (`BiquadFilter`, Q 0,8) entre cada faixa e a saída; `frequenciaDoFiltro(progresso)` vai de 18 kHz a 400 Hz em escala exponencial; `trilha().aproximar(p)` suaviza com `setTargetAtTime`. `Trilha.tsx`: ouve `universo:aproximando` (fecha), `universo:viajar` início (fecha) e fim (abre) e abre ao sair do `/universo`. Teste em `tests/unit/trilha.test.ts` (14 passam); `tsc --noEmit` limpo; `lib/universo/` intocado.
Fatos: (1) o Universo só emite `aproximando` quando o passo (1/20) muda e não emite ao perder o portal (`ap` nulo), então a abertura na chegada vem de `universo:viajar` fim; (2) `createMediaElementSource` em arquivo de outra origem só dá som com CORS: as faixas do Storage usam `crossOrigin='anonymous'` (conferir no navegador que o Storage devolve `Access-Control-Allow-Origin`; se não, a faixa fica muda e basta tirar o roteamento dela).

## Merge `vps/tri-batida` ← main (31/10)
Conflito em `lib/trilha.ts` e no teste: cadeia de áudio unificada, um só `AudioContext` (`ctx`): faixa → passa-baixa (`filtro`) → `AnalyserNode` (batida) → saída. Uma só `createMediaElementSource` por elemento (a segunda lançaria erro), guardada em `fontes`. Se o analisador falhar, o filtro liga direto à saída e `--batida` fica 0.
## Registro — item 1, vozes de bordo (31/10/2026)
- Feito: 4 falas em `FRASES` (`evento-tarefa-concluida`, `evento-worker-caiu`, `evento-pedido-vps-pronto`, `evento-proposta-pronta`), `dizerDeBordo()` em `lib/sons.ts` e ligadas em AcoesDeAgente (concluída/caiu), VpsPagina (pedido da VPS terminou) e EdwinPagina (proposta pronta). Sem voz gerada, `dizerDeBordo` não toca (fica só o som).
- Pendente: a cota gratuita do Gemini TTS acabou (429 RESOURCE_EXHAUSTED, rodado 31/10). Faltam 10 vozes no `lib/vozes-geradas.json`: as 4 novas + `portal-sair` + 5 `anuncio-*`. Para gerar: `python3 scripts/pecas/vozes_de_bordo.py` (retoma de onde parou) quando a cota voltar.
- Não rodado: `tsc` (sem node_modules no worktree).
