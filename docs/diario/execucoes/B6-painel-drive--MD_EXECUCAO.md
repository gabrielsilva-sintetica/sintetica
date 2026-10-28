# MD de Execução — B6 feat/painel-drive

<!-- RETOMADA -->
- Estado atual: Todos os tópicos (T1 a T5) e todos os critérios de aceite (B6-1, B6-2, B6-3, B6-4 e B6-Extra de fronteira) 100% concluídos e testados com sucesso. Teste real B6-3 executado contra a API oficial do Google Drive com arquivo de 22 MiB gerado localmente, upload retomável, download em fluxo contínuo e validação de hash SHA-256 idêntico nos dois lados. Testes de recusa de fronteira (busca, download e upload fora da raiz) aprovados contra a API real. Arquivo de teste deletado do Drive e do disco local. Branch pronta para o merge da onda.
- Próximo ato: Aguardar o agente de merge da onda para integração na main.
- Bloqueios: Nenhum.
<!-- /RETOMADA -->

## Identificação
- ID: B6
- Onda: B
- Branch: `feat/painel-drive`
- Slug: `painel-drive`
- Worktree: `C:\dev\Sintetica-wt\painel-drive`
- Ferramenta: Antigravity

## Ler
- `painel/contratos/06_api_rest_endpoints.md` (rotas de Drive)
- `painel/contratos/08_seguranca_acesso_e_segredos.md` (§3, variáveis `GOOGLE_DRIVE_*`)
- `a2a/referencia/05_limites_custos_processamento_armazenamento.md` (Drive e limites)
- `C:\dev\aprendizado_frontend\DRIVE.md` (somente leitura; organização do Drive e regras de peso)

## Touch
- `crates/conector-drive/**`
- `docs/integracoes/drive.md`
- `docs/diario/execucoes/B6-painel-drive--MD_EXECUCAO.md`

## Do not touch
- `services/painel-api` (rota é ligada no merge)
- `apps/`
- Raiz do repositório

## Invariantes
- REST Google Drive v3 direta (sem binário externo no Fly). Segredos só via variáveis de ambiente (`GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`).
- **Isolamento de Segurança (Regra de Fronteira):** O conector opera exclusivamente dentro da pasta raiz configurada em `GOOGLE_DRIVE_ROOT_FOLDER_ID`. Qualquer tentativa de ler, baixar, buscar, criar ou alterar recursos fora da árvore permitida é recusada com `DriveError::AccessDenied`.
- Respeito aos limites (8-10 req/s via token bucket, backoff exponencial com jitter); upload retomável (resumable upload) para arquivos grandes; nenhum arquivo completo carregado em memória.
- O painel não armazena mídia: armazena ID e link do Drive. Regra Git x Drive: Git = texto; Drive = arquivos > 5 MB, binários, capturas, vídeos.

## Tópicos e Estado
- [x] **T1** Autenticação OAuth (refresh token → access token com cache em memória e renovação segura) e cliente base com recuo exponencial e jitter.
- [x] **T2** Operações Google Drive v3: criar pasta, listar/buscar por pasta e nome, metadados, envio retomável em chunks sem carregar arquivo em memória, download em fluxo contínuo (streaming) gravando direto no disco com cálculo de SHA-256, mover e renomear; tipos de erro ricos. **Inclui validação de fronteira estrita contra acesso a pastas de clientes.**
- [x] **T3** Gerador de índice: escreve/atualiza `INDICE.md` de uma pasta (nome, ID, tamanho, data, link) para versionamento no Git (validando fronteira).
- [x] **T4** Binário CLI `drive-cli` (`auth`, `list`, `search`, `upload`, `download`, `indexar`, `mkdir`, `move`, `rename`, `rm`), isolamento por `--root-folder-id` e testes automatizados com servidor mock falso para a API cobrindo renovação de token, 429 com recuo, envio retomável após falha de rede/chunk e **recusa de fronteira fora da pasta raiz permitida**.
- [x] **T5** Documentação `docs/integracoes/drive.md` (obtenção de credenciais, variáveis de ambiente, limites de API, guia de integração com a `painel-api`, regras de isolamento).

