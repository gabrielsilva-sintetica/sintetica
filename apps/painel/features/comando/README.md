# Central de Comando (`features/comando`)

A página `/comando` (`app/(painel)/comando/page.tsx`): o Vega no centro, a **hierarquia** por camada, os números de **eficiência e velocidade**, o que **roda sozinho** (código e Grok Machines) e, no fim, as execuções e o fluxo ao vivo. A galáxia é a página inicial `/`. Desenho e decisões: `docs/diario/execucoes/CC-central-de-comando--MD_EXECUCAO.md`.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `types.ts`, `api.ts`, `useCommandCenter.ts`, `demonstracao.ts` | o que já existia: agentes, execuções ativas, confirmações pendentes e custo do dia (`GET agents`, `runs`, `commands`, `tasks`, `usage`); aprovar e recusar; fluxo ao vivo; ramo de demonstração |
| `central.ts` | `GET central?days=N` da painel-api (resumo calculado no banco por `painel.central_resumo`): tipos, `mapearCentral` (nunca inventa: vazio fica vazio), `useCentral` (a cada minuto e ao voltar o foco), formatação (`minutos`, `ha`, `usd`) e `situacaoDoPulso` (em dia = rodou dentro de 2× o intervalo) |
| `mapa.ts` | monta o **mapa da operação** só de dado real (frota, resumo da Central, decisões pendentes, fluxo ao vivo, latência da API): nós Painel, Vega, Fila, Diretores, Gerentes, Indústrias, Workers e Especialistas, as ligações com o número de partículas vindo de contagens reais, e as quatro pílulas de infraestrutura |
| `MapaDaOperacao.tsx`, `mapa.module.css` | o mapa: o caminho de um pedido (Painel → Vega → fila no banco → Diretor na máquina do Grok → Gerentes, Indústrias e Workers, com a resposta voltando ao Vega e os Especialistas ligados direto ao Sol), arte da galáxia (`components/pecas`), ligações medidas no navegador com partículas, ficha de quem está no ponto (passar o mouse ou tocar), infraestrutura viva; empilha no celular |
| `Hierarquia.tsx` | a cadeia Sol → Diretores → (Gerentes, Indústrias, Workers) e os Especialistas à parte; cada faixa com online/trabalhando, latência (Diretores) ou último sinal, e os cartões da frota real (`GET fleet`, nome e narrativa da camada do Manual de Bordo) |
| `PainelDeEficiencia.tsx` | painéis: custo e cache do Vega, latência por Diretor, velocidade de entrega (`GET metrics/speed`), fila de comandos, rotinas do Vega, cotas das contas e os **sinais de atenção** (`sinaisDeAtencao`, lidos dos mesmos dados; embute os achados do Spider quando a função `saude_varredura` existir no banco) |
| `RodandoSozinho.tsx` | as tarefas recorrentes (`painel.central_pulsos`): quem executa, de quanto em quanto tempo, última vez, resultado, e a nota do dia escrita pelo Grok Machine |
| `central.module.css` | estilos desta página (faixas coloridas pela camada, painéis, tarefas); celular e tablet |

## Conexões
- Backend: `services/painel-api/src/rotas/central.rs`; SQL em `supabase/migrations/20261030320000_painel_central_de_comando.sql`.
- Quem mantém viva: `a2a central amostrar|nota|pulso` (`agentes/grokbot/cli/src/comandos-central.js`) e as rotinas `agentes/grokbot/rotinas/central_amostra.md` e `central_nota_do_dia.md`.
- Usa `features/agentes/frota` (`useFrota`, `nomeDeExibicao`), `features/inicio/velocidade.ts` (`useVelocidade`, `duracao`), `lib/camadas.ts` (`useManualDeBordo`, cores das camadas), `lib/use-agora.ts`, `components/vega/LogoDoAgente.tsx`, `components/pecas` (arte), `features/conexoes/ListaDeAlertasDeChaves.tsx`.
- Testes: `tests/unit/central-de-comando.test.tsx`.
