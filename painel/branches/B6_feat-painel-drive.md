# B6 — feat/painel-drive

```
ID: B6            Onda: B            Ferramenta: **Antigravity** (integração com o Drive em Rust)
Branch: feat/painel-drive    Slug: painel-drive    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: nada de código; autorização do Gabriel no Google      Libera: mídia pesada fora do Git
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Conectar o Google Drive ao painel **só para arquivos grandes quando houver necessidade** (não é armazenamento de dados): um crate Rust que lista, busca, envia (retomável) e baixa arquivos, e gera os índices em MD que ficam no Git.

## Pendência do Gabriel (primeiro passo; sem ela nada além do código avança)
Autenticar a conta Google do Drive (a mesma já conectada). Você precisa de: projeto na nuvem do Google com a API do Drive, tela de consentimento e credencial OAuth do tipo aplicativo instalado; **peça ao Gabriel que faça o login/consentimento no navegador** e guarde o refresh token direto em `.env.local` (nunca no chat). Criar a pasta do painel (sugestão: `SINTETICA SOLUTIONS › painel-a2a`) só depois do OK dele.

## Ler (exatamente)
- `painel/contratos/06` (rotas de Drive), `08` (§3, variáveis `GOOGLE_DRIVE_*`)
- `a2a/referencia/05_limites_custos_processamento_armazenamento.md` (Drive e `--tpslimit`)
- Somente leitura: `C:\dev\aprendizado_frontend\DRIVE.md` (como o Drive foi organizado e as regras de peso)

## Touch
`crates/conector-drive/**` · `docs/integracoes/drive.md`.
## Do not touch
`services/painel-api` (a rota é ligada no merge, não aqui), `apps/`, raiz.

## Invariantes
- Fala com a **API REST do Google Drive v3** direto (sem depender de binário externo no Fly). Segredos só por variáveis de ambiente.
- Respeita limites (≈ 8–10 requisições por segundo, recuo exponencial com jitter); envio retomável para arquivos grandes; nenhum arquivo completo na memória.
- O painel **não** guarda mídia: guarda ID e link do Drive. Regra do Git × Drive: Git = texto; Drive = peso (> 5 MB, binário, captura, originais 4K).

## Tópicos
- **T1** Autenticação OAuth (refresh token → access token com cache) e cliente base com recuo.
- **T2** Operações: criar pasta, listar/buscar por pasta e nome, metadados, envio retomável, download em fluxo, mover e renomear; tipos de erro claros.
- **T3** Gerador de índice: escreve/atualiza `INDICE.md` de uma pasta (nome, ID, tamanho, data, link) para versionar no Git.
- **T4** Binário de exemplo `drive-cli` (listar, enviar, baixar, indexar) e testes (servidor falso para a API; teste real numa pasta de teste, depois da autorização).
- **T5** `docs/integracoes/drive.md` (como obter credencial, variáveis, limites, como a `painel-api` vai usar).

## Aceite
| id | verificação |
|---|---|
| B6-1 | Testes com servidor falso passam: autenticação renovada, 429 com recuo, envio retomável após queda (comando) |
| B6-2 | `drive-cli indexar` gera `INDICE.md` correto de uma pasta de teste (arquivo) |
| B6-3 (humano) | Envio e download reais de um arquivo > 20 MB com hash igual nos dois lados |
| B6-4 | Nenhum arquivo de credencial no Git; `grep` de segredos sem achados |