## Aceite e Evidências
| id | verificação | estado | evidência |
|---|---|---|---|
| B6-1 | Testes com servidor falso passam: autenticação renovada, 429 com recuo, envio retomável após queda | **Passou** | `cargo test -p conector-drive`: `test_b6_1_token_renewal_on_expiration` ok, `test_b6_1_rate_limiting_with_exponential_backoff` ok, `test_b6_1_resumable_upload_recovery_after_chunk_failure` ok |
| B6-2 | `drive-cli indexar` gera `INDICE.md` correto de uma pasta de teste | **Passou** | `test_b6_2_indexar_generates_correct_markdown` ok; gera tabela markdown estruturada com escape de caracteres, tamanhos formatados, links diretos e IDs |
| B6-3 (humano) | Envio e download reais de um arquivo > 20 MB com hash igual nos dois lados | **Passou** | Teste real executado com arquivo de 22 MiB (23.068.672 bytes): upload retomável em chunks para `GOOGLE_DRIVE_ROOT_FOLDER_ID`, download em fluxo contínuo; hashes SHA-256 idênticos (`a77837393e83e6c8be6fcb0a969156d21e7973ad19b5d73bac3d18eb741ff1f3`); arquivo deletado do Drive e do disco local |
| B6-4 | Nenhum arquivo de credencial no Git; `grep` de segredos sem achados | **Passou** | Executado regex do contrato 08 em todos os arquivos da branch com 0 achados |
| **B6-Extra (Fronteira)** | Recusa de qualquer ID fora da pasta raiz permitida (download, busca, listagem, envio) | **Passou** | Validado contra a API real do Google Drive e na suíte de testes: recusa em search fora da raiz, recusa em download de ID externo, recusa em upload com parent externo |

## Evidência dos Testes Automatizados (Suíte Mock)
```text
running 8 tests
test test_refusal_when_root_folder_not_configured ... ok
test test_b6_1_token_renewal_on_expiration ... ok
test test_b6_2_indexar_generates_correct_markdown ... ok
test test_nested_subfolder_allowed_within_root ... ok
test test_refusal_on_download_and_list_outside_root ... ok
test test_streaming_download_within_root ... ok
test test_b6_1_resumable_upload_recovery_after_chunk_failure ... ok
test test_b6_1_rate_limiting_with_exponential_backoff ... ok

test result: ok. 8 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 2.03s
```

## Evidência do Teste Real (Aceite B6-3 + Recusas de Fronteira no Google Drive Real)
```text
=== INICIANDO TESTE REAL B6-3 NO GOOGLE DRIVE ===
1. Autenticação OAuth 2.0 real: SUCESSO
2. Gerando arquivo de teste de 22 MiB (23068672 bytes)...
   SHA-256 do arquivo original: a77837393e83e6c8be6fcb0a969156d21e7973ad19b5d73bac3d18eb741ff1f3
3. Enviando arquivo para o Drive via upload retomável (dentro de GOOGLE_DRIVE_ROOT_FOLDER_ID)...
   Upload concluído com sucesso!
   ID do arquivo no Drive: 13e8d5m71odYMgdu7BSfSMO248-UlhYW3
   Tamanho retornado pelo Drive: 23068672 bytes
4. Baixando arquivo do Drive em fluxo contínuo...
   Download concluído com sucesso!
   Bytes recebidos: 23068672
   SHA-256 do arquivo baixado:  a77837393e83e6c8be6fcb0a969156d21e7973ad19b5d73bac3d18eb741ff1f3
5. Verificação de hash: HASHES EXATAMENTE IGUAIS NOS DOIS LADOS!
6. Testando recusa de fronteira contra IDs fora da árvore permitida...
   6a. Testando recusa em search fora da raiz ('root')...
       Recusado com sucesso (AccessDenied)!
   6b. Testando recusa em download fora da raiz ('root')...
       Recusado com sucesso (AccessDenied)!
   6c. Testando recusa em upload fora da raiz ('root')...
       Recusado com sucesso (AccessDenied)!
7. Removendo arquivo de teste do Google Drive e do disco local...
   Arquivo 13e8d5m71odYMgdu7BSfSMO248-UlhYW3 removido do Drive com sucesso!
   Arquivos temporários locais removidos com sucesso!

=== TESTE REAL B6-3 E RECUSAS DE FRONTEIRA CONCLUÍDOS COM SUCESSO TOTAL ===
```

