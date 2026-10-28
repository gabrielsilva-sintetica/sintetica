use crate::erro::DominioError;
use serde::{Deserialize, Serialize};
use std::fmt;
use std::str::FromStr;

/// Estados de uma Tarefa (painel.tasks.status)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TaskStatus {
    Backlog,
    Ready,
    Running,
    Blocked,
    Review,
    Done,
    Failed,
    Canceled,
}

impl TaskStatus {
    pub const fn as_str(&self) -> &'static str {
        match self {
            Self::Backlog => "backlog",
            Self::Ready => "ready",
            Self::Running => "running",
            Self::Blocked => "blocked",
            Self::Review => "review",
            Self::Done => "done",
            Self::Failed => "failed",
            Self::Canceled => "canceled",
        }
    }

    pub fn can_transition_to(&self, next: Self) -> bool {
        if *self == next {
            return true;
        }
        match self {
            Self::Backlog => matches!(next, Self::Ready | Self::Canceled),
            Self::Ready => matches!(next, Self::Running | Self::Blocked | Self::Canceled),
            Self::Running => matches!(
                next,
                Self::Review | Self::Blocked | Self::Failed | Self::Canceled | Self::Done
            ),
            Self::Blocked => matches!(next, Self::Ready | Self::Running | Self::Canceled),
            Self::Review => matches!(
                next,
                Self::Done | Self::Ready | Self::Running | Self::Failed | Self::Canceled
            ),
            Self::Failed => matches!(next, Self::Ready | Self::Canceled),
            Self::Done => matches!(next, Self::Ready), // reabertura
            Self::Canceled => false,
        }
    }

    pub fn transition_to(&self, next: Self) -> Result<Self, DominioError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(DominioError::TransicaoInvalida {
                entidade: "Task",
                de: self.as_str().to_string(),
                para: next.as_str().to_string(),
            })
        }
    }
}

impl fmt::Display for TaskStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}

impl FromStr for TaskStatus {
    type Err = DominioError;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "backlog" => Ok(Self::Backlog),
            "ready" => Ok(Self::Ready),
            "running" => Ok(Self::Running),
            "blocked" => Ok(Self::Blocked),
            "review" => Ok(Self::Review),
            "done" => Ok(Self::Done),
            "failed" => Ok(Self::Failed),
            "canceled" => Ok(Self::Canceled),
            _ => Err(DominioError::TransicaoInvalida {
                entidade: "Task",
                de: s.to_string(),
                para: "desconhecido".to_string(),
            }),
        }
    }
}

/// Estados de um Task Packet (painel.packets.status)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PacketStatus {
    Draft,
    Dispatched,
    Claimed,
    Completed,
    Failed,
    Canceled,
}

impl PacketStatus {
    pub const fn as_str(&self) -> &'static str {
        match self {
            Self::Draft => "draft",
            Self::Dispatched => "dispatched",
            Self::Claimed => "claimed",
            Self::Completed => "completed",
            Self::Failed => "failed",
            Self::Canceled => "canceled",
        }
    }

    pub fn can_transition_to(&self, next: Self) -> bool {
        if *self == next {
            return true;
        }
        match self {
            Self::Draft => matches!(next, Self::Dispatched | Self::Canceled),
            Self::Dispatched => matches!(next, Self::Claimed | Self::Canceled),
            Self::Claimed => matches!(next, Self::Completed | Self::Failed | Self::Canceled),
            Self::Completed | Self::Failed | Self::Canceled => false,
        }
    }

    pub fn transition_to(&self, next: Self) -> Result<Self, DominioError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(DominioError::TransicaoInvalida {
                entidade: "Packet",
                de: self.as_str().to_string(),
                para: next.as_str().to_string(),
            })
        }
    }
}

impl fmt::Display for PacketStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}

impl FromStr for PacketStatus {
    type Err = DominioError;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "draft" => Ok(Self::Draft),
            "dispatched" => Ok(Self::Dispatched),
            "claimed" => Ok(Self::Claimed),
            "completed" => Ok(Self::Completed),
            "failed" => Ok(Self::Failed),
            "canceled" => Ok(Self::Canceled),
            _ => Err(DominioError::TransicaoInvalida {
                entidade: "Packet",
                de: s.to_string(),
                para: "desconhecido".to_string(),
            }),
        }
    }
}

/// Estados de um Comando para Agente (painel.commands.status)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CommandStatus {
    AwaitingConfirmation,
    Pending,
    Delivered,
    Acked,
    Done,
    Failed,
    Expired,
}

