# WhatsApp dos sócios no painel (C3) — contrato do backend

```
Projeto:  Sintetica · painel A2A
Branch:   claude/whatsapp-comercial-backend-31fbee (backend) · front: sessão comercial-front (apps/painel)
Data:     2026-10-30
Base:     supabase/migrations/20261030220000_painel_whatsapp.sql · services/painel-api/src/whatsapp/
```

O painel guarda as conversas de WhatsApp do Gabriel e do Bruno (importadas do celular agora; ao vivo pela Periskope, pelos agentes do Zombee ou por qualquer webhook depois), ligadas a um **cliente** e/ou a um **projeto**. Cada importação vira um resumo curto na memória vetorial do projeto/cliente, e o Vega tem ferramentas para buscar interações e resumir o comercial — inclusive conversando por voz.

Todas as rotas da tela ficam em `/v1/painel/whatsapp/*` (mesma sessão das outras telas, pelo BFF `/api/...`). Datas em ISO 8601 UTC. Erros no envelope de sempre (`{ "error": { "code", "message" } }`; 422 validação, 404 não existe, 401 chave errada na ingestão).

---

## 1. Importar uma conversa exportada

`POST /v1/painel/whatsapp/import`

No celular: conversa → ⋮ / nome do contato → **Exportar conversa** → "Sem mídia" (gera `.txt`) ou "Incluir mídia" (gera `.zip`). Formatos aceitos: Android e iPhone, em pt-BR (e inglês, por sorte), grupo ou individual.

### 1.1 Corpo JSON (recomendado para o front)
O BFF da Vercel lê o corpo como texto e a Vercel limita a requisição em ~4,5 MB. Por isso o front **não manda o zip com fotos**: lê o arquivo no navegador e manda só o texto.

```json
{
  "client": "k2con",                         // destino: slug do cliente…
  "project": "k2con-site",                   // …e/ou slug do projeto (pelo menos um dos dois)
  "filename": "Conversa do WhatsApp com Fulano.txt",
  "text": "30/10/2026 14:05 - Fulano: oi\n…", // conteúdo do .txt (UTF-8)
  "media_files": ["IMG-20261030-WA0001.jpg"], // opcional: nomes dos anexos que estavam no .zip (só referência)
  "owner": "bruno",                          // opcional: de qual sócio é o celular (padrão: quem está logado)
  "our_authors": ["Bruno Sabino"],           // opcional: nomes que são "nós" na conversa (ver 1.4)
  "title": "Fulano (K2con)",                 // opcional: padrão = nome tirado do arquivo
  "timezone": "America/Sao_Paulo",           // opcional: fuso das horas do arquivo
  "summarize": true                          // opcional (padrão true): gera o resumo e grava na memória
}
```
Alternativa a `text`: `"content_base64": "<arquivo .txt ou .zip em base64>"` (só para arquivo pequeno, até ~3 MB por causa da Vercel).

**Zip no navegador:** abrir com uma lib de zip (ex.: `fflate`), pegar o `.txt` (`_chat.txt` no iPhone; `Conversa do WhatsApp com X.txt` no Android) para `text` e os outros nomes para `media_files`. Assim um zip de 300 MB vira uma requisição de poucos KB.

### 1.2 Corpo multipart (CLI, curl, Vega pelo terminal)
`multipart/form-data` com `file` (o `.txt` ou o `.zip`) e os mesmos campos em texto (`client`, `project`, `owner`, `title`, `timezone`, `summarize`, `our_authors` separado por vírgula). Limite: 60 MB (esta rota fica fora do limite geral de 2 MB; o JSON direto na API também vale até 60 MB).

