# Aviso do método nos MDs do repositório (01/11/2026)

- Script `scripts/avisos/espalhar_aviso.mjs` (MD próprio em `scripts/avisos/README.md`): insere/atualiza o bloco entre `<!-- aviso-do-metodo -->` e `<!-- /aviso-do-metodo -->` (texto de `docs/integracoes/aviso-do-metodo.txt`, linhas 1 a 3, 6a e 7, com links para `processo/08` e `09`); `--checar` lista MDs sem o aviso; `--listar` mostra os elegíveis.
- Elegíveis (246 na hora): um MD por pasta rastreada (README.md, senão `00_*`, senão cria README.md) + CLAUDE.md, README raiz, processo/00 e 04, a2a/00, template MD_EXECUCAO_BRANCH, ENV_E_CHAVES. Fora: `agentes/`, `services/`, `supabase/`, `.claude`, gerados, `res`/`wrapper` do Android.
- Aviso mudou? Edite o `.txt` e rode o script. Pasta nova? Rode o script (ele cria o README).
- CLAUDE.md ganhou o método em "Regras que valem sempre" com a frase do Gabriel. Nenhuma proibição nova (R13).
- Pendente fora desta frente: aviso no cache/BASE, Supabase, programas, Grok Bot, agentes do painel (outras sessões).
