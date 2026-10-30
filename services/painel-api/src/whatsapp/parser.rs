//! Leitura do arquivo de "Exportar conversa" do WhatsApp (Android e iPhone, pt-BR e inglês, `.txt` ou `.zip`).
//! - Android: `30/10/2026 14:05 - Fulano: texto` (ano com 2 ou 4 dígitos, vírgula opcional, sistema sem autor).
//! - iPhone:  `[30/10/2026, 14:05:33] Fulano: texto` (marcas invisíveis U+200E; sistema e anexos começam por elas).
//!
//! Mensagem de várias linhas = linhas sem cabeçalho somadas à anterior. Ordem dia/mês detectada pelo arquivo
//! (pt-BR é dia primeiro). Mídia vira só referência (nome, tipo e se o arquivo estava no zip).
use chrono::{NaiveDate, NaiveDateTime};
use regex::Regex;
use std::{collections::HashSet, io::Read, sync::LazyLock};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Formato {
    Android,
    Ios,
}

impl Formato {
    pub fn nome(self) -> &'static str {
        match self {
            Formato::Android => "android",
            Formato::Ios => "ios",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Tipo {
    Texto,
    Midia,
    Sistema,
    Apagada,
}

impl Tipo {
    pub fn nome(&self) -> &'static str {
        match self {
            Tipo::Texto => "text",
            Tipo::Midia => "media",
            Tipo::Sistema => "system",
            Tipo::Apagada => "deleted",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Midia {
    pub arquivo: Option<String>,
    pub tipo: &'static str,
    pub no_arquivo: bool,
}

#[derive(Clone, Debug)]
pub struct Mensagem {
    pub quando: NaiveDateTime,
    pub autor: Option<String>,
    pub tipo: Tipo,
    pub texto: Option<String>,
    pub midia: Option<Midia>,
    pub editada: bool,
}

#[derive(Debug)]
pub struct Conversa {
    pub formato: Formato,
    pub mensagens: Vec<Mensagem>,
    /// Linhas antes do primeiro cabeçalho (ignoradas) — vira aviso.
    pub ignoradas: usize,
}

const HORA: &str = r"(\d{1,2}):(\d{2})(?::(\d{2}))?(?: ?([AaPp])\.? ?[Mm]\.?)?";
static IOS: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(&format!(
        r"^\[(\d{{1,2}})[/.-](\d{{1,2}})[/.-](\d{{2,4}}),? {HORA}\] (.*)$"
    ))
    .unwrap()
});
static ANDROID: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(&format!(
        r"^(\d{{1,2}})[/.-](\d{{1,2}})[/.-](\d{{2,4}}),? {HORA} [-–] (.*)$"
    ))
    .unwrap()
});
static OMITIDA: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(
        r"(?i)^(?:<\s*(?:m[ií]dia oculta|media omitted|arquivo de m[ií]dia oculto)\s*>|(imagem|foto|v[ií]deo|[áa]udio|figurinha|documento|gif|image|photo|video|audio|sticker|document|cart[ãa]o de contato|contact card)\s+(?:ocultad[oa]|omitid[oa]|omitted))$",
    )
    .unwrap()
});
static ANEXO_IOS: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"(?i)<(?:anexado|attached):\s*([^>]+)>").unwrap());
static ANEXO_ANDROID: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?is)^(.+?\.[A-Za-z0-9]{1,5}) \((?:arquivo anexado|file attached)\)\s*(.*)$")
        .unwrap()
});
static APAGADA: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)^(?:(?:esta|essa) mensagem foi apagada|mensagem apagada|voc[êe] apagou esta mensagem|this message was deleted|you deleted this message)\.?$").unwrap()
});
/// "Fulano (1)" quando o celular salva o arquivo duas vezes.
static COPIA: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"\s*\(\d+\)$").unwrap());
static EDITADA: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)\s*<\s*(?:mensagem editada|this message was edited)\s*>\s*$").unwrap()
});

