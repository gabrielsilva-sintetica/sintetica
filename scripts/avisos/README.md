# scripts/avisos

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Espalha o aviso do método do Gabriel (texto canônico em `docs/integracoes/aviso-do-metodo.txt`, fonte `processo/08`) no MD de cada pasta e nos MDs de entrada.

Arquivos desta pasta (R3):
- `espalhar_aviso.mjs` — sem argumento insere/atualiza o bloco entre `<!-- aviso-do-metodo -->` e `<!-- /aviso-do-metodo -->` (idempotente) e cria README.md em pasta sem MD; `--checar` lista os MDs sem o aviso em dia (sai com 1 se faltar); `--listar` mostra os MDs elegíveis.

Elegíveis: um MD por pasta rastreada pelo Git (README.md, senão o `00_*`, senão cria README.md) + CLAUDE.md, README da raiz, índice e ritual do processo, a2a/00, template do MD de execução e ENV_E_CHAVES. Ficam de fora `agentes/`, `services/`, `supabase/`, `.claude`, pastas geradas e `res`/`wrapper` do Android.

Quando o aviso mudar: editar `aviso-do-metodo.txt` e rodar `node scripts/avisos/espalhar_aviso.mjs`. Conexões: nenhuma.

Agentes do painel (banco):
- `aplicar-aviso-nos-agentes.mjs [--aplicar|--verificar]`: grava o aviso do método do leitor em `painel.agents` (`metadata.metodo_do_leitor`), `painel.manual_de_bordo` (bloco `[[METODO-DO-LEITOR]]` ao fim da narrativa) e `painel.memoria` (entrada fixa `fonte=metodo` por projeto × vega/distilla, sem embedding: busca por palavras). Idempotente. Fala com o banco por ssh na VPS (`PAINEL_DATABASE_URL` do `~/.sintetica/vps-db-direta.env`, nunca impresso) e regrava `agentes/painel/agentes.json`.
- `provar-com-turno-do-vega.mjs "pergunta" ...`: turnos reais do Vega no agente da VPS (porta local 8081); rodar na VPS.
- Conexões: VPS (`ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`), Supabase. Fonte: `docs/integracoes/aviso-do-metodo.txt`.
