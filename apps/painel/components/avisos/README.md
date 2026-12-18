# `components/avisos/` — avisos do painel inteiro

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `AvisoDeAtualizacao.tsx` | faixa do VEGA Retro no topo de todas as telas (montada em `app/(painel)/layout.tsx`): `update_started` (atualização em andamento, trilho de luz), `update_done` (publicada: recarrega sozinha em 10 s, botão "Atualizar agora"; depois de recarregar, o mesmo aviso não volta), `update_failed` (vermelha). `mapearAvisos` e `avisoDaVez` são testados em `tests/unit/frota.test.tsx` |
| `aviso-de-atualizacao.module.css` | visual da faixa (identidade do contrato 09; movimento reduzido respeitado) |

## Conexões
Lê `GET /api/notices` (BFF → `GET /v1/painel/notices`, função `painel.list_system_notices`) e o evento `notice` do canal ao vivo (`lib/stream-hub.ts`). Quem cria os avisos: o VEGA Retro (`a2a aviso …`) e o Vega (`avisar_painel`).