/// Tira as marcas invisíveis de direção e o BOM; espaços especiais viram espaço comum.
fn limpar(s: &str) -> String {
    s.chars()
        .filter(|c| {
            !matches!(
                c,
                '\u{200e}' | '\u{200f}' | '\u{202a}'..='\u{202e}' | '\u{feff}'
            )
        })
        .map(|c| {
            if matches!(c, '\u{202f}' | '\u{00a0}') {
                ' '
            } else {
                c
            }
        })
        .collect()
}

struct Cabecalho {
    a: u32,
    b: u32,
    ano: i32,
    h: u32,
    min: u32,
    seg: u32,
    resto: String,
    /// O resto começava com marca invisível (iPhone: sistema ou anexo).
    marcado: bool,
}

fn cabecalho(linha_bruta: &str, re: &Regex) -> Option<Cabecalho> {
    let linha = limpar(linha_bruta);
    let c = re.captures(&linha)?;
    let n = |i: usize| c.get(i).and_then(|m| m.as_str().parse::<u32>().ok());
    let mut ano = n(3)? as i32;
    if ano < 100 {
        ano += 2000;
    }
    let mut h = n(4)?;
    if let Some(ap) = c.get(7).map(|m| m.as_str().to_ascii_lowercase()) {
        if ap == "p" && h < 12 {
            h += 12;
        } else if ap == "a" && h == 12 {
            h = 0;
        }
    }
    let resto = c.get(8)?.as_str().to_string();
    // onde o resto começa na linha bruta: a marca invisível do iPhone vem logo depois de "Autor: " ou do "] "
    let marcado = linha_bruta.contains(": \u{200e}") || linha_bruta.contains("] \u{200e}");
    Some(Cabecalho {
        a: n(1)?,
        b: n(2)?,
        ano,
        h,
        min: n(5)?,
        seg: n(6).unwrap_or(0),
        resto,
        marcado,
    })
}

fn tipo_por_extensao(nome: &str) -> &'static str {
    let ext = nome
        .rsplit('.')
        .next()
        .unwrap_or_default()
        .to_ascii_lowercase();
    let maiusculo = nome.to_ascii_uppercase();
    if maiusculo.contains("STICKER") || maiusculo.starts_with("STK-") {
        return "sticker";
    }
    match ext.as_str() {
        "jpg" | "jpeg" | "png" | "heic" | "gif" => "image",
        "webp" => "sticker",
        "mp4" | "mov" | "3gp" | "avi" | "mkv" => "video",
        "opus" | "ogg" | "m4a" | "mp3" | "aac" | "amr" | "wav" => "audio",
        "vcf" => "contact",
        "pdf" | "doc" | "docx" | "xls" | "xlsx" | "ppt" | "pptx" | "txt" | "csv" | "zip"
        | "odt" => "document",
        _ => "file",
    }
}

fn tipo_por_palavra(p: &str) -> &'static str {
    let p = p.to_lowercase();
    if p.starts_with("imag") || p.starts_with("foto") || p.starts_with("photo") {
        "image"
    } else if p.starts_with("v") {
        "video"
    } else if p.starts_with('á') || p.starts_with('a') && !p.starts_with("arq") {
        "audio"
    } else if p.starts_with("fig") || p.starts_with("sti") {
        "sticker"
    } else if p.starts_with("gif") {
        "image"
    } else if p.starts_with("cart") || p.starts_with("contact") {
        "contact"
    } else if p.starts_with("doc") {
        "document"
    } else {
        "file"
    }
}

