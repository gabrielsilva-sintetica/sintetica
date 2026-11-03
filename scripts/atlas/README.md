# scripts/atlas

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

- `verificar.sh`: chama `POST /rotinas/verificar` do Atlas (Fly `sintetica-atlas`) a cada 5 minutos pelo timer `atlas-verificar.timer` na VPS (`services/executor-vps/deploy/`). Acorda a máquina do Atlas, que dorme sem tráfego (`auto_stop_machines`), para a verificação de créditos e a troca de conta rodarem sempre. Env: `ATLAS_MCP_URL` e `ATLAS_MCP_TOKEN` (de `~/.sintetica/painel-prod.env`; valores fora do Git). A limpeza diária das 23h50 é outro timer (`atlas-limpeza-diaria`, direto no banco).
