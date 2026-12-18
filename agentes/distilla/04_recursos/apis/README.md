# 04_recursos/apis/ — APIs abertas úteis para o agente

> Sobe para: [índice geral](../../README.md).

APIs que um agente de otimização de front-end pode consultar para decidir com dado (suporte de navegador, versão de
pacote, licença, métrica de campo). **Quem atualiza:** o orquestrador. **Formato:** tabela-resumo + uma seção por API
com endpoint, autenticação, limite, exemplo `curl` e o doc que usou. Segredos sempre por variável de ambiente.

| API | Autenticação | Limite | Para quê | Usada em |
|---|---|---|---|---|
| webstatus.dev | nenhuma | não documentado [NÃO CONFIRMADO]; use pausa | status Baseline de um recurso web | docs 10 §9, 13, 20, 21 §2 |
| Registro do npm | nenhuma | generoso [NÃO CONFIRMADO] | versões e datas, licença, dependências | METODO §10; docs 19, 22, 23 |
| GitHub REST | token do `gh` (opcional para público) | 60/h sem token; 5.000/h com token [LIDO docs GitHub] | licença, estrelas, último push, arquivado, releases | METODO §19; docs 17, 20, 22, 23 |
| crates.io | nenhuma (pede `User-Agent`) | 1 pedido/s [LIDO política do crates.io] | versão e licença de crates Rust | docs 22, 23 |
| PageSpeed Insights / CrUX | chave do Google Cloud | cota da chave | Lighthouse remoto e dados de campo (p75) | **não usada ainda** (sem chave); o `lighthouse_audit` do chrome-devtools-mcp cobre o laboratório |
| YouTube (transcrição via `youtube-transcript-api`) | nenhuma | **bloqueia por IP** depois de poucos pedidos | ler legenda de vídeo (nunca salvar) | docs 18, 21, 24; METODO §7 |
| Registry do shadcn | nenhuma (itens pagos: 401) | — | diretório de registries e itens | doc 16 §1.7, doc 17 §4 |

## webstatus.dev
- **Endpoint:** `https://api.webstatus.dev/v1/features/<id>` (ex.: `popover`, `dialog`, `container-queries`, `has`).
- **Resposta:** `baseline.status` (`widely`, `newly`, `limited`), datas `low_date`/`high_date`, versões por navegador.
```bash
curl -s https://api.webstatus.dev/v1/features/popover | python -I -m json.tool
```
- Busca: `https://api.webstatus.dev/v1/features?q=<termo>`. Uso real: 34 recursos reconferidos no doc 21 §2.

## Registro do npm
```bash
curl -s https://registry.npmjs.org/<pacote> | python -I -c "import json,sys; d=json.load(sys.stdin); print(d['dist-tags'], d.get('license'))"
npm view <pacote> time --json     # mesmo dado pelo CLI
```
- Downloads por semana: `https://api.npmjs.org/downloads/point/last-week/<pacote>` (sinal de adoção melhor que estrelas, METODO §5).

## GitHub REST
```bash
GH_PAGER= gh api repos/<dono>/<repo> --jq '.license.spdx_id, .stargazers_count, .pushed_at, .archived'
GH_PAGER= gh api repos/<dono>/<repo>/releases/latest --jq '.tag_name, .published_at'
```
- `license: null` = repositório sem licença declarada (todos os direitos reservados): só estudo.

## crates.io
```bash
curl -s -A "aprendizado-frontend (estudo)" https://crates.io/api/v1/crates/webauthn-rs | python -I -c "import json,sys; c=json.load(sys.stdin)['crate']; print(c['max_stable_version'], c['updated_at'])"
```

## PageSpeed Insights / CrUX (quando houver chave)
```bash
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<url>&strategy=mobile&key=$PSI_KEY"
curl -s -X POST "https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=$CRUX_KEY" -d '{"origin":"https://<site>"}'
```
- A chave fica em variável de ambiente; nunca no repositório. [NÃO TESTADO nesta base.]
