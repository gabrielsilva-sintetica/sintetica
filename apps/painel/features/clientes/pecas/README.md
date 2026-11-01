# features/clientes/pecas — peças visuais da seção Clientes

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Componentes que aplicam as peças da branch C2d (`docs/diario/execucoes/C2d-clientes-front-geradores--MD_EXECUCAO.md`): ícones da esteira, estados vazios desenhados e a marca de cada cliente. Estilo só com tokens do contrato 09, em `pecas.module.css`.

## Arquivos
| Arquivo | O que é | Onde é usado |
|---|---|---|
| `Icones.tsx` | `IconeDaEtapa` (5 etapas) e `IconeDaTemperatura` (quente, morno, frio) em SVG de `public/painel/clientes/icones/` como máscara; `IconeDaAcao` (6 ações do Vega) e `IconeDaFaixaDoRadar` (4 faixas do Radar) em WebP 512 px com alfa de `public/clientes/acoes/` | `Selos.tsx`, `Crm.tsx`, `NegocioSheet.tsx` (temperatura e ações do Vega), `RadarDoCrm.tsx` (faixas e botões de ação) |
| `VazioDaSecao.tsx` | estado vazio com as artes geradas no Grok de `public/painel/clientes/vazios/` (AVIF/WebP, `mix-blend-mode: screen`) e o `empty-tasks` do A6 | `Carteira.tsx` (sem clientes, filtro sem resultado), `Crm.tsx` (esteira e coluna vazias), `ClienteDetalhe.tsx` (Andamento, Contexto, Escopo, Pesquisa), `Atividades.tsx` (linha do tempo) |
| `MarcaDoCliente.tsx` | selo abstrato gerado (`public/painel/clientes/marcas/`) com as iniciais em HTML por cima; o selo sai do slug (`seloDoCliente`) | `Carteira.tsx` (cartão), `ClienteDetalhe.tsx` (herói), `Crm.tsx` (cartão do negócio), `NegocioSheet.tsx` (gaveta) |
| `pecas.module.css` | estilo das três peças | os três componentes |

## Conexões
Ativos em `apps/painel/public/painel/clientes/` (cada pasta com README); descritores em `assets-src/clientes/`; originais fora do Git em `C:\dev\_painel_assets_originais\clientes\`. Testes em `apps/painel/tests/unit/clientes-pecas.test.tsx`.
