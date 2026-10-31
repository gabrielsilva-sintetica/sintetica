# Memória — Peças dos membros da equipe no L3 da carta comercial (`vps/cgv-pecas-equipe`)

- **Data:** 2026-10-31
- **Agente:** Antigravity (modo Distilla) na VPS (`worktree /srv/sintetica/pedidos/d49082ad`, branch `vps/cgv-pecas-equipe`)
- **MD de execução:** `docs/diario/execucoes/CGV-comercial-galaxia-viva--MD_EXECUCAO.md` (seção "Para a VPS", item 3)

## O que foi entregue
1. **Peças de arte no catálogo (`apps/painel/components/pecas/catalogo.ts` e `apps/painel/public/painel/comercial/`):**
   - `edwin` (`public/painel/comercial/edwin.webp`, 512×512 RGBA, 52 KB + `fontes/edwin.jpg` 1080×1080): drone gravador de bordo de cobre escovado (`#E08A4C`), latão (`#F4BB85`) e metal grafite (`#11151C`), com dois carretes de fita acesos nos olhos, três barras de equalizador na boca, fones laterais com filetes verde-água (`#5EEAD4`) e violeta (`#C084FC`) e antena com LED vermelho (`#FF5A4D`).
   - `astronauta` (`public/painel/comercial/astronauta.webp`, 512×512 RGBA, 54 KB + `fontes/astronauta.jpg` 1080×1080): astronauta compacto em gravidade zero com traje espacial grafite escuro, viseira espelhada obsidiana com reflexo diagonal violeta e verde-água (sem rosto humano definido, sem texto), módulo de telemetria no peito e mochila de suporte de vida.
2. **Descritores PromptLens:**
   - `assets-src/comercial/edwin.json` e `assets-src/comercial/astronauta.json` (8 blocos em linha única, originais em `~/.sintetica/oficina-gpt/saidas/cgv-{edwin,astronauta}/imagem-1.png`).
3. **Aplicação em `CartaComercial.tsx` e `comercial.module.css`:**
   - `PECA_DO_MEMBRO` mapeia `vega` (`estacao-vega`), `edwin` (`edwin`), `worker` (`worker`) e `humano` (`astronauta`), substituindo `EdwinNoSvg` e o disco com iniciais por `PecaNoSvg`.
   - Mantidos os sinais de estado em tempo real do Edwin (`ondas` quando `acao === 'ouvindo'`, `envio` quando `acao === 'enviando'`, rota `animateMotion` pelas partes) e o `feixe` de trabalho.
   - Adicionados foco visível e navegação por teclado nos membros do L3 (`role="button"`, `tabIndex={0}`, `aria-label`, `onKeyDown` e `.membro:focus-visible .membroAlvo`), além de brilho âmbar para o Edwin trabalhando.

## Achado de método (registrado em `agentes/spider/TREINAMENTO.md` e `agentes/distilla/memorias/APLICACOES.md`)
- Quando o subagente `image-generator` do Antigravity retorna `429 RESOURCE_EXHAUSTED` em `gemini-3.1-flash-image`, acionar diretamente a Oficina GPT local na VPS (`node services/oficina-gpt/bin/gpt.mjs rodar --id <id> --tipo imagem --prompt "..."`, Contrato 11 §1) entrega PNG 1254×1254 em ~45 s sem interromper o pedido, pronto para `python3 scripts/pecas/fonte_quadrada.py <original> <peca> --pasta comercial --lado-parada 512`.