/// Separa autor e texto (`Autor: texto`); sem autor plausível, é mensagem de sistema.
fn autor_e_texto(resto: &str) -> (Option<String>, String) {
    if let Some((autor, texto)) = resto.split_once(": ") {
        let autor = autor.trim();
        if !autor.is_empty()
            && autor.chars().count() <= 80
            && !autor.contains('"')
            && !autor.contains('“')
        {
            return (Some(autor.to_string()), texto.to_string());
        }
    }
    if let Some(autor) = resto.strip_suffix(':') {
        // "Fulano:" com o texto começando na linha seguinte
        if !autor.trim().is_empty() && autor.chars().count() <= 80 {
            return (Some(autor.trim().to_string()), String::new());
        }
    }
    (None, resto.to_string())
}

/// Decide o tipo de uma mensagem já completa (todas as linhas).
fn classificar(m: &mut Mensagem, marcado: bool, arquivos: &HashSet<String>) {
    let mut texto = m.texto.take().unwrap_or_default();
    if EDITADA.is_match(&texto) {
        texto = EDITADA.replace(&texto, "").into_owned();
        m.editada = true;
    }
    let texto_limpo = texto.trim().to_string();
    if m.autor.is_none() {
        m.tipo = Tipo::Sistema;
        m.texto = Some(texto_limpo);
        return;
    }
    if let Some(c) = ANEXO_IOS.captures(&texto_limpo) {
        let nome = c[1].trim().to_string();
        let legenda = ANEXO_IOS.replace(&texto_limpo, "").trim().to_string();
        m.tipo = Tipo::Midia;
        m.midia = Some(Midia {
            tipo: tipo_por_extensao(&nome),
            no_arquivo: arquivos.contains(&nome),
            arquivo: Some(nome),
        });
        m.texto = Some(legenda).filter(|s| !s.is_empty());
        return;
    }
    if let Some(c) = ANEXO_ANDROID.captures(&texto_limpo) {
        let nome = c[1].trim().to_string();
        let legenda = c[2].trim().to_string();
        m.tipo = Tipo::Midia;
        m.midia = Some(Midia {
            tipo: tipo_por_extensao(&nome),
            no_arquivo: arquivos.contains(&nome),
            arquivo: Some(nome),
        });
        m.texto = Some(legenda).filter(|s| !s.is_empty());
        return;
    }
    if let Some(c) = OMITIDA.captures(&texto_limpo) {
        m.tipo = Tipo::Midia;
        m.midia = Some(Midia {
            arquivo: None,
            tipo: c
                .get(1)
                .map(|p| tipo_por_palavra(p.as_str()))
                .unwrap_or("file"),
            no_arquivo: false,
        });
        m.texto = None;
        return;
    }
    if APAGADA.is_match(&texto_limpo) {
        m.tipo = Tipo::Apagada;
        m.texto = None;
        return;
    }
    if marcado {
        // iPhone: texto marcado que não é anexo = aviso do sistema ("As mensagens e as chamadas são protegidas…")
        m.tipo = Tipo::Sistema;
        m.autor = None;
    }
    m.texto = Some(texto_limpo).filter(|s| !s.is_empty());
}

