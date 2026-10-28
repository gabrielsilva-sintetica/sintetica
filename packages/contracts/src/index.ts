export {
  COMMAND_ACK_REF,
  SCHEMA_IDS,
  createValidators,
  validateCommand,
  validateCommandAck,
  validateContinuity,
  validateEvent,
  validatePacket,
} from "./validators.ts";
export type { Validators } from "./validators.ts";

export type {
  Ack as CommandAck,
  CommandV1,
  DelegateCursor as DelegateCursorPayload,
  RunColabJob as RunColabJobPayload,
  SendMessage as SendMessagePayload,
  StartTask as StartTaskPayload,
  SwitchAccount as SwitchAccountPayload,
} from "./generated/command.ts";
export type { ContinuityV1 } from "./generated/continuity.ts";
export type {
  AccountLimitReached as AccountLimitReachedData,
  AccountSwitched as AccountSwitchedData,
  AuditFinding as AuditFindingData,
  ColabJob as ColabJobData,
  CommitMade as CommitMadeData,
  EventV1,
  Progress as ProgressData,
  Tool as AgentTool,
} from "./generated/event.ts";
export type { PacketV1 } from "./generated/packet.ts";

import type { CommandV1 } from "./generated/command.ts";
import type { EventV1 } from "./generated/event.ts";

export type EventType = EventV1["type"];
export type CommandKind = CommandV1["kind"];
