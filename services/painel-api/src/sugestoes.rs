//! Sugestões da tela vazia do Chat (`GET /v1/painel/chat/suggestions`), sempre do estado real do painel:
//! - **acontecimentos**: o que o fluxo geral guardou e pede atenção agora (tarefas travadas ou em revisão, erros das
//!   últimas 24 h, comandos parados, follow-ups vencidos do CRM, execuções em andamento);
//! - **fluxos**: os pedidos que o Gabriel repete no Chat (mensagens parecidas em conversas diferentes nos últimos
//!   60 dias), para virar atalho de um clique.
//!
//! O agrupamento dos pedidos é puro e testado aqui; as consultas ficam em `rotas/chat.rs`.
use serde::Serialize;
use serde_json::Value;
use std::collections::HashSet;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct Sugestao {
    pub titulo: String,
    pub prompt: String,
    /// Por que apareceu (linha pequena na tela).
    pub motivo: String,
}

/// Mensagem do usuário como está em `chat_messages`.
pub struct PedidoGravado {
    pub texto: String,
    pub conversa: Uuid,
}

const PALAVRAS_VAZIAS: &[&str] = &[
    "que", "para", "com", "por", "uma", "dos", "das", "nos", "nas", "não", "nao", "sim", "ele", "ela", "isso", "esse",
    "essa", "este", "esta", "aqui", "como", "mais", "mas", "sem", "sobre", "seu", "sua", "meu", "minha", "pra", "pro",
    "tem", "ter", "ser", "foi", "vai", "faz", "fazer", "quero", "favor", "the", "and", "você", "voce", "me", "lhe",
    "todo", "toda", "todos", "tudo", "cada", "ainda", "já", "agora", "hoje", "também", "tambem", "depois", "então",
];

/// Texto visível do pedido: tira o bloco `[Contexto do painel] ...` que vai junto para o Vega.
pub fn texto_do_pedido(conteudo: &Value) -> Option<String> {
    let bruto = match conteudo {
        Value::String(s) => s.clone(),
        Value::Array(blocos) => blocos
            .iter()
            .filter_map(|b| b.get("text").and_then(Value::as_str))
            .collect::<Vec<_>>()
            .join("\n"),
        _ => return None,
    };
    let limpo = if bruto.starts_with("[Contexto do painel]") {
        bruto.split_once("\n\n").map(|(_, r)| r.to_string()).unwrap_or_default()
    } else {
        bruto
    };
    let t = limpo.trim();
    (!t.is_empty()).then(|| t.to_string())
}

fn sem_acento(c: char) -> char {
    match c {
        'á' | 'à' | 'â' | 'ã' | 'ä' => 'a',
        'é' | 'è' | 'ê' | 'ë' => 'e',
        'í' | 'ì' | 'î' | 'ï' => 'i',
        'ó' | 'ò' | 'ô' | 'õ' | 'ö' => 'o',
        'ú' | 'ù' | 'û' | 'ü' => 'u',
        'ç' => 'c',
        outro => outro,
    }
}

/// Palavras que contam para comparar pedidos: minúsculas, sem acento, 3+ letras, fora das palavras vazias.
pub fn palavras(texto: &str) -> HashSet<String> {
    let vazias: HashSet<String> = PALAVRAS_VAZIAS
        .iter()
        .map(|p| p.chars().map(sem_acento).collect())
        .collect();
    texto
        .to_lowercase()
        .chars()
        .map(sem_acento)
        .map(|c| if c.is_alphanumeric() || c == '-' { c } else { ' ' })
        .collect::<String>()
        .split_whitespace()
        .filter(|p| p.chars().count() >= 3 && !vazias.contains(*p))
        .map(String::from)
        .collect()
}

fn parecidos(a: &HashSet<String>, b: &HashSet<String>) -> bool {
    let comum = a.intersection(b).count() as f64;
    let total = a.union(b).count() as f64;
    total > 0.0 && comum / total >= 0.5
}

/// Título curto do atalho: as primeiras palavras do pedido, sem pontuação no fim, até ~40 caracteres.
fn titulo_do_pedido(texto: &str) -> String {
    let mut t = String::new();
    for p in texto.split_whitespace() {
        if t.chars().count() + p.chars().count() > 40 && !t.is_empty() {
            break;
        }
        if !t.is_empty() {
            t.push(' ');
        }
        t.push_str(p);
        if t.chars().count() >= 28 {
            break;
        }
    }
    let t = t.trim_end_matches(|c: char| !c.is_alphanumeric()).to_string();
    let mut cs = t.chars();
    match cs.next() {
        Some(c) => c.to_uppercase().collect::<String>() + cs.as_str(),
        None => t,
    }
}

