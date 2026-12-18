# docs/ambiente/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Onde o painel roda, com que contas e com quais variáveis. **Só nomes; valor de segredo nunca.**

| Arquivo | O que tem | Conecta com |
|---|---|---|
| `ENV_E_CHAVES.md` | tabela viva das variáveis e chaves (nome, onde vive, quem lê, quando foi trocada) | `painel/contratos/08_seguranca_acesso_e_segredos.md` (fonte), todo código que lê variável |
| `INFRAESTRUTURA.md` | contas, projetos, ferramentas locais e acessos; como não errar de conta | `ENV_E_CHAVES.md`, `docs/integracoes/`, `docs/arquitetura/` (ADR-007) |
| `MUDANCAS_INFRA.md` | registro de toda mudança de servidor, banco, variável, deploy ou DNS | commit e push na hora; A2 e C1 escrevem nas próprias seções |
| `MAPA_DAS_CONEXOES.md` | **fonte única e viva** de cada conexão: o que é, como falar, variáveis, cofre, checagem, quem usa, se cair; desenho de como as peças se ligam | BASE do Vega, Spider, Distilla, `a2a conexoes mapa`, teste `services/agente/test/mapa-das-conexoes.test.ts` |

Regra: variável nova entra em `ENV_E_CHAVES.md` no mesmo tópico do código que a lê; mudança remota entra em `MUDANCAS_INFRA.md` e sobe com commit e push imediatos.
