# Distilla, o subagente de front-end do Vega — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/distilla` (worktree `C:\dev\Sintetica-wt\distilla`)

## 1. Estado em uma tela
- O repositório `C:\dev\aprendizado_frontend` está fundido em `agentes/distilla/` com o histórico; porta de entrada `DISTILLA.md` (método, polimento 5x, três geradores, mini prompt-lens, formato da entrega).
- O Distilla roda na API do Claude dentro da ferramenta `invocar_distilla` do Vega (BASE própria em cache e índice de busca do repositório); `atribuir_distilla` marca os projetos dele. Execuções em `distilla-execucoes`.
- No chat: a máscara do Vega nas execuções (`ExecucoesDoVega`) e o cartão do Distilla com as rodadas (`SubagenteCard`); a conversa reaberta remonta tudo pelo bloco `execucoes` que a painel-api grava.
- Logo: funil com a gota (GPT, conceito A), vetor `DistillaMarca`.

## 2. Decisões e o porquê
- Cada rodada começa limpa (pedido + contexto do Vega + resumo das rodadas anteriores): tokens enxutos, como o Gabriel pediu.
- O Distilla não despacha: devolve `despachos` e o Vega manda (um dono só para o envio).
- Memórias de cliente (K2CON) ficam na coleção `memorias-distilla`; no repositório só as lições gerais (`APLICACOES.md`).

## 3. O que aprendi
- **Download pelo link compartilhado do ChatGPT funciona por script** (`scripts/pecas/baixar_link_compartilhado.py`): a página pública traz a original em `public_content/enc/<base64>` cujo id aponta para `file_...`.
- `cargo fmt -p painel-api` reformata arquivos que ninguém tocou: desfazer os que não são da frente.
- A suíte do painel tem testes de layout que falham por tempo com a máquina carregada; isolados passam.

## 4. Como continuar
1. Quando o Antigravity terminar a D3b (`DistillaDestilando`): juntar `feat/distilla-destilando` e trocar o vetor do cartão pelo componente animado.
2. Loop do emblema no Grok Imagine (fonte já publicada em `public/painel/distilla/fontes/`).

## 5. Pendências e riscos
- Nada aberto no que foi publicado além dos dois itens acima.

## 6. Ligações
`docs/integracoes/distilla.md`, `docs/diario/execucoes/D3-distilla--MD_EXECUCAO.md`, `docs/diario/execucoes/D3b-prompt-antigravity-distilla.md`.