/// Lê o texto da exportação. `arquivos` = nomes que vieram no zip (para marcar `in_file`).
pub fn ler_txt(texto: &str, arquivos: &HashSet<String>) -> Result<Conversa, String> {
    let linhas: Vec<&str> = texto
        .split('\n')
        .map(|l| l.trim_end_matches('\r'))
        .collect();
    let amostra = linhas.iter().take(400);
    let (mut ios, mut android) = (0, 0);
    for l in amostra {
        if cabecalho(l, &IOS).is_some() {
            ios += 1;
        } else if cabecalho(l, &ANDROID).is_some() {
            android += 1;
        }
    }
    if ios == 0 && android == 0 {
        return Err(
            "Não reconheci o formato: o arquivo não parece uma exportação de conversa do WhatsApp"
                .into(),
        );
    }
    let (formato, re) = if ios > android {
        (Formato::Ios, &*IOS)
    } else {
        (Formato::Android, &*ANDROID)
    };

    // primeira passada: cabeçalhos (para decidir dia/mês) e linhas de continuação
    let mut blocos: Vec<(Cabecalho, Vec<String>)> = Vec::new();
    let mut ignoradas = 0;
    for l in &linhas {
        match cabecalho(l, re) {
            Some(c) => blocos.push((c, Vec::new())),
            None => match blocos.last_mut() {
                Some((_, extra)) => extra.push(limpar(l)),
                None => {
                    if !l.trim().is_empty() {
                        ignoradas += 1;
                    }
                }
            },
        }
    }
    let dia_primeiro = if blocos.iter().any(|(c, _)| c.a > 12) {
        true
    } else {
        !blocos.iter().any(|(c, _)| c.b > 12)
    };

    let mut mensagens = Vec::with_capacity(blocos.len());
    for (c, extra) in blocos {
        let (dia, mes) = if dia_primeiro { (c.a, c.b) } else { (c.b, c.a) };
        let Some(quando) =
            NaiveDate::from_ymd_opt(c.ano, mes, dia).and_then(|d| d.and_hms_opt(c.h, c.min, c.seg))
        else {
            continue;
        };
        let (autor, primeira) = autor_e_texto(&c.resto);
        let mut corpo = primeira;
        for e in extra {
            corpo.push('\n');
            corpo.push_str(&e);
        }
        let mut m = Mensagem {
            quando,
            autor,
            tipo: Tipo::Texto,
            texto: Some(corpo.trim_end().to_string()),
            midia: None,
            editada: false,
        };
        classificar(&mut m, c.marcado, arquivos);
        mensagens.push(m);
    }
    if mensagens.is_empty() {
        return Err("O arquivo não tem nenhuma mensagem com data válida".into());
    }
    Ok(Conversa {
        formato,
        mensagens,
        ignoradas,
    })
}

/// Abre o zip da exportação: devolve (texto da conversa, nome do .txt, nomes dos outros arquivos).
pub fn ler_zip(bytes: &[u8]) -> Result<(String, String, Vec<String>), String> {
    let mut z = zip::ZipArchive::new(std::io::Cursor::new(bytes))
        .map_err(|e| format!("Zip inválido: {e}"))?;
    let mut nomes = Vec::new();
    let mut txt: Option<(usize, String)> = None;
    for i in 0..z.len() {
        let f = z.by_index(i).map_err(|e| format!("Zip inválido: {e}"))?;
        if f.is_dir() {
            continue;
        }
        let nome = f.name().rsplit('/').next().unwrap_or_default().to_string();
        let eh_conversa = nome.to_lowercase().ends_with(".txt")
            && (nome == "_chat.txt" || nome.to_lowercase().contains("whatsapp") || txt.is_none());
        if eh_conversa
            && (txt.is_none() || nome == "_chat.txt" || nome.to_lowercase().contains("whatsapp"))
        {
            if let Some((_, antigo)) = txt.take() {
                nomes.push(antigo);
            }
            txt = Some((i, nome));
        } else {
            nomes.push(nome);
        }
    }
    let (i, nome) = txt.ok_or("O zip não tem o .txt da conversa")?;
    let mut f = z.by_index(i).map_err(|e| format!("Zip inválido: {e}"))?;
    let mut bruto = Vec::new();
    f.read_to_end(&mut bruto)
        .map_err(|e| format!("Não consegui ler {nome}: {e}"))?;
    Ok((String::from_utf8_lossy(&bruto).into_owned(), nome, nomes))
}

/// Nome da conversa a partir do nome do arquivo ("Conversa do WhatsApp com Fulano.txt" → "Fulano").
pub fn titulo_do_arquivo(nome: &str) -> Option<String> {
    let base = nome.rsplit(['/', '\\']).next().unwrap_or(nome);
    let base = base.rsplit_once('.').map(|(b, _)| b).unwrap_or(base);
    let base = limpar(base);
    for prefixo in [
        "Conversa do WhatsApp com ",
        "Conversa do WhatsApp - ",
        "WhatsApp Chat with ",
        "WhatsApp Chat - ",
        "Chat de WhatsApp con ",
    ] {
        if let Some(t) = base.strip_prefix(prefixo) {
            let t = t.trim();
            // "Fulano (1)" quando o celular salva duas vezes
            let t = COPIA.replace(t, "").to_string();
            return Some(t).filter(|t| !t.is_empty());
        }
    }
    None
}

