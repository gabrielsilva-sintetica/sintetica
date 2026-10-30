# C3 · WhatsApp dos sócios no comercial (backend) — MD de execução

```
RETOMADA
Branch:     claude/whatsapp-comercial-backend-31fbee (worktree whatsapp-comercial-backend-31fbee) → main por fast-forward/merge
Pedido:     "prepara para ter conexão com o whatsapp dos sócios para absorver dados, manda isso pra uma branch de backend,
            vamos eventualmente conectar Periskope, meus agentes do Zombee, etc ... já deixa no jeito e dá opção de fazer
            importação de chats de whatsapp para cada projeto ou cada cliente, para facilitar criação de contexto pra ele
            também, e conversa bem natural por voz com o agente sobre as interações e comercial" (Gabriel, 2026-10-30)
Estado:     no ar (main 9eaf4d7; migration aplicada; Fly com as rotas novas; conferido em produção)
Próximo ato: ligar um provedor ao vivo quando o Gabriel decidir (contrato §8); o front é da sessão comercial-front
```

## Ler / Touch / Do not touch
- **Ler:** `supabase/migrations/20261028260000_painel_clientes_crm.sql` (clientes, CRM, atividades), `20261030150000_painel_memoria_vetorial.sql` (memória), `services/painel-api/src/rotas/clientes.rs` (padrão `chamar`), `services/painel-api/src/radio.rs` (Gemini grátis), `services/agente/src/tools/clientes.ts`, `services/agente/src/papeis.ts`.
- **Touch:** migration `supabase/migrations/20261030220000_painel_whatsapp.sql`; `services/painel-api/src/whatsapp/` (novo), `src/rotas/whatsapp.rs` (novo), `src/rotas/mod.rs`, `src/rotas/interno.rs`, `src/lib.rs`, `src/config.rs`, `src/stream.rs`, `src/usuarios.rs` (uma função vira `pub(crate)`), `Cargo.toml` (zip, regex, multipart); `services/painel-api/tests/whatsapp.rs`; `services/agente/src/tools/whatsapp.ts` (novo), `catalog.ts`, `memoria.ts`, `src/memoria.ts`, `src/papeis.ts`, `instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md`, testes do catálogo; `infra/deploy.sh` (importa `WHATSAPP_INGEST_KEY`); docs.
- **Do not touch:** `apps/painel` (a sessão `comercial-front` faz o front pelo contrato).

