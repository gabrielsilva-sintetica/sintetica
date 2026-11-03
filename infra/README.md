# infra/ — painel A2A no ar

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Backend do painel num app só do Fly (`sintetica-painel`, conta pessoal da Sintetica, região `gru`): a API Rust (porta 8080, pública) e o agente do chat (porta 8081, só dentro da máquina) na mesma imagem. A interface Next.js fica na Vercel (time Sintetica Solutions, projeto `sintetica-painel`).

| Arquivo | Para que serve |
|---|---|
| `Dockerfile` | imagem única: compila a API (Rust), compila o agente (Node) e junta os dois |
| `start.sh` | sobe os dois processos; se um cair, a máquina reinicia |
| `fly.toml` | app `sintetica-painel`, uma máquina sempre ligada, checagem de saúde em `/readyz` |
| `deploy.sh` | cria o app se faltar, importa os segredos do arquivo local e faz o deploy |
| `deploy-web.sh` | publica a interface na Vercel (perfil de login da Sintetica) |
| `atlas/Dockerfile`, `atlas/fly.toml` | o Atlas (camada 1): só o agente (`node dist/atlas/main.js`), app `sintetica-atlas`, máquina que dorme sem uso; deploy da raiz com `flyctl deploy --config infra/atlas/fly.toml --dockerfile infra/atlas/Dockerfile --remote-only --ha=false` |
| `../.dockerignore` | lista branca do que entra no contexto de build |

## Valores
Ficam em `~/.sintetica/painel-prod.env` (fora do Git). Nomes das variáveis: `docs/ambiente/ENV_E_CHAVES.md`.

## Deploy
```bash
bash infra/deploy.sh       # backend (Fly)
bash infra/deploy-web.sh   # interface (Vercel)
```
Criar ou trocar a senha do painel: `flyctl ssh console -a sintetica-painel -C "env PAINEL_SENHA=... criar-usuario <nome>"`.
Voltar a versão anterior: `flyctl releases -a sintetica-painel` e `flyctl deploy --image <imagem anterior>`.

## Conexões
Código dos serviços: `../services/painel-api`, `../services/agente`. Interface: `../apps/painel`. Registro de mudanças: `../docs/ambiente/MUDANCAS_INFRA.md`.
