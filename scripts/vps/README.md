# scripts/vps — batimento da VPS no painel

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Pedido do Gabriel (02/11): "TUDO precisa ser trackeado sempre". A VPS, os serviços e os timers dela e o Atlas estão em `painel.agents` (migration `20261102211000_painel_vps_no_painel.sql`), e este batimento mantém o estado deles por código, sem IA.

| Arquivo | Para quê |
|---|---|
| `batimento-da-vps.sh` | lê no banco as unidades acompanhadas (`metadata.unidade`, `escopo`, `tipo`), pergunta o estado ao systemd e chama `painel.vps_batimento`: serviço ativo = online, timer com a última execução boa = idle, falha = error; leva carga, memória e disco da máquina. `--mostrar` imprime o que manda |
| `deploy/batimento-da-vps.service`, `deploy/batimento-da-vps.timer` | unidades do usuário na VPS (a cada 2 min). Instalar: copiar para `~/.config/systemd/user/`, `systemctl --user daemon-reload`, `systemctl --user enable --now batimento-da-vps.timer` |

Serviço ou timer novo na VPS: uma linha em `painel.agents` com `metadata.unidade` (e `escopo` `system` quando for do sistema) e ele entra no batimento sem mexer no script. Onde o uso de cada um aparece em `llm_usage` fica em `metadata.uso`.

## Conexões
- Banco: `~/.sintetica/vps-db-direta.env` (`PAINEL_DATABASE_URL`), `psql` e `jq` da VPS.
- Função: `painel.vps_batimento(jsonb)`. O Atlas (Fly) entra pelo último uso dele em `llm_usage` (`atlas:%` ou conversa "Atlas: …"), sem acordar a máquina.