### 1.3 Resposta 200
```json
{
  "chat_id": "uuid",
  "import_id": "uuid",
  "title": "Fulano (K2con)",
  "format": "android",                // android | ios
  "is_group": false,
  "messages": { "parsed": 812, "inserted": 800, "duplicates": 12, "system": 5, "media": 40 },
  "participants": [ { "name": "Fulano", "messages": 420, "from_us": false },
                    { "name": "Bruno Sabino", "messages": 392, "from_us": true } ],
  "period": { "from": "2026-03-02T12:10:00Z", "to": "2026-10-30T17:05:00Z" },
  "summary": "Fulano é o diretor da K2con… (até ~8 linhas)",   // null se summarize = false
  "summary_source": "gemini",         // gemini (IA grátis) | dados (sem IA: contagens e últimas mensagens)
  "memory": { "projeto": "k2con", "chave": "whatsapp:<chat_id>" },
  "warnings": []                      // ex.: "nenhum autor reconhecido como sócio: informe our_authors"
}
```
- **Reimportar é seguro:** a mesma conversa (mesmo título + mesmo destino) cai na mesma `chat_id` e as mensagens repetidas contam em `duplicates` (hash por minuto + lado + texto + ordem). Exportar de novo um mês depois só acrescenta o que é novo.
- Mensagens de sistema ("As mensagens e as chamadas são protegidas…", "X entrou usando o link") ficam com `kind: "system"` e não contam nas métricas.
- O resumo também vira uma **atividade do cliente** (`kind: "note"`, `key: "whatsapp:<chat_id>"`), então aparece na linha do tempo do cliente sem nada novo no front.

### 1.4 Quem é "nós" (`from_us`)
A exportação não marca quem é o dono do celular. Regra: autor em `our_authors`, ou cujo primeiro nome é o do `owner`, "Gabriel", "Bruno", ou contém "Sintetica", vira `from_us: true`. Se nenhum autor bater, a resposta traz um aviso em `warnings`; o front pode mostrar os `participants` e mandar `PATCH /chats/{id}` com `our_authors` (seção 3) para corrigir — as métricas mudam na hora.

---

## 2. Listar conversas

`GET /v1/painel/whatsapp/chats?client=<slug>&project=<slug>&owner=<sócio>&q=<texto>&limit=50`
(sem filtro: todas, mais recentes primeiro)

```json
{
  "items": [
    {
      "id": "uuid",
      "title": "Fulano (K2con)",
      "is_group": false,
      "source": "import",                 // import | periskope | zombee | webhook
      "owner": "bruno",
      "account": { "slug": "bruno-periskope", "phone": "+5511…" },   // null em importação sem conta
      "contact": { "name": "Fulano", "phone": "+5511…" },             // phone null em importação
      "client": { "slug": "k2con", "name": "K2con" },                 // ou null
      "project": { "slug": "k2con-site", "name": "Site K2con" },      // ou null
      "message_count": 812,
      "first_message_at": "…", "last_message_at": "…",
      "last_from": "them",                // us | them | null
      "last_message": { "author": "Fulano", "body": "fechado então", "sent_at": "…", "from_us": false },
      "summary": "…", "summary_at": "…",
      "imports": 2,
      "created_at": "…"
    }
  ],
  "total": 1
}
```

## 3. Uma conversa e as mensagens

`GET /v1/painel/whatsapp/chats/{id}?before=<ISO>&limit=200&q=<texto>`
Página das mensagens **mais recentes antes de `before`**, devolvidas em ordem cronológica (mais antiga primeiro). Para rolar para cima, chamar de novo com `before = messages[0].sent_at`.

```json
{
  "chat": { …mesmo formato do item da lista…, "participants": [ { "name", "messages", "from_us" } ] },
  "messages": [
    { "id": "uuid", "sent_at": "…", "author": "Fulano", "author_phone": null, "from_us": false,
      "kind": "text",                    // text | media | system | deleted
      "body": "pode mandar a proposta",
      "media": null,                     // ou { "filename": "IMG-…jpg", "type": "image", "in_file": true }
      "edited": false }
  ],
  "has_more": true
}
```

`PATCH /v1/painel/whatsapp/chats/{id}` — `{ "client": "slug" | null, "project": "slug" | null, "title": "…", "owner": "gabriel", "our_authors": ["Bruno Sabino"] }` (só o que for enviado). Devolve a conversa.