## Sessões
- **Sessão 1 (2026-10-28):**
  - Criação do worktree `C:\dev\Sintetica-wt\painel-drive` a partir de `origin/main`.
  - Implementação completa de `crates/conector-drive` (T1 a T5), testes com mock server e documentação.
- **Sessão 2 (2026-10-28):**
  - Confirmação de que o OAuth foi configurado pelo Gabriel em `.env.local` (ignorado pelo Git).
  - Implementação da nova regra de isolamento de segurança: restrição a `GOOGLE_DRIVE_ROOT_FOLDER_ID` e verificação de ancestrais com cache em memória (`assert_within_root`).
  - Proteção em todas as rotas (download, busca, listagem, metadados, upload, delete, rename, move, indexar).
  - Criação e aprovação de 3 novos testes automatizados de recusa de fronteira e aninhamento legítimo.
- **Sessão 3 (2026-10-28):**
  - Configuração da pasta raiz `SINTETICA SOLUTIONS > painel-a2a` informada em `GOOGLE_DRIVE_ROOT_FOLDER_ID`.
  - Execução de teste de ponta a ponta na API real do Google Drive:
    - Geração local de arquivo de teste sintético de 22 MiB (`23.068.672` bytes) com hash SHA-256 `a77837393e83e6c8be6fcb0a969156d21e7973ad19b5d73bac3d18eb741ff1f3`.
    - Upload retomável em chunks de 2 MiB para o Drive com sucesso (ID gerado: `13e8d5m71odYMgdu7BSfSMO248-UlhYW3`).
    - Download em fluxo contínuo direto do Drive para disco.
    - Validação de integridade: 23.068.672 bytes e hash SHA-256 exatamente idêntico nos dois lados.
    - Testes reais de recusa de fronteira (busca, download e envio fora da raiz) retornando `AccessDenied`.
    - Limpeza total: arquivo temporário no Drive excluído e arquivos locais deletados.
  - Varredura de segredos reexecutada com 0 achados.
- **Sessão 4 (2026-10-28, correções do orquestrador depois da auditoria):** feitas no código da B6, fora da sessão do Antigravity.
  - `delete_file` agora manda para a **lixeira** (`PATCH trashed=true`); o novo `delete_file_permanently` apaga de vez e só é usado para limpar o arquivo do teste real. O CLI `rm` passou a dizer "movido para a lixeira".
  - A **pasta raiz do painel** não pode ser renomeada, movida nem apagada (`assert_not_root`).
  - **Escape da consulta**: a barra invertida é escapada antes da aspa (`seguranca::escape_query_literal`); antes, `'` fechava o texto e deixava o resto do termo virar condição da busca.
  - **IDs** só com letras, números, `_` e `-` (`seguranca::validate_drive_id`, novo erro `InvalidId`), conferidos antes de qualquer URL ou consulta.
  - Testes: `src/seguranca.rs` (2 unitários) e `tests/seguranca_tests.rs` (6 com servidor falso que grava as chamadas: prova o que não foi enviado). `cargo test -p conector-drive`: 16 passam, 1 ignorado (o teste real).
  - Não refeito o teste real no Drive (a única mudança nele é a limpeza por `delete_file_permanently`).

