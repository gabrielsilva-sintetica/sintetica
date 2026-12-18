# features/clientes/proposta/ — área Proposta do negócio do CRM (C4)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que faz |
|---|---|
| `AreaDaProposta.tsx` | Seção na gaveta do negócio (`NegocioSheet`): fase pela etapa (briefing, proposta, contrato, encerrada), dados do cadastro, execuções principais do escopo, campos do método, entradas extras (texto, ditado, arquivo de áudio transcrito, documento), botão de gerar e o histórico de versões com os links do Drive. Atualiza ao vivo pelo evento `client`. |
| `campos.ts` | Tipos, mapa de campos por fase, leitura e gravação das execuções e as chamadas `GET/PATCH /crm/deals/{id}/proposal` e `POST …/generate`. |
| `proposta.module.css` | Estilo da área (tokens do painel; o resto vem de `clientes.module.css`). |

Ligações: API em `services/painel-api/src/rotas/propostas.rs`, banco na migration `20261030261000_painel_crm_propostas.sql`, ferramentas do Vega em `services/agente/src/tools/propostas.ts`, método em `docs/comercial/propostas-e-contratos.md`. Voz: `lib/use-ditado.ts` (`useDitado`, `transcreverGravacao`); documento: `features/chat/lib/anexos.ts` (`subirAnexo`). Teste: `tests/unit/proposta-do-crm.test.ts`.
