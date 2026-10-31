# docs/

Documentação viva do painel A2A.

| Pasta | O que tem | MD |
|---|---|---|
| `ambiente/` | variáveis e chaves (só nomes), infraestrutura, registro de mudanças | `ambiente/README.md` |
| `arquitetura/` | ADRs 001 a 008 | `arquitetura/README.md` |
| `comercial/` | método de propostas e contratos, inventário e gerador dos modelos | `comercial/README.md` |
| `diario/` | MDs de execução por branch | `diario/README.md` |
| `integracoes/` | um MD por conexão externa | `integracoes/README.md` |

Outros lugares do repositório: `painel/` (plano mestre, contratos e prompts por branch), `a2a/` (conceito), `contexto/` (empresa e clientes), `processo/` (regras de execução), `continuidade/`.

Regras desta pasta: PT-BR; nenhum valor de segredo; toda pasta tem um MD de arquivos e conexões; variável nova entra em `ambiente/ENV_E_CHAVES.md` no mesmo tópico do código que a lê.
