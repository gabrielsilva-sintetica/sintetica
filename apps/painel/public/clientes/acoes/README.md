# public/clientes/acoes — ícones-ilustração das ações do Vega e do Radar do CRM

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

10 peças WebP 512×512 (`RGBA`, fundo transparente com corpo vítreo `#111114` opaco e halo neon desmultiplicado contra `#000000`), sem texto na arte e na paleta estrita de `packages/ui` (`#FFFFFF`, `#C9C9D1`, `#A855F7`, `#C084FC`, `#7C3AED`, `#C9A38A`, `#F87171`).

## Ações do Vega (`NegocioSheet.tsx` / `IconeDaAcao`)
| Arquivo | Ação (`AcaoDoVega`) | Metáfora visual |
|---|---|---|
| `pesquisa.webp` | `pesquisa` | Luneta orbital em anel circular aberto projetando feixe violeta sobre estrela de 4 pontas |
| `follow-up.webp` | `follow_up` | Duas setas curvas orbitais ao redor de cápsula vítrea com duas barras e ponto de envio |
| `reuniao.webp` | `reuniao` | Quadro tático holográfico sobre haste curta em anel orbital com curva ascendente e dois nós |
| `proposta.webp` | `proposta` | Documento técnico com canto dobrado, selo circular e traço diagonal lilás de assinatura |
| `referencia.webp` | `referencia` | Calibrador/balança orbital simétrica sob arco graduado luminoso em violeta e lilás |
| `decisor.webp` | `decisor` | Silhueta geométrica de busto em anel de mira cardeal com estrela de 4 pontas no centro |

## Faixas do Radar (`RadarDoCrm.tsx` / `IconeDaFaixaDoRadar`)
| Arquivo | Faixa (`FaixaDoRadar`) | Metáfora visual |
|---|---|---|
| `vencido.webp` | `vencidos` | Cronômetro orbital com ponteiro e arco de alarme coral (`#F87171`) e aro cobre (`#C9A38A`) |
| `parado.webp` | `parados` | Ampulheta espacial com areia cobre/coral acumulada na base e gota lilás suspensa no gargalo |
| `tarefa-vencida.webp` | `tarefas` | Módulo vítreo em anel orbital com três linhas de tarefa, a superior acesa em alerta coral/cobre |
| `sem-decisor.webp` | `sem_decisor` | Silhueta de busto segmentada/aberta em anel de radar com núcleo circular vazio pulsante |

## Conexões
- Componentes: `apps/painel/features/clientes/pecas/Icones.tsx`, `NegocioSheet.tsx`, `RadarDoCrm.tsx`.
- Descritor: `assets-src/clientes/acoes-vega-e-radar.json`.
