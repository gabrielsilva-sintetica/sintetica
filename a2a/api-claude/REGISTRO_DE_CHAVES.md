# Registro de chaves e limites da API do Claude (os valores ficam no cofre do painel)

> Atualizado em 2026-10-28. Todo cadastro, criação, troca ou revogação de chave entra aqui, com data.

## Conta e organização
- Console: organização "Gabriel Silva's Individual Org" (organização individual do Gabriel, não uma organização da Sintetica; a identidade de login é a conta que o Gabriel usa para a API). **Crédito mensal:** US$ 100 (saldo em 2026-10-28 após testes: US$ 99,77). **Limite mensal da organização:** US$ 500 (acima do crédito: se o crédito acabar, as chamadas passam a falhar ou a cobrar conforme a configuração de cobrança; acompanhar).
- Observação: se um dia a API da Sintetica precisar ficar separada da conta pessoal do Gabriel, criar organização própria e migrar os workspaces e chaves.

## Workspaces
| Workspace | Criado | Limite mensal de gasto | Observação |
|---|---|---|---|
| Default | 2026-10-28 (padrão da organização) | herda os US$ 500 da organização | sem chaves |
| **Painel A2A** | 2026-10-28 | **US$ 20** (teste inicial pedido pelo Gabriel) | todo o tráfego do painel passa por aqui (cache é por workspace) |

## Chaves
| Nome | Workspace | Criada | Expira | Onde vive | Estado |
|---|---|---|---|---|---|
| `painel-dev` | Painel A2A | 2026-10-28 | 2026-11-27 | `C:\dev\Sintetica\.env.local` (ignorado pelo Git), variável `ANTHROPIC_API_KEY` | ativa. **O valor foi colado no chat pelo Gabriel**: considerada exposta; trocar quando quiser e, no mais tardar, na expiração |
| `painel-prod` | Painel A2A | **ainda não criada** | — | `fly secrets set ANTHROPIC_API_KEY=...` no app do painel | criar quando o app do painel no Fly existir |
- Federação de identidade (sem chave estática) não serve ao Fly hoje: o Console lista GCP, AWS, Azure e GitHub Actions. Por isso, chave de API.
- Lembrete de rotação: **2026-11-20** (antes da expiração de `painel-dev`).

## Para outros projetos
- Veluna e demais projetos: um **workspace próprio** cada um (limite e cache próprios) e chave própria. Ainda não criados.