/// Pedidos repetidos viram atalhos. `pedidos` vem do mais novo para o mais velho; um grupo só conta com 2+ pedidos
/// em 2+ conversas diferentes (repetir na mesma conversa é insistência, não hábito). O atalho usa o pedido mais
/// recente do grupo. Os grupos maiores vêm primeiro; empate, o mais recente.
pub fn fluxos_repetidos(pedidos: &[PedidoGravado], limite: usize) -> Vec<Sugestao> {
    struct Grupo {
        palavras: HashSet<String>,
        texto: String,
        vezes: usize,
        conversas: HashSet<Uuid>,
        ordem: usize,
    }
    let mut grupos: Vec<Grupo> = Vec::new();
    for (i, p) in pedidos.iter().enumerate() {
        let ps = palavras(&p.texto);
        if ps.len() < 3 {
            continue;
        }
        match grupos.iter_mut().find(|g| parecidos(&g.palavras, &ps)) {
            Some(g) => {
                g.vezes += 1;
                g.conversas.insert(p.conversa);
            }
            None => grupos.push(Grupo {
                palavras: ps,
                texto: p.texto.clone(),
                vezes: 1,
                conversas: HashSet::from([p.conversa]),
                ordem: i,
            }),
        }
    }
    let mut bons: Vec<Grupo> = grupos
        .into_iter()
        .filter(|g| g.vezes >= 2 && g.conversas.len() >= 2)
        .collect();
    bons.sort_by(|a, b| b.vezes.cmp(&a.vezes).then(a.ordem.cmp(&b.ordem)));
    bons.into_iter()
        .take(limite)
        .map(|g| {
            let prompt: String = g.texto.chars().take(600).collect();
            Sugestao {
                titulo: titulo_do_pedido(&g.texto),
                prompt,
                motivo: format!("você pediu isso {} vezes", g.vezes),
            }
        })
        .collect()
}

fn exemplos(v: &Value) -> String {
    let lista: Vec<&str> = v
        .get("exemplos")
        .and_then(Value::as_array)
        .map(|a| a.iter().filter_map(Value::as_str).collect())
        .unwrap_or_default();
    if lista.is_empty() {
        String::new()
    } else {
        format!(" (ex.: {})", lista.join("; "))
    }
}

fn n(v: &Value, campo: &str) -> i64 {
    v.get(campo).and_then(|c| c.get("n")).and_then(Value::as_i64).unwrap_or(0)
}

/// Acontecimentos do painel que pedem atenção, do mais urgente para o menos. `dados` é o resumo da consulta.
pub fn acontecimentos(dados: &Value, projeto: Option<&str>, limite: usize) -> Vec<Sugestao> {
    let onde = projeto.map(|p| format!(" de {p}")).unwrap_or_default();
    let mut s = Vec::new();
    let erros = n(dados, "erros");
    if erros > 0 {
        let ultimo = dados
            .pointer("/erros/ultimo")
            .and_then(Value::as_str)
            .unwrap_or("");
        s.push(Sugestao {
            titulo: format!("{erros} erro{} nas últimas 24 h", if erros > 1 { "s" } else { "" }),
            prompt: format!("Nas últimas 24 h o painel{onde} registrou {erros} evento(s) de erro (o mais recente: \"{ultimo}\"). Investigue a causa de cada um, corrija o que estiver ao seu alcance e me diga o que precisa de mim."),
            motivo: "erro registrado no fluxo de eventos".into(),
        });
    }
    let travadas = n(dados, "travadas");
    if travadas > 0 {
        s.push(Sugestao {
            titulo: format!("Destravar {travadas} tarefa{}", if travadas > 1 { "s" } else { "" }),
            prompt: format!("Há {travadas} tarefa(s){onde} bloqueadas ou com falha{}. Veja o motivo de cada uma e destrave o que der; o que depender de mim, me diga.", exemplos(&dados["travadas"])),
            motivo: "tarefas bloqueadas ou com falha".into(),
        });
    }
    let comandos = n(dados, "comandos");
    if comandos > 0 {
        s.push(Sugestao {
            titulo: format!("{comandos} comando{} sem resposta", if comandos > 1 { "s" } else { "" }),
            prompt: format!("Há {comandos} comando(s) para os agentes parados há mais de 30 minutos sem resposta. Veja se o Grok está no ar, o que travou e reenvie ou cancele o que for preciso."),
            motivo: "comandos parados na caixa de saída".into(),
        });
    }
    let revisao = n(dados, "revisao");
    if revisao > 0 {
        s.push(Sugestao {
            titulo: format!("Revisar {revisao} entrega{}", if revisao > 1 { "s" } else { "" }),
            prompt: format!("Há {revisao} tarefa(s){onde} em revisão{}. Confira as evidências de cada uma e feche ou devolva com o que falta.", exemplos(&dados["revisao"])),
            motivo: "tarefas esperando revisão".into(),
        });
    }
    let followups = n(dados, "followups");
    if followups > 0 {
        s.push(Sugestao {
            titulo: format!("{followups} follow-up{} vencido{}", if followups > 1 { "s" } else { "" }, if followups > 1 { "s" } else { "" }),
            prompt: format!("No CRM, {followups} negócio(s) estão com o próximo passo vencido{}. Me diga o que fazer em cada um e já atualize a esteira.", exemplos(&dados["followups"])),
            motivo: "próximo passo do CRM vencido".into(),
        });
    }
    let rodando = n(dados, "execucoes");
    if rodando > 0 {
        s.push(Sugestao {
            titulo: format!("Acompanhar {rodando} execuç{}", if rodando > 1 { "ões" } else { "ão" }),
            prompt: format!("Há {rodando} execução(ões){onde} em andamento nos agentes. Me diga como está cada uma, o que já entregou e se alguma está parada."),
            motivo: "agentes trabalhando agora".into(),
        });
    }
    s.truncate(limite);
    s
}

