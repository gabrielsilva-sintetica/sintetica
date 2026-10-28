# ADR-007 — Segredos de integração no Vault do Supabase; os da infraestrutura nos cofres de cada serviço

**Status:** aceita (o Gabriel quer as chaves no Supabase; o Vault as mantém cifradas). **Data:** 2026-10-28. **Origem:** D7 e contrato de segurança, seção 3.

## Contexto
O painel guarda dois tipos de segredo: os de **integração** (Sim Studio, Cursor, Colab, Resend etc., que o usuário cadastra) e os de **infraestrutura** (banco, chave interna, sessão, deploy).

## Decisão
- **Integrações:** no **Vault do Supabase**. `connections.secret_name` guarda só o nome; o valor é lido apenas pelo `painel-api`, na hora do uso.
- **Infraestrutura:** `fly secrets` (API e agente), env sensível da Vercel (BFF), cofre de quem faz deploy (`SUPABASE_ACCESS_TOKEN`, `FLY_API_TOKEN`).
- **Inventário só de nomes** em `docs/ambiente/ENV_E_CHAVES.md`: nome, onde vive, quem lê, quando foi trocado. Valor nunca em MD, log, packet, evento, commit, URL ou chat.
- Troca de `PAINEL_INTERNAL_KEY` e das chaves do BFF acontece nos dois lados ao mesmo tempo.

## Consequências
- Quem lê o banco não lê o segredo: o valor sai do Vault só dentro da API.
- Criar ou trocar variável exige linha em `MUDANCAS_INFRA.md` e commit com push na hora.
- Antes de fechar qualquer branch roda a busca de segredos do contrato de segurança (seção 4, regra 1), sem achados.
- A chave `painel-dev` da Anthropic deve ser trocada até 2026-11-20; a `painel-prod` nasce com o app do Fly.
