//! Ingestão ao vivo: traduz o corpo de cada provedor para o pedido de `painel.whatsapp_ingest`.
//! - `periskope`: webhook da Periskope (`event` + `data` com `message_id`, `chat_id`, `org_phone`, `from_me`…). Os nomes
//!   de campo variam entre versões; tentamos os conhecidos e o evento bruto fica em `whatsapp_events` para reprocessar.
//!   **Conferir no primeiro evento real.**
//! - `zombee` e `webhook`: o formato genérico do contrato (`account`, `chat`, `messages`), quase sem tradução.
use chrono::{DateTime, TimeZone, Utc};
use serde_json::{json, Map, Value};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Provedor {
    Periskope,
    Zombee,
    Webhook,
}

impl Provedor {
    pub fn de(nome: &str) -> Option<Self> {
        match nome {
            "periskope" => Some(Self::Periskope),
            "zombee" => Some(Self::Zombee),
            "webhook" => Some(Self::Webhook),
            _ => None,
        }
    }
    pub fn nome(self) -> &'static str {
        match self {
            Self::Periskope => "periskope",
            Self::Zombee => "zombee",
            Self::Webhook => "webhook",
        }
    }
}

/// Primeiro campo presente (texto ou número) entre os nomes dados.
fn campo<'a>(v: &'a Value, nomes: &[&str]) -> Option<&'a Value> {
    nomes
        .iter()
        .filter_map(|n| v.get(*n))
        .find(|x| !x.is_null())
}

fn texto(v: &Value, nomes: &[&str]) -> Option<String> {
    campo(v, nomes).and_then(|x| match x {
        Value::String(s) if !s.trim().is_empty() => Some(s.trim().to_string()),
        Value::Number(n) => Some(n.to_string()),
        // ids do whatsapp-web.js: {"_serialized": "..."} ou {"id": "..."}
        Value::Object(o) => o
            .get("_serialized")
            .or_else(|| o.get("id"))
            .and_then(Value::as_str)
            .map(String::from),
        _ => None,
    })
}

fn booleano(v: &Value, nomes: &[&str]) -> Option<bool> {
    campo(v, nomes).and_then(|x| {
        x.as_bool()
            .or_else(|| x.as_str().map(|s| s == "true" || s == "1"))
    })
}

/// "5511999990000@c.us" → "+5511999990000"; grupos e ids sem número → None.
fn telefone(s: &str) -> Option<String> {
    let base = s.split('@').next().unwrap_or_default();
    let d: String = base.chars().filter(char::is_ascii_digit).collect();
    (d.len() >= 8 && !s.ends_with("@g.us")).then(|| format!("+{d}"))
}

/// Data em segundos, milissegundos ou texto ISO.
fn data(v: &Value) -> Option<String> {
    match v {
        Value::Number(n) => {
            let x = n.as_f64()?;
            let seg = if x > 1e12 { x / 1000.0 } else { x };
            Utc.timestamp_opt(seg as i64, 0)
                .single()
                .map(|d| d.to_rfc3339())
        }
        Value::String(s) => match s.parse::<f64>() {
            Ok(x) => data(&json!(x)),
            Err(_) => DateTime::parse_from_rfc3339(s)
                .ok()
                .map(|d| d.to_rfc3339())
                .or_else(|| Some(s.clone())),
        },
        _ => None,
    }
}

fn tipo_da_midia(t: &str) -> &'static str {
    match t {
        "image" => "image",
        "video" => "video",
        "audio" | "ptt" | "voice" => "audio",
        "document" | "file" => "document",
        "sticker" => "sticker",
        "vcard" | "contact" | "multi_vcard" => "contact",
        _ => "file",
    }
}

