# Contexto da Sintetica

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Mapa em tópicos de todos os projetos que a Sintetica tem hoje, como se conectam, que tecnologias compartilham e em que status estão. Gerado em **2026-10-20** por leitura (somente leitura) dos repositórios em `C:\dev`, começando pelos MDs gerais e `CLAUDE.md` de cada um.

## Comece por aqui
> **Primeiro leia [MESTRE_CONTEXTO_SINTETICA.md](MESTRE_CONTEXTO_SINTETICA.md)**: resumo único de empresa, clientes, produtos, site, método, tecnologia, painel e riscos, com ponteiros para o detalhe. Subpastas novas: `historico/` (leitura integral de `Documents\Sintetica`) e `site/` (leitura integral do site).

| Arquivo | Para quê |
|---|---|
| [00_a_sintetica_em_uma_pagina.md](00_a_sintetica_em_uma_pagina.md) | Empresa, clientes e regras de trabalho do Gabriel |
| [01_mapa_e_status.md](01_mapa_e_status.md) | Quadro de todos os projetos com status |
| [02_conexoes.md](02_conexoes.md) | Diagrama e ligações (confirmadas e ausentes) |
| [03_tecnologias_compartilhadas.md](03_tecnologias_compartilhadas.md) | Matriz de stack, padrões repetidos, contas |
| [04_riscos_e_pendencias.md](04_riscos_e_pendencias.md) | Segurança, produção, projetos parados, higiene |
| [05_perguntas_ao_gabriel.md](05_perguntas_ao_gabriel.md) | Perguntas ainda abertas |
| [06_respostas_do_gabriel_2026-10-27.md](06_respostas_do_gabriel_2026-10-27.md) | **Fonte oficial:** sócios, clientes, contas, regras (vale mais que os demais MDs) |
| [07_contexto_historico.md](07_contexto_historico.md) | Tese, linhagem de nomes, cases e linguagem (do documento mestre de junho) |
| [../a2a/00_LEIA_PRIMEIRO.md](../a2a/00_LEIA_PRIMEIRO.md) | **O que vamos construir:** painel A2A e "super otimização" |

## Um MD por projeto (`projetos/`)
`veluna` · `veluna-prompt-lens` · `veluna-finder` · `zombee-agente` · `zombee-plataforma` · `doiz-catalogo` · `veluna-plataforma` · `maquina-de-vendas` · `aurea-custodia` · `iocus` · `sintetica-site` · `standard-process` · `aprendizado-frontend`

Todos seguem o mesmo formato: Resumo · Status · Negócio e pessoas · Stack · Estrutura · Como funciona · Conexões · Ativos reutilizáveis · Riscos e pendências · Onde ler mais.

## Insumos brutos (`_insumos/`)
- `empresa_veluna_memorias.md` — tudo que o monorepo Veluna e as memórias da conta dizem sobre a Sintetica, com a fonte de cada item.

## Como manter
- Um fato novo entra no MD do projeto e, se mudar o quadro geral, em `01_mapa_e_status.md`.
- Os acessos ficam no cofre do painel (`painel.acessos`); os MDs de contexto levam rótulos e nomes de variáveis. Dados pessoais de leads e clientes finais não entram nos MDs.
- O que veio de relatório de leitura e não foi conferido está marcado **[não verificado]**.
