# infra/atlas

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Arquivos desta pasta (R3):

- `Dockerfile`: imagem do Atlas, só o agente (`services/agente`, `node dist/atlas/main.js`), com a BASE do Vega congelada e a BASE enxuta do Atlas (`base/ATLAS_BASE.txt`) montada no build
- `fly.toml`: app `sintetica-atlas` (org `personal`, `gru`), uma máquina que dorme sem uso; `AGENTE_BASE_FILE` aponta a BASE do Atlas

Deploy da raiz: `flyctl deploy --config infra/atlas/fly.toml --dockerfile infra/atlas/Dockerfile --remote-only --ha=false`. Conexões: `docs/ambiente/MAPA_DAS_CONEXOES.md` § `atlas-mcp`; código em `services/agente/src/atlas/`; identidade em `docs/integracoes/atlas.md`.

## Acordar o Atlas (rotinas de troca de contas e registro)
No Fly o Atlas dorme sem uso (decisão do Gabriel, 03/11: fica ligado só na VPS; no Fly liga quando é acionado). As rotinas (`services/agente/src/atlas/rotinas.ts`) rodam 20 s depois de a máquina subir e a cada 5 min enquanto ela estiver acordada. Por isso **toda execução de qualquer agente precisa acordar o Atlas**: `GET https://sintetica-atlas.fly.dev/healthz` (sem credencial, só acorda e dispara a verificação de contas no boot) ou, para verificar na hora, `POST /rotinas/verificar` com o bearer `ATLAS_MCP_TOKEN`. `GET /rotinas/estado` mostra o registro.

