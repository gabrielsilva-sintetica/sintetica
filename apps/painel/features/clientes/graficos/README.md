# apps/painel/features/clientes/graficos — gráficos e peças da seção Clientes

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Gráficos em código (SVG e canvas puro, sem biblioteca pesada adicional) e componentes de renderização das peças Gemini:

| Arquivo | O que é | Onde é usado |
|---|---|---|
| `FunilEsteira.tsx` | Funil das 5 etapas da esteira comercial com quantidade, valor acumulado e taxa de conversão | `/clientes/crm` (`Crm.tsx`) |
| `DistribuicaoTemperatura.tsx` | Medidor segmentado proporcional por temperatura (quente, morno, frio) | `/clientes/crm` (`Crm.tsx`) |
| `TarefasPorDia.tsx` | Sparkline preenchida com gradiente lilás de tarefas concluídas por dia | `/clientes/[slug]` (`ClienteDetalhe.tsx`) e `/clientes` (`Carteira.tsx`) |
| `AnelProgresso.tsx` | Anel circular de progresso SVG com glow roxo | Cartão de cliente na Carteira (`Carteira.tsx`) |
| `RitmoVega.tsx` | Linha do tempo / barras empilhadas de ritmo de atividades (Vega vs equipe) | `/clientes/[slug]` (`ClienteDetalhe.tsx`) |
| `HeroiTextura.tsx` | Textura 4K com luz roxa e grade isométrica servida em AVIF/WebP | Herói de `/clientes/[slug]` (`ClienteDetalhe.tsx`) |
| `VegaLendoDrive.tsx` | Mini-loop Veo em vídeo (WebM/MP4) do Vega no estado "atualizando" | Botão "Atualizar com o Vega" em `Carteira.tsx` e `ClienteDetalhe.tsx` |
| `graficos.module.css` | Folha de estilos isolada dos gráficos (tokens do contrato 09) | Todos os componentes desta pasta |
| `index.ts` | Ponto de exportação de todos os componentes e funções puras de cálculo | Consumido pelas telas |

## Funções puras testadas
Todas as funções de cálculo matemático (`calcularFunil`, `calcularDistribuicaoTemperatura`, `calcularProgresso`, `calcularTarefasPorDia`, `calcularRitmoVega`) são exportadas e testadas unitariamente em `apps/painel/tests/unit/clientes-graficos.test.ts`.
