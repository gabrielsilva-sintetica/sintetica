# scripts/atlas

- `verificar.sh`: chama `POST /rotinas/verificar` do Atlas (Fly `sintetica-atlas`) a cada 5 minutos pelo timer `atlas-verificar.timer` na VPS (`services/executor-vps/deploy/`). Acorda a máquina do Atlas, que dorme sem tráfego (`auto_stop_machines`), para a verificação de créditos e a troca de conta rodarem sempre. Env: `ATLAS_MCP_URL` e `ATLAS_MCP_TOKEN` (de `~/.sintetica/painel-prod.env`; valores fora do Git). A limpeza diária das 23h50 é outro timer (`atlas-limpeza-diaria`, direto no banco).