## Tópicos
1. **Contrato (feito, antes do código).** `docs/integracoes/painel-whatsapp.md`; aviso mandado à `comercial-front` (ainda fora do ar).
2. **Migration (feito).** Tabelas `whatsapp_accounts`, `whatsapp_chats`, `whatsapp_messages` (hash único por conversa: minuto + lado + tipo + texto + anexo + ordem no lote; índice de busca em português), `whatsapp_imports`, `whatsapp_events` (bruto). Funções `whatsapp_ingest` (em lote: 30 mil mensagens em ~1 s; a primeira versão, mensagem a mensagem com contador em jsonb, levava 150 s), `whatsapp_list_chats`, `whatsapp_get_chat`, `whatsapp_update_chat` (troca "nós" e recalcula), `whatsapp_delete_chat` (leva a memória e a atividade), `whatsapp_search`, `whatsapp_metrics` (com o CRM), `whatsapp_commercial` (pacote do Vega), contas. Aviso SSE `whatsapp` por conversa. Conversa sem cliente se liga sozinha pelo telefone de um contato de cliente (8 últimos dígitos).
3. **Parser (feito).** `src/whatsapp/parser.rs`: Android (`dd/mm/aaaa hh:mm - Autor: texto`, ano curto, vírgula) e iPhone (`[dd/mm/aaaa, hh:mm:ss] Autor: texto`, marcas invisíveis), várias linhas, sistema, mídia oculta/anexada (só referência; `in_file` quando o anexo veio no zip), apagada, editada, AM/PM, ordem mês/dia detectada. 7 testes com conversas inventadas.
4. **Importação (feito).** `POST /v1/painel/whatsapp/import` em JSON (texto ou base64) ou multipart; fora do limite de 2 MB (até 60 MB). "Nós" = `our_authors`, ou primeiro nome do sócio dono (padrão: quem está logado), Gabriel, Bruno, "Sintetica", "Você". Resumo pelo Gemini gratuito (modelos do rádio), com reserva sem IA; vai para `whatsapp_chats.summary`, para a memória (`memoria_gravar`, fonte `whatsapp`, embedding 768) e vira atividade do cliente (`key` `whatsapp:<id>`).
5. **Ingestão ao vivo (feito, desligada até haver provedor).** `POST /v1/ingest/whatsapp/{periskope|zombee|webhook}`, chave `WHATSAPP_INGEST_KEY` (gerada e guardada no env privado; `deploy.sh` leva ao Fly) ou a interna. Evento bruto guardado; Periskope tolerante a nomes de campo (conferir no primeiro evento real); conta nasce sozinha. O que falta para ligar está no contrato §8.
6. **Leituras (feito).** Conversas, mensagens paginadas, busca, métricas (última interação, quem falou por último, espera de resposta, msgs e dias ativos por semana, 8 semanas, tempo de resposta mediano nosso e deles, negócio e tarefas do CRM), contas; porta interna para o Vega.
7. **Vega (feito).** Ferramentas `ver_conversas_whatsapp`, `ler_conversa_whatsapp`, `buscar_no_whatsapp`, `resumo_comercial` (leitura, no fim do catálogo: 63 ferramentas); memória aceita fonte `whatsapp`; papel do gerente ganhou o item 16 (comercial por voz: frases faladas, datas relativas, o que importa primeiro, CRM atualizado direto) e o guia a seção 12.
8. **Merge, migration, deploy e conferência (feito).** Main por fast-forward em `9eaf4d7` (merge da main na branch antes: só arquivos do front). Migration aplicada com `supabase db push --db-url` (INFRA-C3-001). Deploy `bash infra/deploy.sh` da main: a 1ª tentativa deu `unauthorized` (env carregado no shell trocou o login do flyctl); a 2ª, sem o `FLY_API_TOKEN` do env, subiu. Conferido em produção: `healthz` 200; rádio, `metrics/speed` e `compute` 200; `whatsapp/chats`, `metrics`, `accounts`, `search` 200; ingestão sem chave 401 e com a `WHATSAPP_INGEST_KEY` aceita (422 no corpo vazio de propósito). Importação ponta a ponta com conversa inventada no projeto `painel-a2a`: 3 mensagens, participantes e lados certos, **resumo pelo Gemini**, memória gravada, métricas (espera de resposta, 20 min nosso / 100 min deles); conversa e evento de teste apagados (produção com 0 conversas).
9. **Fechamento (feito).** Aviso à `comercial-front`; `npm run cache:atualizar` (BASE 345 mil caracteres; índice com `src/whatsapp/`) e `npm run memoria:indexar` (80 pedaços com embedding; o Gemini gratuito recusou o lote 3 por cota: o resto entra na próxima rodada); memória `docs/memorias/2026-10-30--claude-code--whatsapp-comercial.md`.

## Riscos
- Formato do webhook da Periskope não conferido com evento real (o bruto fica em `whatsapp_events` para remapear).
- "Nós" por nome: contato com o mesmo primeiro nome do sócio dono do celular seria marcado como nós; corrige-se com `our_authors` (PATCH), e a importação avisa quando nada ou tudo bateu.
- Dedupe entre importação e ao vivo depende do mesmo minuto e do mesmo texto; mídia com legenda diferente entre fontes pode duplicar.
- A Vercel limita o corpo em ~4,5 MB: o front deve abrir o zip no navegador e mandar só o texto (contrato §1.1).

## Resultado dos testes
- `cargo test -p painel-api --lib whatsapp`: 11/11 (parser, provedores, "nós").
- `cargo test -p painel-api --test whatsapp`: 2/2 contra Postgres 16 com pgvector e todas as migrations.
- `services/agente`: `npm test` 147/147; `npm run typecheck` sem erro.
- Suíte inteira da `painel-api` (`--no-fail-fast`, Postgres local com pgvector): tudo passou, exceto `usuarios.rs::teto_do_vega_barra_o_usuario_que_passou_do_limite`, instável (auditoria em `tokio::spawn`; passou na 2ª rodada, falhou na 1ª), sem relação com o C3. `cargo clippy` sem aviso nos arquivos novos.
- Não testado em automático: webhook real da Periskope (sem conta), front (outra sessão).
