# Sintetica — painel A2A

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Repositório da estrutura multi-agêntica da Sintetica Solutions: o **painel de controle** (conversa em linguagem natural, tarefas ao vivo, agentes), o contexto da empresa e o método de trabalho. Dono: Gabriel Silva. Sócio: Bruno Sabino.

**Agentes: comecem por `CLAUDE.md`.** Ele aponta a ordem de leitura e as regras que valem sempre.

## Mapa
| Pasta | O que é | Estado |
|---|---|---|
| `painel/` | plano mestre, contratos e um prompt por branch | existe |
| `a2a/`, `contexto/`, `processo/`, `continuidade/` | conceito, empresa e clientes, regras de execução, memórias | existe |
| `docs/` | ambiente (variáveis e infra), ADRs, diário, integrações | existe (`docs/README.md`) |
| `packages/contracts/` | schemas, tipos, validadores e fixtures dos contratos | existe (`packages/contracts/README.md`) |
| `apps/painel/`, `packages/ui/` | interface Next.js e sistema de design | criado por outras branches |
| `services/painel-api/`, `crates/` | API em Rust e domínio puro | criado por outras branches |
| `services/agente/` | laço do chat com a API do Claude (TypeScript) | criado por outra branch |
| `supabase/` | migrations e testes do banco | criado por outra branch |
| `agentes/` | kits do Grok Bot, Colab e Cursor | criado por outras branches |
| `infra/` | deploy (Fly e Vercel) | criado por outra branch |

As pastas "criadas por outras branches" já estão listadas nos manifestos da raiz. O `npm install` aceita workspace ausente; o `cargo` na raiz reclama de membro ausente (`crates/*` e `services/painel-api`) até o merge da onda A. Cada pasta criada traz o próprio `README.md`.

## Comandos
Pré-requisitos: Node 24 e Rust 1.98.0 (`rust-toolchain.toml`).

```bash
npm install                          # instala os workspaces
npm run contracts:test               # testa o pacote de contratos
npm run contracts:sync               # recopia os schemas de painel/contratos
npm run typecheck                    # tipos de todos os workspaces (fim da branch)
cargo test --workspace               # Rust (depois do merge da onda A)
```

## Regras que valem sempre
- Os contratos de `painel/contratos/` são a verdade; mudar um é decisão do Gabriel.
- **Acessos e segredos** no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`; os nomes das variáveis em `docs/ambiente/ENV_E_CHAVES.md`.
- Cada branch trabalha só nas próprias pastas, em um worktree; a `main` só recebe o merge.
- Identificadores, rotas e JSON em inglês (snake_case); interface e documentos em PT-BR.
- Texto completo das regras: `processo/` e `painel/branches/_REGRAS_COMUNS.md`.

## Infraestrutura
Contas, projetos e ferramentas: `docs/ambiente/INFRAESTRUTURA.md`. Decisões de arquitetura: `docs/arquitetura/`.
