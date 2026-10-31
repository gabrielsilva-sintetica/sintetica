# WhatsApp dos sócios no comercial (backend) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** painel / `claude/whatsapp-comercial-backend-31fbee` → main (C3)

## 1. Estado em uma tela
- No ar (banco): migration `20261030220000_painel_whatsapp.sql` aplicada em produção. API e agente: deploy pela `main` (ver MD de execução C3).
- Importação de conversas (`POST /v1/painel/whatsapp/import`, Android e iPhone, `.txt`/`.zip`) por cliente ou projeto, com resumo na memória vetorial e atividade do cliente.
- Leituras para o front: conversas, mensagens paginadas, busca, métricas comerciais com o CRM, contas. Contrato: `docs/integracoes/painel-whatsapp.md`. O front é da sessão `comercial-front`.
- Ingestão ao vivo pronta e desligada na prática: `POST /v1/ingest/whatsapp/{periskope|zombee|webhook}` aceita a `WHATSAPP_INGEST_KEY`; nenhum provedor ligado ainda.
- Vega: `resumo_comercial`, `buscar_no_whatsapp`, `ver_conversas_whatsapp`, `ler_conversa_whatsapp` e o item 16 do papel (comercial por voz).

## 2. Decisões e o porquê
- **O front manda só o texto do zip** — o BFF lê o corpo como texto e a Vercel corta em ~4,5 MB; abrir o zip no navegador resolve zip de qualquer tamanho.
- **Rota de importação fora do limite de 2 MB** (montada depois do `RequestBodyLimitLayer`, com `DefaultBodyLimit` de 60 MB e sem o middleware de auditoria, que lê o corpo inteiro; a auditoria é gravada à mão).
- **Dedupe por assinatura**: minuto + lado + tipo + texto + anexo + ordem no lote; casa importação com ao vivo. Id do provedor diferente com a mesma assinatura = outra mensagem.
- **Conversa importada = sócio + destino + título** (a primeira versão sem o destino juntaria contatos de mesmo nome de clientes diferentes; achado no teste repetido).
- **"Nós" por nome** (a exportação não marca o dono): `our_authors`, ou o primeiro nome do sócio dono (padrão: quem está logado), Gabriel, Bruno, Sintetica, Você. Corrige-se por PATCH.
- **Chave de ingestão**: `WHATSAPP_INGEST_KEY` gerada (valor só no env privado) ou a chave interna; aceita em `?key=` porque webhook de terceiro nem sempre deixa pôr cabeçalho. Nada mais de segurança.
- Resumo pelo Gemini gratuito (modelos do rádio); sem chave ou com erro, resumo montado dos dados. Nunca crédito.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Laço plpgsql com contador em `jsonb` (`v || jsonb_build_object(...)`) vira O(n²): 30 mil mensagens levavam 150 s. Em lote (tabela temporária + `row_number`) caiu para ~1 s.
- Função SQL que recebe a linha de uma tabela (`_wa_msg(m painel.whatsapp_messages)`) não aceita linha de subconsulta: junte de volta na tabela.
- Banco de teste local precisa de pgvector: `docker run … pgvector/pgvector:pg16` e `create schema extensions` antes das migrations.
- `bash infra/deploy.sh` **não** pode rodar com o `~/.sintetica/painel-prod.env` carregado no shell: o `FLY_API_TOKEN` dele dá `unauthorized`; o script lê o arquivo sozinho e o `flyctl` usa o login (`env -u FLY_API_TOKEN`).
- `sync_with_base_branch` recusa porque o `origin` tem credencial na URL: merge da main na mão (`git merge origin/main`).
- Teste `usuarios.rs::teto_do_vega_barra_o_usuario_que_passou_do_limite` é instável (auditoria gravada em `tokio::spawn`); passou na segunda rodada.
- Variáveis (só nomes): `WHATSAPP_INGEST_KEY`, `GEMINI_API_KEY`, `GEMINI_RADIO_MODELOS`, `PAINEL_DATABASE_URL`.

## 4. Como continuar (próximos passos exatos)
1. Periskope (paga: decisão do Gabriel): conectar o número, webhook para `https://sintetica-painel.fly.dev/v1/ingest/whatsapp/periskope?key=<WHATSAPP_INGEST_KEY>`; conferir o primeiro evento em `painel.whatsapp_events` e ajustar `services/painel-api/src/whatsapp/provedores.rs` se os campos forem outros.
2. Agentes do Zombee: mandar o formato genérico do contrato §8 para `/v1/ingest/whatsapp/zombee` com o cabeçalho `x-painel-ingest-key`.
3. Se a importação marcar "nós" errado, `PATCH /v1/painel/whatsapp/chats/{id}` com `our_authors`.

## 5. Pendências e riscos
- Formato da Periskope não conferido com evento real.
- Mídia com legenda diferente entre importação e ao vivo pode duplicar.

## 6. Ligações
`docs/diario/execucoes/C3-whatsapp-comercial--MD_EXECUCAO.md`, `docs/integracoes/painel-whatsapp.md`, `services/painel-api/src/whatsapp/README.md`, `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §12. `[[painel-clientes-crm-c2]]`, `[[cache-e-memoria-dos-agentes]]`.
