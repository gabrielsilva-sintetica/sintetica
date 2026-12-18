# docs/arquitetura/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Decisões de arquitetura do painel A2A (ADRs), no formato curto: contexto, decisão, consequências. Cada ADR cabe em uma tela.

| ADR | Decisão | Origem no plano mestre | Estado |
|---|---|---|---|
| [001](ADR-001-monorepo-npm-e-cargo.md) | Monorepo com npm workspaces e cargo workspace | D1 | aceita |
| [002](ADR-002-json-schema-fonte-dos-formatos.md) | JSON Schema como fonte dos formatos; OpenAPI para a interface | D2 | adotada |
| [003](ADR-003-agente-roda-no-fly.md) | O agente é o Claude pela API da conta; o laço roda no Fly, em TypeScript, num app só | D3 | decidida |
| [004](ADR-004-grok-direto-no-supabase-por-funcoes.md) | Grok Bot direto no Supabase, por funções (RPC); porta secundária da API para os demais | D4 | decidida pelo Gabriel (2026-10-28) |
| [005](ADR-005-bff-navegador-so-fala-com-a-vercel.md) | BFF: o navegador só fala com a Vercel | D5 | adotada |
| [006](ADR-006-login-unico-e-sessao-por-cookie.md) | Login e senha únicos, sessão por cookie | D6 | aceita |
| [007](ADR-007-segredos-no-vault-e-nos-cofres-da-infra.md) | Segredos no Vault (integrações) e nos cofres da infra | D7 | aceita |
| [008](ADR-008-tempo-real-sse-e-polling-de-comandos.md) | Tempo real por SSE alimentado pelo Postgres; comandos por polling de função | D8 | adotada |

As decisões D9 (merge por onda, decidida pelo Gabriel), D10 (identificadores em inglês, interface e documentos em PT-BR) e D11 (nomes sem códigos internos de regra) são regras de processo e convenção. Estão no plano mestre (`painel/00_PLANO_MESTRE.md`, seção 3) e não têm ADR.

Mudar um contrato (`painel/contratos/`) é decisão do Gabriel e vira um ADR novo, numerado em seguida (009 em diante).

Conexões: contratos em `painel/contratos/`, variáveis em `docs/ambiente/ENV_E_CHAVES.md`, integrações em `docs/integracoes/`.
