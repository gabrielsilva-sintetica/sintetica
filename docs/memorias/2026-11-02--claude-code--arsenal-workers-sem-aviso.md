# Arsenal dos Workers quebrado pelo aviso do método (02/11/2026)

**O que aconteceu:** o script `scripts/avisos/aplicar-aviso-nos-agentes.mjs` gravava o bloco `[[METODO-DO-LEITOR]]` em `painel.manual_de_bordo.narrativa`, que é o texto da ficha na tela (Arsenal dos Workers e das VMs, Manual de Bordo). As 34 fichas ficaram com o aviso inteiro e a página desmontou.

**Correção:** o bloco foi removido das 34 linhas no banco (cópia antes em `painel._bkp_manual_narrativa_20261102`) e o script deixou de gravar nessa tabela (commit `2e333637` na main). O aviso continua nos agentes (`agents.metadata.metodo_do_leitor`) e na memória.

**Conferido:** consulta ao banco (0 fichas com aviso) e a página /workers publicada (texto sem o aviso).

**Lição:** antes de gravar texto novo numa coluna, ver onde ela é exibida (ligado a [[feedback-nunca-afirmar-sem-testar]]).
