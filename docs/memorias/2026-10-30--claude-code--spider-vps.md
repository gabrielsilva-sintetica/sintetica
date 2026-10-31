# Spider na VPS (aplicação 24 h) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code ("Spider: identidade visual", trabalho novo SPV) · **Projeto/branch:** `claude/spider-arte-855a66`, mesclada na main

## 1. Estado em uma tela
Spider **homologado** (ficha do Manual de Bordo, produção). Aplicação `services/spider/` pronta e testada (17 testes, ronda real em modo seco ok): sondas dos serviços e da máquina (60 s), ronda de logs (5 min) com os analisadores (log ausente, erro repetido, execuções falhando e limite de conta, fluxo sequencial, latência de cauda, pedido repetido, regra sem origem), pedido de logs aos Diretores (`talk_to_agent`, `author: spider`), revisão diária com o agente de API Claude (conversa "Spider: ..." pela painel-api). Instalação na VPS: `services/spider/deploy/instalar-vps.sh` (systemd) ou Docker. **Não está rodando na VPS e a migration `340000` e o deploy da rota `spider/conversa` NÃO foram aplicados em produção**: o modo automático negou os dois ("Production Deploy"). Código, migration e testes (bateria SQL local inteira) estão na main.

## 2. Decisões e o porquê
- Pedido do Gabriel (30/10): Spider rodando o tempo inteiro, lendo e pedindo logs, conferindo eficiência, fluxo, regras erradas, processos e debugging por máquina interna, com a VPS da Hostinger e o agente de API Claude.
- **Não duplicar o chat do Método:** o ciclo de 15 min na painel-api (`spider.rs`, `spider_ciclo`, `spider_casos`) já conserta estado preso por código e abre a conversa de IA quando um caso repete. A aplicação da VPS alimenta os mesmos casos (`spider_achar`, só aviso e alerta) e acrescenta logs, pedido de logs, sondas, fluxo e revisão diária.
- **IA = agente de API Claude da plataforma (Vega vestido):** sem system nem modelo próprios, persona e dados na mensagem (mesma BASE, cache quente). A aplicação não chama a Anthropic direto.
- Regras suspeitas (R13) só são apontadas ao Gabriel; os números de ritmo (3 pedidos por ronda, 120 min por agente, 5 min de ronda) são padrões em variável, não travas.
- Dados só por função SQL: `service_role` não lê tabela direto (42501), por isso `spider_logs`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Número de migration colide entre chats: olhar `supabase migration list --db-url "$PAINEL_DATABASE_URL"` antes de numerar (a 330000 já era do Método; a minha ficou 340000).
- `supabase db push --dry-run` mostra o que subiria; o modo automático nega o push de verdade e o `infra/deploy.sh` (R7: avisar com o comando pronto).
- `node --test` sem argumento (Node 24 não aceita `--test pasta/`). Heredoc grande no Bash falha com aspas: usar a ferramenta de escrita.
- A máquina do Gabriel está com o disco em 92% (a sonda de recursos do Spider apontou).
- Contas e variáveis (só nomes): `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `PAINEL_INTERNAL_KEY`, `PAINEL_API_URL`, `PAINEL_DATABASE_URL` (só para migration).

## 4. Como continuar (próximos passos exatos)
1. Com o OK do Gabriel: `set -a; source ~/.sintetica/painel-prod.env; set +a; supabase db push --db-url "$PAINEL_DATABASE_URL"` (só a `340000` pendente).
2. Com o OK: `git fetch origin && git merge origin/main && bash infra/deploy.sh` (rota `POST /v1/interno/spider/conversa`).
3. VPS: o Gabriel passa IP/SSH; `scp -r services/spider root@IP:/root/spider`, `bash deploy/instalar-vps.sh`, preencher `/etc/spider/spider.env`, rodar o script de novo; conferir `journalctl -u spider -f` e a linha "Aplicação na VPS: última ronda..." na janela da teia.
4. Depois de ver os primeiros dossiês reais: ajustar limiares (`silencioMin`, mínimos de `n`) e acrescentar checagens em `services/spider/checagens/` e linhas no TREINAMENTO.

## 5. Pendências e riscos
- Migration e rota não aplicadas; VPS sem instalação (falta acesso). Até lá a janela da teia diz "Aplicação na VPS: ainda não rodou".
- Os analisadores nunca rodaram sobre dado real de produção (só fixtures e Postgres local): os limiares são estimativas.

## 6. Ligações
`docs/diario/execucoes/SPV-spider-vps--MD_EXECUCAO.md`, `services/spider/README.md`, `docs/integracoes/spider.md` §11, [[2026-10-30--claude-code--spider-arte]], [[2026-10-30--claude-code--metodo-de-eficiencia-e-spider]].