/// Webhook da Periskope → pedido do `whatsapp_ingest`. `Ok(None)` = evento que não é mensagem (ignorado).
pub fn periskope(corpo: &Value) -> Result<Option<Value>, String> {
    if let Some(ev) = texto(corpo, &["event", "event_type", "type"]) {
        let ev = ev.to_lowercase();
        if !ev.contains("message") {
            return Ok(None);
        }
    }
    let d = campo(corpo, &["data", "message", "payload"]).unwrap_or(corpo);
    let chat_id =
        texto(d, &["chat_id", "chatId", "from_chat", "remote_jid"]).ok_or("evento sem chat_id")?;
    let grupo =
        chat_id.ends_with("@g.us") || booleano(d, &["is_group", "isGroup"]).unwrap_or(false);
    let org =
        texto(d, &["org_phone", "orgPhone"]).or_else(|| texto(corpo, &["org_phone", "orgPhone"]));
    let tipo_msg = texto(d, &["message_type", "type"])
        .unwrap_or_else(|| "chat".into())
        .to_lowercase();
    let apagada =
        booleano(d, &["is_deleted", "isDeleted"]).unwrap_or(false) || tipo_msg == "revoked";
    let midia = campo(d, &["media"]).filter(|m| m.is_object());
    let kind = if apagada {
        "deleted"
    } else if matches!(
        tipo_msg.as_str(),
        "e2e_notification" | "notification" | "gp2" | "notification_template" | "call_log"
    ) {
        "system"
    } else if midia.is_some()
        || booleano(d, &["has_media", "hasMedia"]).unwrap_or(false)
        || !matches!(tipo_msg.as_str(), "chat" | "text")
    {
        "media"
    } else {
        "text"
    };
    let mut msg = Map::new();
    msg.insert(
        "external_id".into(),
        json!(texto(d, &["message_id", "messageId", "id"])),
    );
    msg.insert(
        "sent_at".into(),
        json!(campo(d, &["timestamp", "sent_at", "created_at", "t"])
            .and_then(data)
            .unwrap_or_else(|| Utc::now().to_rfc3339())),
    );
    msg.insert(
        "from_us".into(),
        json!(booleano(d, &["from_me", "fromMe"]).unwrap_or(false)),
    );
    msg.insert(
        "author_name".into(),
        json!(texto(
            d,
            &["sender_name", "notify_name", "notifyName", "author_name"]
        )),
    );
    msg.insert(
        "author_phone".into(),
        json!(texto(d, &["sender_phone", "author", "sender"]).and_then(|s| telefone(&s))),
    );
    msg.insert("kind".into(), json!(kind));
    msg.insert("body".into(), json!(texto(d, &["body", "text", "caption"])));
    if kind == "media" {
        let m = midia.cloned().unwrap_or(Value::Null);
        msg.insert(
            "media".into(),
            json!({
                "filename": texto(&m, &["filename", "file_name", "name"]),
                "type": tipo_da_midia(&tipo_msg),
                "mime": texto(&m, &["mimetype", "mime_type", "mime"]),
                "url": texto(&m, &["path", "url", "link"]),
                "size": campo(&m, &["size", "filesize"]),
            }),
        );
    }
    Ok(Some(json!({
        "source": "periskope",
        "account": org.as_deref().map(|o| json!({ "phone": telefone(o).unwrap_or_else(|| o.to_string()), "external_id": o })),
        "chat": {
            "external_id": chat_id,
            "title": texto(d, &["chat_name", "chatName", "group_name"]).or_else(|| (!grupo).then(|| texto(d, &["contact_name", "notify_name", "sender_name"])).flatten()),
            "is_group": grupo,
            "contact_name": (!grupo).then(|| texto(d, &["contact_name", "chat_name", "notify_name", "sender_name"])).flatten(),
            "contact_phone": (!grupo).then(|| telefone(&chat_id)).flatten(),
        },
        "messages": [Value::Object(msg)],
    })))
}

/// Formato genérico (agentes do Zombee e webhook): valida o mínimo e marca a origem.
pub fn generico(p: Provedor, corpo: &Value) -> Result<Option<Value>, String> {
    let chat = corpo
        .get("chat")
        .filter(|c| c.is_object())
        .ok_or("falta o objeto chat")?;
    if texto(chat, &["external_id"]).is_none() {
        return Err("falta chat.external_id".into());
    }
    let msgs = corpo
        .get("messages")
        .and_then(Value::as_array)
        .ok_or("falta a lista messages")?;
    if msgs.is_empty() {
        return Ok(None);
    }
    if msgs.len() > 2000 {
        return Err("no máximo 2000 mensagens por chamada".into());
    }
    let mut p_ = corpo.as_object().cloned().unwrap_or_default();
    p_.insert("source".into(), json!(p.nome()));
    p_.remove("import");
    Ok(Some(Value::Object(p_)))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn periskope_mensagem_de_texto_e_midia() {
        let ev = json!({ "event": "message.created", "data": {
            "message_id": "true_5511988887777@c.us_ABC", "chat_id": "5511988887777@c.us", "org_phone": "5511999990000@c.us",
            "from_me": false, "sender_phone": "5511988887777@c.us", "body": "pode mandar", "timestamp": 1761840000,
            "message_type": "chat", "notify_name": "Fulano" } });
        let p = periskope(&ev).unwrap().unwrap();
        assert_eq!(p["account"]["phone"], "+5511999990000");
        assert_eq!(p["chat"]["contact_phone"], "+5511988887777");
        assert_eq!(p["chat"]["contact_name"], "Fulano");
        assert_eq!(p["messages"][0]["kind"], "text");
        assert_eq!(p["messages"][0]["sent_at"], "2025-10-30T16:00:00+00:00");

        let img = json!({ "event": "message.created", "data": { "id": { "_serialized": "X1" }, "chat_id": "1203630@g.us",
            "from_me": true, "message_type": "image", "media": { "path": "https://x/y.jpg", "mimetype": "image/jpeg" },
            "timestamp": "2026-10-30T10:00:00-03:00" } });
        let p = periskope(&img).unwrap().unwrap();
        assert_eq!(p["chat"]["is_group"], true);
        assert_eq!(p["messages"][0]["external_id"], "X1");
        assert_eq!(p["messages"][0]["media"]["type"], "image");
        assert_eq!(p["messages"][0]["media"]["url"], "https://x/y.jpg");
    }

    #[test]
    fn periskope_evento_que_nao_e_mensagem() {
        assert!(periskope(&json!({ "event": "chat.updated", "data": {} }))
            .unwrap()
            .is_none());
        assert!(periskope(&json!({ "event": "message.created", "data": {} })).is_err());
    }

    #[test]
    fn generico_valida() {
        assert!(generico(Provedor::Zombee, &json!({ "messages": [] })).is_err());
        let ok = generico(Provedor::Zombee, &json!({ "chat": { "external_id": "x" }, "messages": [{ "sent_at": "2026-10-30T10:00:00Z" }] }))
            .unwrap()
            .unwrap();
        assert_eq!(ok["source"], "zombee");
    }
}