#[cfg(test)]
mod testes {
    use super::*;

    fn sem() -> HashSet<String> {
        HashSet::new()
    }

    #[test]
    fn android_com_varias_linhas_sistema_e_midia() {
        let t = "30/10/2026 09:00 - As mensagens e as chamadas são protegidas com a criptografia de ponta a ponta.\n\
                 30/10/2026 09:01 - Fulano Teste: Bom dia!\nSegunda linha\n\nquarta linha\n\
                 30/10/2026 09:02 - Bruno Sabino: <Mídia oculta>\n\
                 30/10/2026 09:03 - Fulano Teste: IMG-20261030-WA0001.jpg (arquivo anexado)\nlegenda da foto\n\
                 30/10/2026 09:04 - Fulano Teste: Mensagem apagada\n\
                 30/10/2026 09:05 - Bruno Sabino: combinado <Mensagem editada>\n\
                 30/10/2026 09:06 - Fulano Teste mudou o assunto de \"A: B\" para \"C\"\n";
        let mut zip = sem();
        zip.insert("IMG-20261030-WA0001.jpg".to_string());
        let c = ler_txt(t, &zip).unwrap();
        assert_eq!(c.formato, Formato::Android);
        assert_eq!(c.mensagens.len(), 7);
        assert_eq!(c.mensagens[0].tipo, Tipo::Sistema);
        assert_eq!(
            c.mensagens[1].texto.as_deref(),
            Some("Bom dia!\nSegunda linha\n\nquarta linha")
        );
        assert_eq!(c.mensagens[2].tipo, Tipo::Midia);
        assert_eq!(c.mensagens[3].midia.as_ref().unwrap().tipo, "image");
        assert!(c.mensagens[3].midia.as_ref().unwrap().no_arquivo);
        assert_eq!(c.mensagens[3].texto.as_deref(), Some("legenda da foto"));
        assert_eq!(c.mensagens[4].tipo, Tipo::Apagada);
        assert!(c.mensagens[5].editada);
        assert_eq!(c.mensagens[5].texto.as_deref(), Some("combinado"));
        assert_eq!(c.mensagens[6].tipo, Tipo::Sistema);
        assert_eq!(c.mensagens[1].quando.to_string(), "2026-10-30 09:01:00");
    }

    #[test]
    fn android_ano_curto_virgula_e_dia_maior_que_doze() {
        let t = "\u{feff}5/3/26, 14:05 - Fulano: oi\r\n13/3/26, 08:00 - Gabriel: olá\r\n";
        let c = ler_txt(t, &sem()).unwrap();
        assert_eq!(c.mensagens[0].quando.to_string(), "2026-03-05 14:05:00");
        assert_eq!(c.mensagens[1].quando.to_string(), "2026-03-13 08:00:00");
    }

