use chrono::{DateTime, Utc};
use serde::{Deserialize, Deserializer, Serialize};

pub const FOLDER_MIME_TYPE: &str = "application/vnd.google-apps.folder";

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DriveFile {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub mime_type: String,
    #[serde(default, deserialize_with = "deserialize_size")]
    pub size: Option<u64>,
    #[serde(default)]
    pub modified_time: Option<DateTime<Utc>>,
    #[serde(default)]
    pub web_view_link: Option<String>,
    #[serde(default)]
    pub parents: Option<Vec<String>>,
}

fn deserialize_size<'de, D>(deserializer: D) -> Result<Option<u64>, D::Error>
where
    D: Deserializer<'de>,
{
    #[derive(Deserialize)]
    #[serde(untagged)]
    enum SizeHelper {
        Num(u64),
        Str(String),
    }

    match Option::<SizeHelper>::deserialize(deserializer)? {
        Some(SizeHelper::Num(n)) => Ok(Some(n)),
        Some(SizeHelper::Str(s)) => s.parse::<u64>().map(Some).map_err(serde::de::Error::custom),
        None => Ok(None),
    }
}

impl DriveFile {
    pub fn is_folder(&self) -> bool {
        self.mime_type == FOLDER_MIME_TYPE
    }

    pub fn formatted_size(&self) -> String {
        if self.is_folder() {
            return "—".to_string();
        }

        match self.size {
            Some(bytes) => format_bytes(bytes),
            None => "0 B".to_string(),
        }
    }

    pub fn formatted_date(&self) -> String {
        match self.modified_time {
            Some(dt) => dt.format("%Y-%m-%d %H:%M:%S").to_string(),
            None => "—".to_string(),
        }
    }

    pub fn drive_link(&self) -> String {
        if let Some(ref link) = self.web_view_link {
            return link.clone();
        }

        if self.is_folder() {
            format!("https://drive.google.com/drive/folders/{}", self.id)
        } else {
            format!("https://drive.google.com/file/d/{}/view", self.id)
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileList {
    #[serde(default)]
    pub files: Vec<DriveFile>,
    #[serde(default)]
    pub next_page_token: Option<String>,
}

pub fn format_bytes(bytes: u64) -> String {
    const KB: f64 = 1024.0;
    const MB: f64 = KB * 1024.0;
    const GB: f64 = MB * 1024.0;
    const TB: f64 = GB * 1024.0;

    let b = bytes as f64;
    if b >= TB {
        format!("{:.2} TB", b / TB)
    } else if b >= GB {
        format!("{:.2} GB", b / GB)
    } else if b >= MB {
        format!("{:.2} MB", b / MB)
    } else if b >= KB {
        format!("{:.2} KB", b / KB)
    } else {
        format!("{} B", bytes)
    }
}