impl CommandStatus {
    pub const fn as_str(&self) -> &'static str {
        match self {
            Self::AwaitingConfirmation => "awaiting_confirmation",
            Self::Pending => "pending",
            Self::Delivered => "delivered",
            Self::Acked => "acked",
            Self::Done => "done",
            Self::Failed => "failed",
            Self::Expired => "expired",
        }
    }

    pub fn can_transition_to(&self, next: Self) -> bool {
        if *self == next {
            return true;
        }
        match self {
            Self::AwaitingConfirmation => {
                matches!(next, Self::Pending | Self::Failed | Self::Expired)
            }
            Self::Pending => matches!(next, Self::Delivered | Self::Expired | Self::Failed),
            Self::Delivered => matches!(
                next,
                Self::Acked | Self::Done | Self::Failed | Self::Expired
            ),
            Self::Acked => matches!(next, Self::Done | Self::Failed),
            Self::Done | Self::Failed | Self::Expired => false,
        }
    }

    pub fn transition_to(&self, next: Self) -> Result<Self, DominioError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(DominioError::TransicaoInvalida {
                entidade: "Command",
                de: self.as_str().to_string(),
                para: next.as_str().to_string(),
            })
        }
    }
}

impl fmt::Display for CommandStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}

impl FromStr for CommandStatus {
    type Err = DominioError;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "awaiting_confirmation" => Ok(Self::AwaitingConfirmation),
            "pending" => Ok(Self::Pending),
            "delivered" => Ok(Self::Delivered),
            "acked" => Ok(Self::Acked),
            "done" => Ok(Self::Done),
            "failed" => Ok(Self::Failed),
            "expired" => Ok(Self::Expired),
            _ => Err(DominioError::TransicaoInvalida {
                entidade: "Command",
                de: s.to_string(),
                para: "desconhecido".to_string(),
            }),
        }
    }
}

/// Estados de Execução de Agente (painel.runs.state)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RunState {
    Started,
    Working,
    Waiting,
    Blocked,
    LimitReached,
    Error,
    Finished,
}

impl RunState {
    pub const fn as_str(&self) -> &'static str {
        match self {
            Self::Started => "started",
            Self::Working => "working",
            Self::Waiting => "waiting",
            Self::Blocked => "blocked",
            Self::LimitReached => "limit_reached",
            Self::Error => "error",
            Self::Finished => "finished",
        }
    }

    pub fn can_transition_to(&self, next: Self) -> bool {
        if *self == next {
            return true;
        }
        match self {
            Self::Started => matches!(
                next,
                Self::Working
                    | Self::Waiting
                    | Self::Blocked
                    | Self::LimitReached
                    | Self::Error
                    | Self::Finished
            ),
            Self::Working => matches!(
                next,
                Self::Waiting | Self::Blocked | Self::LimitReached | Self::Error | Self::Finished
            ),
            Self::Waiting => matches!(
                next,
                Self::Working | Self::Blocked | Self::LimitReached | Self::Error | Self::Finished
            ),
            Self::Blocked => matches!(
                next,
                Self::Working | Self::Waiting | Self::Error | Self::Finished
            ),
            Self::LimitReached => matches!(
                next,
                Self::Working | Self::Waiting | Self::Finished | Self::Error
            ),
            Self::Error => matches!(next, Self::Working | Self::Finished),
            Self::Finished => false,
        }
    }

    pub fn transition_to(&self, next: Self) -> Result<Self, DominioError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(DominioError::TransicaoInvalida {
                entidade: "Run",
                de: self.as_str().to_string(),
                para: next.as_str().to_string(),
            })
        }
    }
}

impl fmt::Display for RunState {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}

impl FromStr for RunState {
    type Err = DominioError;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "started" => Ok(Self::Started),
            "working" => Ok(Self::Working),
            "waiting" => Ok(Self::Waiting),
            "blocked" => Ok(Self::Blocked),
            "limit_reached" => Ok(Self::LimitReached),
            "error" => Ok(Self::Error),
            "finished" => Ok(Self::Finished),
            _ => Err(DominioError::TransicaoInvalida {
                entidade: "Run",
                de: s.to_string(),
                para: "desconhecido".to_string(),
            }),
        }
    }
}

/// Estados de Ação Pendente do Chat (painel.pending_actions.status)
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PendingActionStatus {
    Pending,
    Approved,
    Rejected,
    Executed,
    Failed,
    Expired,
}

impl PendingActionStatus {
    pub const fn as_str(&self) -> &'static str {
        match self {
            Self::Pending => "pending",
            Self::Approved => "approved",
            Self::Rejected => "rejected",
            Self::Executed => "executed",
            Self::Failed => "failed",
            Self::Expired => "expired",
        }
    }

    pub fn can_transition_to(&self, next: Self) -> bool {
        if *self == next {
            return true;
        }
        match self {
            Self::Pending => matches!(next, Self::Approved | Self::Rejected | Self::Expired),
            Self::Approved => matches!(next, Self::Executed | Self::Failed),
            Self::Rejected | Self::Executed | Self::Failed | Self::Expired => false,
        }
    }

    pub fn transition_to(&self, next: Self) -> Result<Self, DominioError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(DominioError::TransicaoInvalida {
                entidade: "PendingAction",
                de: self.as_str().to_string(),
                para: next.as_str().to_string(),
            })
        }
    }
}

impl fmt::Display for PendingActionStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}