    #[test]
    fn iphone_com_marcas_anexos_e_sistema() {
        let t = "[30/10/2026, 14:05:33] Grupo Teste: \u{200e}As mensagens e as chamadas são protegidas com a criptografia de ponta a ponta.\n\
                 [30/10/2026, 14:06:00] Fulano: Oi, tudo bem?\n\
                 \u{200e}[30/10/2026, 14:07:10] Fulano: \u{200e}imagem ocultada\n\
                 \u{200e}[30/10/2026, 14:08:00] Bruno Sabino: \u{200e}<anexado: 00000012-PHOTO-2026-10-30-14-08-00.jpg>\n\
                 [30/10/2026, 14:09:00] Bruno Sabino: Proposta.pdf • 3 páginas \u{200e}<anexado: 00000013-Proposta.pdf>\n\
                 [30/10/2026, 14:10:00] Fulano: \u{200e}áudio ocultado\n\
                 [30/10/2026, 2:11:00\u{202f}PM] Fulano: linha 1\nlinha 2\n";
        let c = ler_txt(t, &sem()).unwrap();
        assert_eq!(c.formato, Formato::Ios);
        assert_eq!(c.mensagens[0].tipo, Tipo::Sistema);
        assert!(c.mensagens[0].autor.is_none());
        assert_eq!(c.mensagens[1].texto.as_deref(), Some("Oi, tudo bem?"));
        assert_eq!(c.mensagens[2].midia.as_ref().unwrap().tipo, "image");
        assert_eq!(
            c.mensagens[3].midia.as_ref().unwrap().arquivo.as_deref(),
            Some("00000012-PHOTO-2026-10-30-14-08-00.jpg")
        );
        assert_eq!(c.mensagens[4].midia.as_ref().unwrap().tipo, "document");
        assert_eq!(
            c.mensagens[4].texto.as_deref(),
            Some("Proposta.pdf • 3 páginas")
        );
        assert_eq!(c.mensagens[5].midia.as_ref().unwrap().tipo, "audio");
        assert_eq!(c.mensagens[6].quando.to_string(), "2026-10-30 14:11:00");
        assert_eq!(c.mensagens[6].texto.as_deref(), Some("linha 1\nlinha 2"));
    }

    #[test]
    fn ordem_mes_dia_quando_o_arquivo_mostra() {
        let t = "10/30/26, 9:00 AM - Fulano: hi\n10/31/26, 12:30 PM - Fulano: there\n";
        let c = ler_txt(t, &sem()).unwrap();
        assert_eq!(c.mensagens[0].quando.to_string(), "2026-10-30 09:00:00");
        assert_eq!(c.mensagens[1].quando.to_string(), "2026-10-31 12:30:00");
    }

    #[test]
    fn arquivo_que_nao_e_conversa() {
        assert!(ler_txt("isto não é\numa conversa", &sem()).is_err());
    }

    #[test]
    fn titulos_pelo_nome_do_arquivo() {
        assert_eq!(
            titulo_do_arquivo("Conversa do WhatsApp com Fulano Teste.txt").as_deref(),
            Some("Fulano Teste")
        );
        assert_eq!(
            titulo_do_arquivo("WhatsApp Chat - Loja X (1).zip").as_deref(),
            Some("Loja X")
        );
        assert_eq!(titulo_do_arquivo("_chat.txt"), None);
    }

    #[test]
    fn zip_com_anexos() {
        use std::io::Write;
        let mut buf = std::io::Cursor::new(Vec::new());
        {
            let mut z = zip::ZipWriter::new(&mut buf);
            let o = zip::write::SimpleFileOptions::default()
                .compression_method(zip::CompressionMethod::Deflated);
            z.start_file("00000012-PHOTO-2026-10-30-14-08-00.jpg", o)
                .unwrap();
            z.write_all(b"jpg").unwrap();
            z.start_file("_chat.txt", o).unwrap();
            z.write_all("[30/10/2026, 14:08:00] Bruno: \u{200e}<anexado: 00000012-PHOTO-2026-10-30-14-08-00.jpg>\n".as_bytes())
                .unwrap();
            z.finish().unwrap();
        }
        let (txt, nome, arquivos) = ler_zip(buf.get_ref()).unwrap();
        assert_eq!(nome, "_chat.txt");
        assert_eq!(
            arquivos,
            vec!["00000012-PHOTO-2026-10-30-14-08-00.jpg".to_string()]
        );
        let c = ler_txt(&txt, &arquivos.into_iter().collect()).unwrap();
        assert!(c.mensagens[0].midia.as_ref().unwrap().no_arquivo);
    }
}
