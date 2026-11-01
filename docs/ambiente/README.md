# docs/ambiente/

Onde o painel roda, com que contas e com quais variáveis. **Só nomes; valor de segredo nunca.**

| Arquivo | O que tem | Conecta com |
|---|---|---|
| `ENV_E_CHAVES.md` | tabela viva das variáveis e chaves (nome, onde vive, quem lê, quando foi trocada) | `painel/contratos/08_seguranca_acesso_e_segredos.md` (fonte), todo código que lê variável |
| `INFRAESTRUTURA.md` | contas, projetos, ferramentas locais e acessos; como não errar de conta | `ENV_E_CHAVES.md`, `docs/integracoes/`, `docs/arquitetura/` (ADR-007) |
| `MUDANCAS_INFRA.md` | registro de toda mudança de servidor, banco, variável, deploy ou DNS | commit e push na hora; A2 e C1 escrevem nas próprias seções |
| `MAPA_DAS_CONEXOES.md` | **fonte única e viva** de cada conexão: o que é, como falar, variáveis, cofre, checagem, quem usa, se cair; desenho de como as peças se ligam | BASE do Vega, Spider, Distilla, `a2a conexoes mapa`, teste `services/agente/test/mapa-das-conexoes.test.ts` |

Regra: variável nova entra em `ENV_E_CHAVES.md` no mesmo tópico do código que a lê; mudança remota entra em `MUDANCAS_INFRA.md` e sobe com commit e push imediatos.
