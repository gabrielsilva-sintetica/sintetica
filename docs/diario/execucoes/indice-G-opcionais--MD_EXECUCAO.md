# Frente G — opcionais (índice), 2026-10-28

Prompt: `/workspace/prompts/frente-G-opcionais.md`. Base: main `e67ac08`.

| # | Tarefa | Resultado |
|---|---|---|
| 1 | Renomear doc 35 | `git mv` para `35_licoes_aplicacao_rodadas_5_6.md`; links atualizados; zero "k2con" fora dos MDs de execução (inclui `topicos/30`) |
| 2–5 | Glossário, `design/fontes.md`, trilha de treino, `links/` | já existiam desde o merge final; conferidos, sem mudança |
| 6 | Erratas dos docs 25 e 26 | 25 §1.2: [NÃO CONFIRMADO] → [LIDO] (Baymard 11,3/8/17%); 26 C11: 52→53%, 89→87% |
| 7 | Nove clones ausentes | clonados com `clonar-repos-ref.mjs` (growthbook, posthog-js, vercel-flags, formbricks, vercel-shop, hydrogen, dawn, cal-diy, web-interface-guidelines); `repos_ref/README.md` cita; manifesto já os tinha (não regerar: o gerador só lista o que existe na máquina) |
| 8 | Conceitos 06 e 17 | **não viraram `pronto`**. 06: medição na VM não rodada (sem sessão aberta; scripts do kit são WSL/Windows). 17: classificação, sem grandeza a medir. Registrado nos dois arquivos |

Testes finais: `gerar-mapa-de-design.mjs --conferir --rodapes --estrito` e `conferir-indices.mjs --conferir` → 0/0.
