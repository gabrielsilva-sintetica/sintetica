# agentes/painel — cópia versionada dos agentes cadastrados no painel
- `agentes.json`: slug, camada, tipo, nome e o bloco `metodo_do_leitor` de cada agente ativo de `painel.agents` (gerado por `node scripts/avisos/aplicar-aviso-nos-agentes.mjs --verificar`; só nomes e texto, nenhum valor de chave).
- Fonte do texto: `docs/integracoes/aviso-do-metodo.txt` (método em `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`).
- Conexões: banco do painel, pela VPS (ver `docs/ambiente/MAPA_DAS_CONEXOES.md`, seção Supabase).