`DELETE /v1/painel/whatsapp/chats/{id}` — apaga a conversa, as mensagens e o resumo da memória (importação errada). `{ "deleted": true }`.

`POST /v1/painel/whatsapp/chats/{id}/summary` — refaz o resumo (botão "Resumir de novo"). Devolve `{ "summary", "summary_source", "memory" }`.

## 4. Buscar nas mensagens

`GET /v1/painel/whatsapp/search?q=<palavras>&client=<slug>&project=<slug>&limit=30`
Busca por palavras em português (radical: "proposta" acha "propostas").
```json
{ "items": [ { "message": { …mensagem… }, "chat": { "id", "title", "client", "project" } } ] }
```

## 5. Métricas comerciais (com o CRM)

`GET /v1/painel/whatsapp/metrics?client=<slug>` · `?project=<slug>` · sem filtro = todos os clientes com conversa ou negócio aberto.
```json
{
  "items": [
    {
      "client": { "slug": "k2con", "name": "K2con", "status": "active" },
      "project": null,                          // preenchido quando a consulta é por projeto
      "chats": 3,
      "messages": 812,
      "last_interaction_at": "…",              // última mensagem (não sistema) em qualquer conversa
      "last_from": "them",                      // quem falou por último: us | them
      "last_message": { "author", "body", "sent_at", "from_us" },
      "waiting_reply_since": "…",              // eles falaram por último: desde quando esperam (null se fomos nós)
      "messages_per_week": 14.5,                // média das últimas 8 semanas
      "active_days_per_week": 2.3,              // dias com conversa por semana (últimas 8 semanas)
      "weeks": [ { "week_start": "2026-09-07", "from_us": 10, "from_them": 12 } ],   // 8 semanas, antiga → recente
      "response_time_min": { "us": 42.0, "them": 180.5 },   // mediana em minutos (últimos 90 dias); null sem dado
      "crm": {
        "deal": { "id", "title", "stage", "outcome", "temperature", "next_step", "next_step_at" },  // negócio aberto principal ou null
        "open_tasks": 2,
        "last_activity_at": "…"
      }
    }
  ]
}
```
Tempo de resposta: do **primeiro** recado de um lado até a primeira resposta do outro (mediana). "Interações por semana" = mensagens por semana; "dias ativos" ajuda a ver constância.

## 6. Contas (números conectados)

`GET /v1/painel/whatsapp/accounts` → `{ "items": [ { "id", "slug", "owner", "label", "phone", "provider", "external_id", "status", "last_event_at", "chats", "messages", "created_at" } ] }`
`POST /v1/painel/whatsapp/accounts` → cria ou atualiza pelo `slug` (ou `provider` + `phone`): `{ "slug": "bruno-periskope", "owner": "bruno", "label": "WhatsApp do Bruno", "phone": "+5511…", "provider": "periskope", "status": "pending" }`.
`status`: `pending` (cadastrada, não ligada) · `connected` (chegou evento) · `disconnected`. Contas aparecem sozinhas (`connected`) no primeiro evento ao vivo de um número novo.

## 7. Tempo real

Quando uma conversa muda (importação, mensagem ao vivo, troca de cliente), o SSE do painel manda `event: whatsapp` com `{ "id", "op", "client_id", "project_id", "last_message_at" }`. A tela busca de novo.

## 8. Ingestão ao vivo (Periskope, Zombee, webhook)

`POST /v1/ingest/whatsapp/{provedor}` — `provedor` = `periskope` | `zombee` | `webhook`.
- **Credencial:** `WHATSAPP_INGEST_KEY` (variável no Fly) ou a chave interna do painel (`PAINEL_INTERNAL_KEY`), no cabeçalho `x-painel-ingest-key`, em `Authorization: Bearer …` ou em `?key=` (para webhook que não deixa pôr cabeçalho). Sem chave certa: 401. Provedor desconhecido: 404.
- Todo evento chega bruto em `painel.whatsapp_events` (para reprocessar se o formato do provedor mudar) e vira mensagem pela mesma função da importação (dedupe igual).
- Contato com telefone igual ao de um contato de cliente (`clients.contacts[].phone`) liga a conversa ao cliente sozinho.