#[cfg(test)]
mod testes {
    use super::*;
    use serde_json::json;

    fn pedido(t: &str, c: u128) -> PedidoGravado {
        PedidoGravado { texto: t.into(), conversa: Uuid::from_u128(c) }
    }

    #[test]
    fn tira_o_contexto_do_painel() {
        let c = json!([{ "type": "text", "text": "[Contexto do painel] Tela: CRM.\nAberto: x\n\nRevise o PR da IOCUS" }]);
        assert_eq!(texto_do_pedido(&c).as_deref(), Some("Revise o PR da IOCUS"));
        assert_eq!(texto_do_pedido(&json!("oi")).as_deref(), Some("oi"));
        assert_eq!(texto_do_pedido(&json!(null)), None);
    }

    #[test]
    fn agrupa_pedidos_parecidos_de_conversas_diferentes() {
        let pedidos = vec![
            pedido("Rode os testes do painel-api e me diga o que quebrou", 1),
            pedido("Resumo do CRM desta semana", 2),
            pedido("rode os testes do painel api e diga o que quebrou hoje", 3),
            pedido("Rode os testes do painel-api e diga o que quebrou", 4),
            pedido("Resumo do CRM desta semana por favor", 2),
        ];
        let f = fluxos_repetidos(&pedidos, 3);
        assert_eq!(f.len(), 1, "o CRM repetiu só na mesma conversa: {f:?}");
        assert_eq!(f[0].motivo, "você pediu isso 3 vezes");
        assert_eq!(f[0].prompt, "Rode os testes do painel-api e me diga o que quebrou");
        assert!(f[0].titulo.starts_with("Rode os testes"));
    }

    #[test]
    fn pedidos_curtos_nao_viram_atalho() {
        let pedidos = vec![pedido("ok", 1), pedido("ok", 2), pedido("sim, pode", 3), pedido("sim pode", 4)];
        assert!(fluxos_repetidos(&pedidos, 3).is_empty());
    }

    #[test]
    fn acontecimentos_em_ordem_de_urgencia() {
        let d = json!({
            "erros": { "n": 2, "ultimo": "Falha no deploy" },
            "travadas": { "n": 1, "exemplos": ["Corrigir login"] },
            "comandos": { "n": 0 },
            "revisao": { "n": 3, "exemplos": ["A", "B"] },
            "followups": { "n": 0 },
            "execucoes": { "n": 1 }
        });
        let s = acontecimentos(&d, Some("IOCUS"), 3);
        assert_eq!(s.len(), 3);
        assert_eq!(s[0].titulo, "2 erros nas últimas 24 h");
        assert!(s[0].prompt.contains("Falha no deploy"));
        assert_eq!(s[1].titulo, "Destravar 1 tarefa");
        assert!(s[1].prompt.contains("de IOCUS") && s[1].prompt.contains("Corrigir login"));
        assert_eq!(s[2].titulo, "Revisar 3 entregas");
        assert!(acontecimentos(&json!({}), None, 3).is_empty());
    }
}
