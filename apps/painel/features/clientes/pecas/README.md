# features/clientes/pecas — peças visuais da seção Clientes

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
