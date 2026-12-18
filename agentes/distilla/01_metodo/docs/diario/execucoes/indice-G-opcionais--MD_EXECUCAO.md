# Frente G — opcionais (índice), 2026-10-28

Prompt: `/workspace/prompts/frente-G-opcionais.md`. Base: main `e67ac08`.

| # | Tarefa | Resultado |
|---|---|---|
| 1 | Renomear doc 35 | `git mv` para `35_licoes_aplicacao_rodadas_5_6.md`; links atualizados; zero "k2con" fora dos MDs de execução (inclui `03_conhecimento/topicos/30`) |
| 2–5 | Glossário, `03_conhecimento/design/fontes.md`, trilha de treino, `04_recursos/links/` | já existiam desde o merge final; conferidos, sem mudança |
| 6 | Erratas dos docs 25 e 26 | 25 §1.2: [NÃO CONFIRMADO] → [LIDO] (Baymard 11,3/8/17%); 26 C11: 52→53%, 89→87% |
| 7 | Nove clones ausentes | clonados com `clonar-repos-ref.mjs` (growthbook, posthog-js, vercel-flags, formbricks, vercel-shop, hydrogen, dawn, cal-diy, web-interface-guidelines); `05_terceiros/repos_ref/README.md` cita; manifesto já os tinha (não regerar: o gerador só lista o que existe na máquina) |
| 8 | Conceitos 06 e 17 | **não viraram `pronto`**. 06: medição na VM não rodada (sem sessão aberta; scripts do kit são WSL/Windows). 17: classificação, sem grandeza a medir. Registrado nos dois arquivos |

Testes finais: `gerar-mapa-de-design.mjs --conferir --rodapes --estrito` e `conferir-indices.mjs --conferir` → 0/0.

## Sessão 2 — conceito 06 (VM)
- `vm.sh` adaptado ao Linux (PATH da Colab CLI, `wslpath` só se existir; WSL intacto) + ação `alinha` + `vm_alinhamento.py`.
- Sessão `fe-g-06` (CPU, `PREP_OK` ≈ 2 min); 12 marcas × 2 larguras; encerrada com `vm.sh para` (`colab sessions`: nenhuma ativa).
- Resultado em `04_recursos/toolkits/pesquisa-na-vm/medidas/alinhamento-2026-10-28.tsv`; limiar: mediana ≤ 3 bordas principais/seção a 1440, ≤ 2 a 375.
- **06 → `pronto`** (63/64; só o 17 segue rascunho). MANIFESTO e continuidade/README ajustados. Testes 0/0.
