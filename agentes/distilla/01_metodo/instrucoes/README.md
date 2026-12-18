# instrucoes/ — prompts e briefings para agentes

> Sobe para: [índice geral](../../README.md).

| Arquivo | O que é | Quem usa |
|---|---|---|
| [../PROMPT_ORQUESTRADOR.md](../PROMPT_ORQUESTRADOR.md) | prompt do chat orquestrador desta pasta (dono dos arquivos gerais; tarefas A–D) | quem abre o orquestrador |
| [brief-rodada-repos-links-sites-apps.md](brief-rodada-repos-links-sites-apps.md) | modelo de brief da sessão de pesquisa do doc **menor** de uma rodada (10 repos, 10 links, 20 sites, 20 apps) | orquestrador, ao abrir a sessão |
| [brief-rodada-videos.md](brief-rodada-videos.md) | modelo de brief da sessão de pesquisa do doc **maior** (20 vídeos) | orquestrador |
| [checklist-fim-de-rodada.md](checklist-fim-de-rodada.md) | o que o orquestrador confere, integra, repassa, limpa e commita no fim de cada rodada | orquestrador |
| [prompt-agente-novo.md](prompt-agente-novo.md) | **prompt longo para qualquer agente novo**: objetivo real (MANIFESTO), o que existe, ordem de leitura, tarefa nº 1 (revisar e ampliar o índice), rituais e critério de qualidade | quem abre um agente novo neste repositório |
| [rituais-eficiencia-e-branches.md](rituais-eficiencia-e-branches.md) | rituais de sessão (abertura e fechamento), regras de eficiência E1–E9 + F1–F8, branches `assets/*` no Antigravity para imagem gerada, VM do Colab como recurso da frente, "se travar" (sessão 7B, 2026-10-24) | todos os agentes, antes de abrir uma frente |
| [uso-correto-das-ferramentas.md](uso-correto-das-ferramentas.md) | **como usar de verdade ChatGPT, Gemini e Grok no navegador interno**: anexar, enviar, baixar o original, registrar; nunca "não consigo" (03/12/2026). Diretriz: [DIRETRIZ_USO_DAS_FERRAMENTAS.md](DIRETRIZ_USO_DAS_FERRAMENTAS.md) | todo agente que gera peça |
| [../AGENTS.md](../../AGENTS.md) | entrada de qualquer agente no repositório | todos |

**Formato:** Markdown com campos `{…}` para trocar (rodada, número do doc, tema, candidatos). Os briefs repetem só o
essencial do METODO e apontam para as seções dele — o METODO continua sendo a fonte.

**Quem atualiza:** o orquestrador, quando uma rodada mostrar que o brief faltou com algo (registre o porquê no MD de
execução da orquestração).
