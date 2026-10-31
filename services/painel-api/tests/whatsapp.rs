//! C3: WhatsApp dos sócios. Importação (JSON com texto, multipart com zip do iPhone, reimportação sem duplicar,
//! corpo acima de 2 MB), resumo sem IA gravado na memória e como atividade do cliente, leituras da tela (conversas,
//! mensagens paginadas, busca, métricas com o CRM, correção de "nós"), ingestão ao vivo (Periskope e genérico, chave,
//! ligação automática pelo telefone do contato) e o pacote do comercial na porta interna do Vega.
//! Conversas inventadas: nenhum dado real.
mod comum;

use reqwest::{Method, StatusCode as Status};
use serde_json::{json, Value};

async fn tela(api: &comum::Api, m: Method, rota: &str, corpo: Option<Value>) -> (Status, Value) {
    let mut r = api
        .http
        .request(m, format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    comum::corpo(r.send().await.unwrap()).await
}

const ANDROID: &str = "02/10/2026 09:00 - As mensagens e as chamadas são protegidas com a criptografia de ponta a ponta.\n\
02/10/2026 09:01 - Cliente Inventado: Bom dia! Vocês fazem agente de atendimento?\n\
02/10/2026 09:01 - Cliente Inventado: ok\n\
02/10/2026 09:01 - Cliente Inventado: ok\n\
02/10/2026 09:31 - Bruno Sabino: Bom dia! Fazemos sim.\nPosso te mandar uma proposta?\n\
02/10/2026 10:00 - Cliente Inventado: Pode mandar a proposta\n\
03/10/2026 08:00 - Bruno Sabino: <Mídia oculta>\n\
03/10/2026 08:01 - Bruno Sabino: Proposta enviada, R$ 15 mil\n\
05/10/2026 14:00 - Cliente Inventado: Recebi, vou ver com o sócio\n";

fn zip_ios() -> Vec<u8> {
    use std::io::Write;
    let mut buf = std::io::Cursor::new(Vec::new());
    {
        let mut z = zip::ZipWriter::new(&mut buf);
        let o = zip::write::SimpleFileOptions::default();
        z.start_file("_chat.txt", o).unwrap();
        z.write_all(
            "[10/10/2026, 10:00:00] Grupo Projeto: \u{200e}As mensagens e as chamadas são protegidas com a criptografia de ponta a ponta.\n\
             [10/10/2026, 10:01:00] Gabriel Silva: Pessoal, segue o cronograma\n\
             [10/10/2026, 10:02:00] Gabriel Silva: \u{200e}<anexado: 00000003-PHOTO-2026-10-10-10-02-00.jpg>\n\
             [10/10/2026, 11:00:00] Ana Inventada: Perfeito\n\
             [10/10/2026, 11:05:00] Beto Inventado: \u{200e}áudio ocultado\n"
                .as_bytes(),
        )
        .unwrap();
        z.start_file("00000003-PHOTO-2026-10-10-10-02-00.jpg", o)
            .unwrap();
        z.write_all(b"jpg").unwrap();
        z.finish().unwrap();
    }
    buf.into_inner()
}

/// Corpo multipart montado à mão (o reqwest dos testes não tem o recurso multipart).
fn multipart(campos: &[(&str, &str)], arquivo: (&str, &[u8])) -> (String, Vec<u8>) {
    let b = "----limite-de-teste-c3";
    let mut corpo = Vec::new();
    for (k, v) in campos {
        corpo.extend(
            format!("--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n")
                .as_bytes(),
        );
    }
    corpo.extend(
        format!("--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{}\"\r\nContent-Type: application/zip\r\n\r\n", arquivo.0)
            .as_bytes(),
    );
    corpo.extend(arquivo.1);
    corpo.extend(format!("\r\n--{b}--\r\n").as_bytes());
    (format!("multipart/form-data; boundary={b}"), corpo)
}

#[tokio::test]
async fn importacao_leituras_metricas_e_vega() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let cliente = format!("wa-cli-{s}");
    let projeto = format!("wa-proj-{s}");
    api.projeto(&projeto).await;
    let (st, c) = tela(&api, Method::POST, "clients", Some(json!({
        "slug": cliente, "name": "Cliente Inventado Ltda", "status": "prospect", "projects": [projeto],
        "contacts": [{ "name": "Cliente Inventado", "phone": format!("+55 11 9{}", &s[..8.min(s.len())]) }]
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    tela(
        &api,
        Method::POST,
        "crm/deals",
        Some(json!({ "client": cliente, "title": "Agente de atendimento", "temperature": "warm" })),
    )
    .await;

    // 1. importação Android em JSON, destino cliente, celular do Bruno
    let (st, r) = tela(&api, Method::POST, "whatsapp/import", Some(json!({
        "client": cliente, "owner": "bruno", "filename": "Conversa do WhatsApp com Cliente Inventado.txt", "text": ANDROID
    }))).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["format"], "android");
    assert_eq!(r["title"], "Cliente Inventado");
    assert_eq!(r["is_group"], false);
    assert_eq!(r["messages"]["parsed"], 9);
    assert_eq!(r["messages"]["inserted"], 9);
    assert_eq!(r["messages"]["system"], 1);
    assert_eq!(r["messages"]["media"], 1);
    let bruno = r["participants"]
        .as_array()
        .unwrap()
        .iter()
        .find(|p| p["name"] == "Bruno Sabino")
        .unwrap()
        .clone();
    assert_eq!(bruno["from_us"], true);
    assert_eq!(
        r["summary_source"], "dados",
        "sem chave do Gemini nos testes o resumo sai dos dados"
    );
    assert!(r["summary"].as_str().unwrap().contains("Cliente Inventado"));
    assert_eq!(r["memory"]["projeto"], cliente.as_str());
    let chat = r["chat_id"].as_str().unwrap().to_string();
    let memoria: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM painel.memoria WHERE fonte = 'whatsapp' AND chave = $1",
    )
    .bind(format!("whatsapp:{chat}"))
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(memoria, 1);
    let (_, det) = tela(&api, Method::GET, &format!("clients/{cliente}"), None).await;
    assert!(
        det.to_string().contains(&format!("whatsapp:{chat}")),
        "atividade do cliente com o resumo"
    );

    // 2. reimportar o mesmo arquivo + 1 linha nova: só a nova entra (os dois "ok" do mesmo minuto continuam dois)
    let (st, r2) = tela(&api, Method::POST, "whatsapp/import", Some(json!({
        "client": cliente, "owner": "bruno", "filename": "Conversa do WhatsApp com Cliente Inventado.txt", "summarize": false,
        "text": format!("{ANDROID}06/10/2026 09:00 - Bruno Sabino: Conseguiu ver?\n")
    }))).await;
    assert_eq!(st, Status::OK, "{r2}");
    assert_eq!(r2["chat_id"], chat.as_str());
    assert_eq!(r2["messages"]["inserted"], 1);
    assert_eq!(r2["messages"]["duplicates"], 9);
    assert!(r2["summary"].is_null());

    // 3. zip do iPhone por multipart, destino projeto (herda o cliente), celular do Gabriel
    let (tipo, corpo) = multipart(
        &[
            ("project", projeto.as_str()),
            ("owner", "gabriel"),
            ("summarize", "false"),
        ],
        ("WhatsApp Chat - Grupo Projeto.zip", &zip_ios()),
    );
    let resp = api
        .http
        .post(format!("{}/v1/painel/whatsapp/import", api.base))
        .header("content-type", tipo)
        .body(corpo)
        .send()
        .await
        .unwrap();
    let (st, r3) = comum::corpo(resp).await;
    assert_eq!(st, Status::OK, "{r3}");
    assert_eq!(r3["format"], "ios");
    assert_eq!(r3["title"], "Grupo Projeto");
    assert_eq!(r3["is_group"], true);
    assert_eq!(r3["project"], projeto.as_str());
    assert_eq!(r3["client"], cliente.as_str());
    let grupo = r3["chat_id"].as_str().unwrap().to_string();
    let (_, msgs) = tela(&api, Method::GET, &format!("whatsapp/chats/{grupo}"), None).await;
    let foto = msgs["messages"]
        .as_array()
        .unwrap()
        .iter()
        .find(|m| m["kind"] == "media" && m["from_us"] == true)
        .unwrap()
        .clone();
    assert_eq!(foto["media"]["in_file"], true);
    assert_eq!(foto["media"]["type"], "image");

    // 4. corpo acima de 2 MB passa (rota fora do limite geral)
    let mut grande = String::new();
    for i in 0..30_000 {
        grande.push_str(&format!(
            "01/09/2026 {:02}:{:02} - Cliente Inventado: linha de teste número {i} com texto\n",
            (i / 60) % 24,
            i % 60
        ));
    }
    assert!(grande.len() > 2 * 1024 * 1024);
    let (st, r4) = tela(
        &api,
        Method::POST,
        "whatsapp/import",
        Some(json!({
            "project": projeto, "title": format!("Carga {s}"), "summarize": false, "text": grande
        })),
    )
    .await;
    assert_eq!(st, Status::OK, "{r4}");
    assert!(r4["messages"]["inserted"].as_i64().unwrap() > 1000);
    let carga = r4["chat_id"].as_str().unwrap().to_string();

    // 5. leituras
    let (st, lista) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/chats?client={cliente}"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK);
    assert_eq!(lista["total"], 3);
    let item = lista["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|i| i["id"] == chat.as_str())
        .unwrap()
        .clone();
    assert_eq!(item["owner"], "bruno");
    assert_eq!(item["last_from"], "us");
    assert_eq!(item["client"]["slug"], cliente.as_str());
    assert_eq!(item["imports"], 2);

    let (_, pag) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/chats/{chat}?limit=3"),
        None,
    )
    .await;
    assert_eq!(pag["messages"].as_array().unwrap().len(), 3);
    assert_eq!(pag["has_more"], true);
    assert_eq!(
        pag["messages"][2]["body"], "Conseguiu ver?",
        "página em ordem cronológica"
    );
    let antes = pag["messages"][0]["sent_at"]
        .as_str()
        .unwrap()
        .replace('+', "%2B");
    let (_, pag2) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/chats/{chat}?limit=3&before={antes}"),
        None,
    )
    .await;
    assert_eq!(pag2["messages"].as_array().unwrap().len(), 3);

    let (_, busca) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/search?q=propostas&client={cliente}"),
        None,
    )
    .await;
    assert!(busca["items"].as_array().unwrap().len() >= 2, "{busca}");
    assert_eq!(busca["items"][0]["chat"]["client"], cliente.as_str());

    let (st, met) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/metrics?client={cliente}"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK, "{met}");
    let m = &met["items"][0];
    assert_eq!(m["chats"], 3);
    assert_eq!(m["crm"]["deal"]["title"], "Agente de atendimento");
    assert_eq!(m["weeks"].as_array().unwrap().len(), 8);
    let (_, mp) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/metrics?project={projeto}"),
        None,
    )
    .await;
    assert_eq!(mp["items"][0]["project"]["slug"], projeto.as_str());
    assert_eq!(mp["items"][0]["chats"], 2);

    // 6. corrigir quem é "nós": sem o Bruno, a última mensagem passa a ser "deles"
    let (st, up) = tela(
        &api,
        Method::PATCH,
        &format!("whatsapp/chats/{chat}"),
        Some(json!({ "our_authors": ["Ninguém"] })),
    )
    .await;
    assert_eq!(st, Status::OK, "{up}");
    assert_eq!(up["last_from"], "them");
    tela(
        &api,
        Method::PATCH,
        &format!("whatsapp/chats/{chat}"),
        Some(json!({ "our_authors": ["Bruno Sabino"] })),
    )
    .await;

    // 7. porta interna: pacote do comercial para o Vega
    let (st, com) = api
        .get(&format!("whatsapp/commercial?client={cliente}&recent=5"))
        .await;
    assert_eq!(st, Status::OK, "{com}");
    assert_eq!(com["recent"].as_array().unwrap().len(), 5);
    assert!(com["chats"]
        .as_array()
        .unwrap()
        .iter()
        .any(|c| c["summary"].is_string()));
    assert_eq!(com["metrics"]["client"]["slug"], cliente.as_str());
    let (st, _) = api.get(&format!("whatsapp/chats?client={cliente}")).await;
    assert_eq!(st, Status::OK);

    // 8. resumo de novo e apagar (memória sai junto)
    let (st, rs) = tela(
        &api,
        Method::POST,
        &format!("whatsapp/chats/{carga}/summary"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK, "{rs}");
    assert_eq!(rs["memory"]["projeto"], projeto.as_str());
    let (st, _) = tela(
        &api,
        Method::DELETE,
        &format!("whatsapp/chats/{carga}"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK);
    let (st, _) = tela(&api, Method::GET, &format!("whatsapp/chats/{carga}"), None).await;
    assert_eq!(st, Status::NOT_FOUND);
    let resto: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.memoria WHERE chave = $1")
        .bind(format!("whatsapp:{carga}"))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert_eq!(resto, 0);

    // 9. erros
    let (st, _) = tela(
        &api,
        Method::POST,
        "whatsapp/import",
        Some(json!({ "text": ANDROID })),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "sem destino");
    let (st, _) = tela(
        &api,
        Method::POST,
        "whatsapp/import",
        Some(json!({ "client": cliente, "text": "não é conversa" })),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let (st, _) = tela(
        &api,
        Method::POST,
        "whatsapp/import",
        Some(json!({ "client": "nao-existe-xyz", "text": ANDROID })),
    )
    .await;
    assert_eq!(st, Status::NOT_FOUND);
}

#[tokio::test]
async fn ingestao_ao_vivo_periskope_e_generica() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let digitos: String = format!(
        "{:0>8}",
        s.chars()
            .filter(char::is_ascii_digit)
            .take(8)
            .collect::<String>()
    );
    let cliente = format!("wa-live-{s}");
    let (st, c) = tela(&api, Method::POST, "clients", Some(json!({
        "slug": cliente, "name": "Cliente Ao Vivo", "contacts": [{ "name": "Contato Vivo", "phone": format!("+55 (21) 9{digitos}") }]
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    let url = format!("{}/v1/ingest/whatsapp/periskope", api.base);
    let ev = json!({ "event": "message.created", "data": {
        "message_id": format!("M1-{s}"), "chat_id": format!("55219{digitos}@c.us"), "org_phone": format!("5511{digitos}@c.us"),
        "from_me": false, "sender_phone": format!("55219{digitos}@c.us"), "body": "Oi, quero fechar", "timestamp": 1761840000,
        "message_type": "chat", "notify_name": "Contato Vivo" } });

    // sem chave e chave errada
    let (st, _) = comum::corpo(api.http.post(&url).json(&ev).send().await.unwrap()).await;
    assert_eq!(st, Status::UNAUTHORIZED);
    let (st, _) = comum::corpo(
        api.http
            .post(format!("{url}?key=errada"))
            .json(&ev)
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::UNAUTHORIZED);

    // chave na URL (webhook sem cabeçalho); ligação automática pelo telefone do contato
    let (st, r) = comum::corpo(
        api.http
            .post(format!("{url}?key={}", api.key))
            .json(&ev)
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["inserted"], 1);
    let chat = r["chat_id"].as_str().unwrap().to_string();
    // o mesmo evento de novo (retentativa do provedor) não duplica
    let (_, r) = comum::corpo(
        api.http
            .post(format!("{url}?key={}", api.key))
            .json(&ev)
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(r["duplicates"], 1);
    let (_, lista) = tela(
        &api,
        Method::GET,
        &format!("whatsapp/chats?client={cliente}"),
        None,
    )
    .await;
    assert_eq!(lista["items"][0]["id"], chat.as_str());
    assert_eq!(lista["items"][0]["source"], "periskope");
    assert_eq!(lista["items"][0]["contact"]["name"], "Contato Vivo");

    // evento que não é mensagem é aceito e ignorado
    let (st, ig) = comum::corpo(
        api.http
            .post(&url)
            .header("x-painel-ingest-key", &api.key)
            .json(&json!({ "event": "chat.updated" }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK);
    assert_eq!(ig["ignored"], true);

    // formato genérico (agentes do Zombee), resposta nossa
    let (st, z) = comum::corpo(
        api.http
            .post(format!("{}/v1/ingest/whatsapp/zombee", api.base))
            .bearer_auth(&api.key)
            .json(&json!({
                "account": { "phone": format!("+5511{digitos}"), "owner": "bruno" },
                "chat": { "external_id": format!("55219{digitos}@c.us"), "contact_name": "Contato Vivo", "client": cliente },
                "messages": [{ "external_id": format!("Z1-{s}"), "sent_at": "2026-10-30T10:00:00-03:00", "from_us": true,
                               "author_name": "Bruno Sabino", "body": "Fechado! Mando o contrato." }]
            }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{z}");
    assert_eq!(z["inserted"], 1);

    let (_, contas) = tela(&api, Method::GET, "whatsapp/accounts", None).await;
    let nossas: Vec<&Value> = contas["items"]
        .as_array()
        .unwrap()
        .iter()
        .filter(|a| a["phone"] == format!("+5511{digitos}"))
        .collect();
    assert_eq!(nossas.len(), 2, "uma conta por provedor: {contas}");
    assert!(nossas.iter().all(|a| a["status"] == "connected"));

    let (st, conta) = tela(&api, Method::POST, "whatsapp/accounts", Some(json!({
        "slug": format!("gabriel-zombee-{s}"), "owner": "gabriel", "label": "WhatsApp do Gabriel", "provider": "zombee"
    }))).await;
    assert_eq!(st, Status::OK, "{conta}");
    assert_eq!(conta["status"], "pending");

    let (st, _) = comum::corpo(
        api.http
            .post(format!("{}/v1/ingest/whatsapp/outro", api.base))
            .bearer_auth(&api.key)
            .json(&json!({}))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::NOT_FOUND);
    let eventos: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM painel.whatsapp_events WHERE payload::text LIKE $1",
    )
    .bind(format!("%M1-{s}%"))
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(eventos, 2, "todo evento fica guardado bruto");
}
