# contexto-do-projeto.md — Veluna

```
Projeto:        veluna
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/veluna.md (foto de 2026-10-20), contexto/projetos/veluna-prompt-lens.md, veluna-finder.md, zombee-agente.md, contexto/MESTRE_CONTEXTO_SINTETICA.md §4, docs/memorias/2026-10-30--vega-retro--logos-veluna-fensor-via-permuta.md. O monorepo não foi relido nesta sessão: o estado é o de 20/10 e pode ter andado.
```

## 1. O que é o projeto
O monorepo `gabrielsilva-sintetica/veluna` (1.758 commits na `main`, 1.346 deles entre 15 e 16/10 por merges do treino): `agents/veluna` (copy e estratégia, ~220 MDs), `agents/prompt-lens` (produção de mídia, o maior, ~1.476 MDs), `agents/finder` (leads B2B), `agents/zombee` (agentes conversacionais no Sim Studio); `tools/` compartilhado (`ig-extract`, `colab`, `cloud_linux` usado pelo Grok Bot); `useful_Veluna/` (178 logs de "o que dizer"). As plataformas vivem em repositórios próprios (`C:\dev\Veluna-Plataforma`, `zombee-plataforma`).

## 2. O que resolve
Transforma o conhecimento de marketing e de operação de WhatsApp em agentes e skills reutilizáveis: o superagente decide a estratégia, os subagentes produzem a peça, a lista de leads ou a conversa, sempre com o método e sem inventar.

## 3. Como fazemos
- "Agent as a service": o superagente escreve o briefing e invoca o subagente certo. Treino por lotes (`L<nn>`, um chat, uma VM, um lote de links; sufixo `G` = rodada do Grok), branches de treino compartilhadas, canal do agente B (leitor/verificador) em `double-agent/*`.
- Regra de pasta: trabalho do Prompt-Lens nunca na pasta do Finder.
- Compute pesado no Colab (pelo WSL) e agentes de nuvem; fluxos fixos no Sim Studio.
- Peças: método do Prompt-Lens com a frota de geradores (`processo/11_*` §5).

## 4. Em que ponto está
- **Data da foto:** 2026-10-20.
- **Feito:** Prompt-Lens 4.0 (treino L8–L16G encerrado e mesclado em 15–18/10); método do Zombee com 9 skills e catálogo Sim Studio (15/10); Finder com `test-run_2_predios` mesclado (13/10); logos da Veluna geradas pela frota (30/10).
- **Em andamento (20/10):** fluxo principal do Prompt-Lens no Sim Studio (worktree `VELUNA-wt-fluxo-pl`); `useful_Veluna/`; DOIZ-SDR aguardando import no Sim.
- **Plano:** ciclo de manutenção da Veluna (benchmarking semanal, promoção mensal) e "treino por empresa".
- **Próximo ato:** **a confirmar** com o Gabriel; antes, reler o monorepo por `indice` (o checkout `C:\dev\VELUNA` está 398 commits atrás da `main`).
- **Bloqueios:** decisão sobre sobras do treino; `MAPA_useful_Veluna.md` desatualizado (45 logs mapeados, a pasta tem 178).

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-27 | O Finder será subagente da Veluna; o recorte de prédios é test-run para a Sintetica fechar clientes | Gabriel | resposta oficial | `contexto/06_respostas_do_gabriel_2026-10-27.md` |
| 2026-10-27 | Máquina de Vendas fica para depois; sem convergência com o CRM do Zombee agora | Gabriel | resposta oficial | idem |
| 2026-10-27 | Veluna é o superagente de hoje; "Veluna" como nome da empresa é legado | Gabriel | divergência entre documentos | idem |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Visão do monorepo, branches, status | `contexto/projetos/veluna.md` | Worker de leitura (`indice`) |
| Método de prompts de mídia | `contexto/projetos/veluna-prompt-lens.md` e `agentes/distilla/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md` | Workers de imagem |
| Leads B2B | `contexto/projetos/veluna-finder.md` | Worker |
| Agentes de WhatsApp | `contexto/projetos/zombee-agente.md` | Gerente |
| Subprodutos menores | `veluna-plataforma.md`, `zombee-plataforma.md`, `maquina-de-vendas.md`, `doiz-catalogo.md`, `standard-process.md` (todos em `contexto/projetos/`) | Gerente |
| Continuidade das contas Claude | `continuidade/multi_agent_continuity/` | todo agente novo |

## 7. Armadilhas
- Segredos em texto claro nos originais de chat (CRM da Laks, API F360, Sim Studio): não mover os originais para repositório público; exports do Sim Studio têm token Periskope.
- Dados de leads e sócios no repositório do Finder: cuidado com LGPD.
- Muitas branches antigas (`double-agent/*`, `grok/*`) ainda não mescladas, mas os registros já estão na `main` em `_treino/historico/<branch>/agente_B/`.

## 8. A confirmar
- [ ] Tudo o que andou depois de 2026-10-20 — Cursor (`indice` do repositório).
- [ ] Qual subproduto é a próxima frente — Gabriel.
