# features/clientes — seção Clientes (Carteira, Cliente, CRM)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Telas da seção **Clientes** do painel. Rotas em `app/(painel)/clientes/` (README lá). Dados pelas funções SQL da
migration `20261028260000` via `services/painel-api` (`/v1/painel/clients`, `/crm`, `/routines`, `/activities`).

## Arquivos
- `comercial/` — `/clientes/comercial`: a carta de navegação comercial (visualização principal da seção), HUD, canal comercial e atrasados. README próprio.
- `whatsapp.ts` — WhatsApp: mapeadores do contrato, leitor de .zip no navegador, envio em partes, 404 = sem canal (testado).
- `ImportarWhatsApp.tsx` — diálogo "Importar conversa do WhatsApp" (destino cliente ou projeto, arquivo, progresso, resultado), `BotaoImportarWhatsApp` e `ConversasDoWhatsApp` (lista na página do cliente e no projeto).
- `whatsapp.module.css` — estilo do diálogo e da lista.
- `Carteira.tsx` — `/clientes`: clientes atuais (sem prospects), números, busca e filtro, cartões com o andamento das tarefas do Vega, `RotinasDoVega`. Exporta `filtrarCarteira` (testada).
- `ClienteDetalhe.tsx` — `/clientes/<slug>`: herói (com "Conversar com o Vega" por voz e "Importar WhatsApp"), números, abas Andamento/Contexto/Escopo/Pesquisa, negócio, conversas do WhatsApp e `Atividades`. Exporta `agruparTarefas` (testada).
- `Crm.tsx` — `/clientes/crm`: esteira de 5 etapas com arrastar e soltar (e Alt+setas), filtros, "Novo lead" (cliente prospect + negócio). Exporta `moverLocal` e `colunasDoCrm` (testadas). Sem confirmação ao mover.
- `NegocioSheet.tsx` — gaveta do negócio: formulário completo, área Proposta (`proposta/`, C4), pesquisa do Vega, atividades, "Pesquisar com o Vega". Exporta `rascunhoDe` e `camposAlterados` (testadas).
- `RadarDoCrm.tsx` — radar no topo do CRM (C2i): próximo passo vencido, parados há 14 dias, tarefas vencidas e sem quem decide (`radarDoCrm`, `diasParado` em `api.ts`, testadas); ícones-ilustração WebP 512 px com alfa (`IconeDaFaixaDoRadar` em `pecas/Icones.tsx`, arquivos em `public/clientes/acoes/`); cada faixa dispara a rotina `crm-follow-up` ou a ação "quem decide" do Vega; som `radar` quando aparece negócio novo pedindo ação. A gaveta (`NegocioSheet.tsx`) tem as seis "Ações do Vega" (`ACOES_DO_VEGA`, `vegaPesquisarNegocio(id, acao)`) com ícones-ilustração (`IconeDaAcao`), e o cartão mostra "parado há N d".
- `FichaDaEmpresa.tsx` — ficha da empresa na página do cliente (C2h): razão social, CNPJ com a dúvida anotada (`metadata.cnpj_duvida`), cidade e região, porte com fonte, ferramentas, concorrentes e fontes que o Vega relê; edita e salva na própria ficha, sem validação que bloqueie. Exporta `rascunhoDaFicha`, `camposDaFicha` e `nomeDaFonte` (testadas). A Carteira e o CRM filtram por cidade e ferramenta (`Seletor`, `opcoesDeFiltro`/`passaNoFiltro` em `api.ts`); o cartão e a gaveta do CRM mostram o ticket de referência (estimativa), quem decide e o atraso do próximo passo; a coluna soma o combinado e o potencial estimado.
- `RotinasDoVega.tsx` — rotinas agendadas no backend (`painel.vega_routines`): próxima e última execução, rodar agora, ligar/desligar.
- `Atividades.tsx` — linha do tempo e formulário de tarefa/nota/reunião/ligação; marca o que o Vega registrou.
- `Selos.tsx` — selos de temperatura, etapa e prioridade (um desenho para todas as telas).
- `Markdown.tsx` — markdown seguro (gera elementos React, sem HTML cru) do contexto, escopo e pesquisa.
- `api.ts` — busca, gravação, mapeadores puros e formatação (`formatarTicket`, `lerTicket`, `valorDoNegocio`, `textoDaCadencia`).
- `hooks.ts` — `useCarteira`, `useCliente`, `useCrm`, `useRotinas`, com atualização ao vivo pelos eventos `client` e `task`.
- `types.ts` — tipos e rótulos (`ETAPAS`, `TEMPERATURAS`, `NOME_DO_STATUS`, `NOME_DA_ATIVIDADE`).
- `clientes.module.css` — estilo da seção, só com tokens do contrato 09.
- `index.ts` — exporta as três telas para as páginas.

## Conexões
- Testes: `apps/painel/tests/unit/clientes.test.ts`.
- Ao vivo: `lib/stream-hub.ts` (evento `client`), `lib/use-live-stream.ts`.
- Vega: ferramentas em `services/agente/src/tools/clientes.ts`; guia `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9.
- Branches de front que acabam aqui: `feat/clientes-front-antigravity` (gráficos) e `feat/clientes-front-geradores` (ícones, vazios, marcas).
- `proposta/` — área Proposta do negócio (C4): campos por etapa, execuções principais, entradas (texto, voz, áudio, documento), geração pelo Vega e versões (ver `proposta/README.md`).