**Formato genérico (`zombee` e `webhook`):**
```json
{
  "account": { "phone": "+5511999990000", "owner": "bruno", "external_id": "opcional" },
  "chat": { "external_id": "5511988887777@c.us", "title": "Fulano", "is_group": false,
            "contact_name": "Fulano", "contact_phone": "+5511988887777", "client": "k2con", "project": null },
  "messages": [
    { "external_id": "ABCD1234", "sent_at": "2026-10-30T17:05:00-03:00", "from_us": false,
      "author_name": "Fulano", "author_phone": "+5511988887777", "kind": "text", "body": "fechado então",
      "media": { "filename": "proposta.pdf", "type": "document", "url": "https://…" } }
  ]
}
```
Resposta: `{ "accepted": true, "event_id", "chat_id", "inserted", "duplicates" }` (evento que não é mensagem: `{ "accepted": true, "ignored": true, "event_id" }`). No máximo 2000 mensagens e 2 MB por chamada.

**Periskope:** o corpo do webhook da Periskope é lido como está (`event` + `data` com `message_id`, `chat_id`, `org_phone`, `from_me`, `sender_phone`, `body`, `timestamp`, `message_type`, `media`); campos com outro nome também são tentados. O mapeamento precisa ser **conferido no primeiro evento real** (o bruto fica em `whatsapp_events`).

### O que falta para ligar
1. ~~Gerar a `WHATSAPP_INGEST_KEY`~~ **feito em 2026-10-30**: está em `~/.sintetica/painel-prod.env` e o `infra/deploy.sh` a leva ao Fly.
2. **Periskope:** conta da Periskope com o número do sócio conectado (QR code no app deles). No painel deles, webhook para `https://sintetica-painel.fly.dev/v1/ingest/whatsapp/periskope?key=<WHATSAPP_INGEST_KEY>` com os eventos de mensagem. A Periskope é paga: contratar é decisão do Gabriel (nada foi comprado).
3. **Zombee:** cada agente manda o formato genérico para `…/v1/ingest/whatsapp/zombee` com o cabeçalho `x-painel-ingest-key`.
4. Cadastrar a conta (seção 6) antes, se quiser nome e dono certos; senão ela nasce sozinha no primeiro evento.

## 9. Porta interna (Vega)

Mesmas leituras em `/v1/interno/whatsapp/*` (`chats`, `chats/{id}`, `search`, `metrics`, `commercial`) com a credencial interna. `GET /v1/interno/whatsapp/commercial?client=|project=` junta métricas, negócio do CRM, resumos das conversas e as últimas mensagens num pacote só (é o que a ferramenta `resumo_comercial` do Vega usa).

## 10. Banco (schema `painel`)
| Tabela | O que guarda |
|---|---|
| `whatsapp_accounts` | números conectados (sócio, provedor, telefone, estado) |
| `whatsapp_chats` | conversa: origem, sócio, conta, contato, cliente, projeto, contagens, resumo |
| `whatsapp_messages` | mensagem: data, autor, lado (`from_us`), tipo, texto, mídia (só referência), `hash` único por conversa |
| `whatsapp_imports` | cada importação (arquivo, formato, contagens, quem importou) |
| `whatsapp_events` | evento bruto da ingestão ao vivo |

Funções: `whatsapp_ingest`, `whatsapp_list_chats`, `whatsapp_get_chat`, `whatsapp_update_chat`, `whatsapp_search`, `whatsapp_metrics`, `whatsapp_upsert_account`, `whatsapp_list_accounts`. Mídia nunca é guardada (só nome, tipo e, ao vivo, o link do provedor).
