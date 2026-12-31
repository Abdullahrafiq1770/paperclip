/**
 * Turns Paperclip API responses into what the desktop shows.
 *
 * Every source can be `null`, which means it has not loaded. A section built
 * from a missing source is `null` too, so the screen can say that it could not
 * load instead of showing a false "nothing here".
 */
import type { DesktopConfig } from "./config.js";

export interface RawAgent {
  id: string;
  name: string;
  title?: string | null;
  role?: string | null;
  status: string;
  budgetMonthlyCents?: number;
  spentMonthlyCents?: number;
}
export interface RawRun {
  id: string;
  agentId: string;
  status: string;
  issueId?: string | null;
  currentStatusMessage?: string | null;
}
export interface RawApproval {
  id: string;
  type: string;
  status: string;
  requestedByAgentId?: string | null;
  payload?: Record<string, unknown> | null;
  createdAt: string;
}
export interface RawIssue {
  id: string;
  identifier?: string | null;
  title: string;
  description?: string | null;
  status: string;
  projectId?: string | null;
  assigneeAgentId?: string | null;
  assigneeUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
}
export interface RawActivity {
  id: string;
  actorType: string;
  actorId: string;
  actorName?: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  createdAt: string;
}
export interface RawProject {
  id: string;
  name: string;
}
export interface RawData {
  company: { name: string } | null;
  dashboard: { costs: { monthSpendCents: number; monthBudgetCents: number } } | null;
  agents: RawAgent[] | null;
  runs: RawRun[] | null;
  approvals: RawApproval[] | null;
  issues: RawIssue[] | null;
  projects: RawProject[] | null;
  activity: RawActivity[] | null;
  /** Tasks with descriptions, by board. A board without a project is absent. */
  boards: Partial<Record<BoardKey, RawIssue[] | null>>;
}

export type BoardKey = "pickups" | "leads" | "dropoffs";
export interface BoardDefinition {
  key: BoardKey;
  project: string;
  /** Leave the app out when the company has no such project. */
  optional: boolean;
  stages: readonly string[];
  /** Stage to use when the task says it is finished but names no stage. */
  doneStage: string;
}
export const BOARDS: readonly BoardDefinition[] = [
  { key: "pickups", project: "Pickups", optional: false, stages: ["requested", "scheduled", "collected", "processing", "closed"], doneStage: "closed" },
  { key: "leads", project: "Leads", optional: false, stages: ["new", "contacted", "interested", "quoted", "won", "lost"], doneStage: "won" },
  { key: "dropoffs", project: "Drop-offs", optional: true, stages: ["booked", "received", "processing", "closed"], doneStage: "closed" },
];

export interface Card {
  id: string;
  title: string;
  place: string | null;
  note: string | null;
  date: Date | null;
  stageMissing: boolean;
  href: string;
}
export interface Board {
  key: BoardKey;
  name: string;
  /** False when the company has no project with this name. */
  exists: boolean;
  total: number;
  columns: { stage: string; cards: Card[] }[];
}
export type AgentState = "working" | "ready" | "paused" | "problem";
export interface TeamMember {
  id: string;
  name: string;
  job: string;
  state: AgentState;
  doing: string | null;
  spentCents: number;
  budgetCents: number;
  href: string;
}
export interface NeedsYou {
  id: string;
  kind: string;
  title: string;
  detail: string | null;
  from: string | null;
  at: Date;
  href: string;
}
export interface TaskRow {
  id: string;
  ref: string | null;
  title: string;
  status: string;
  owner: string | null;
  updatedAt: Date;
  href: string;
}
export interface ActivityRow {
  id: string;
  who: string;
  what: string;
  at: Date;
}
export interface Snapshot {
  companyName: string | null;
  team: TeamMember[] | null;
  needsYou: NeedsYou[] | null;
  boards: { definition: BoardDefinition; board: Board | null }[];
  pickups: { done: number; target: number; days: number; next: Card | null } | null;
  budget: { spentCents: number; limitCents: number } | null;
  tasks: { open: number; inProgress: number; blocked: number; doneThisWeek: number; rows: TaskRow[] } | null;
  activity: ActivityRow[] | null;
}

const DAY_MS = 86_400_000;

/** Reads the "- Key: value" lines that agents write at the top of a task. */
export function readFields(description: string | null | undefined): Map<string, string> {
  const fields = new Map<string, string>();
  for (const line of (description ?? "").split(/\r?\n/)) {
    const match = /^\s*[-*•]\s+\**([^:*]{1,60}?)\**\s*:\**\s*(.+?)\s*$/.exec(line);
    if (!match) continue;
    const key = match[1]!.trim().toLowerCase();
    if (!fields.has(key)) fields.set(key, match[2]!.replace(/[`*]/g, "").trim());
  }
  return fields;
}

function fieldStartingWith(fields: Map<string, string>, prefix: string): string | null {
  for (const [key, value] of fields) if (key.startsWith(prefix)) return value || null;
  return null;
}

/** Finds a calendar date in free text. Dates without a time are local days. */
export function readDate(text: string | null): Date | null {
  if (!text) return null;
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const us = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/.exec(text);
  if (us) return validDate(Number(us[3]), Number(us[1]), Number(us[2]));
  const named = /\b([A-Z][a-z]{2,8})\.? (\d{1,2}),? (\d{4})\b/.exec(text);
  if (!named) return null;
  const parsed = new Date(`${named[1]} ${named[2]}, ${named[3]}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function validDate(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function stageOf(issue: RawIssue, definition: BoardDefinition): { stage: string; missing: boolean } {
  const written = fieldStartingWith(readFields(issue.description), "stage")?.toLowerCase() ?? "";
  const stage = definition.stages.find((candidate) => new RegExp(`^${candidate}\\b`).test(written));
  // The task status wins over a stage line that nobody updated.
  if (issue.status === "done" && stage !== definition.stages.at(-1)) return { stage: definition.doneStage, missing: false };
  if (stage) return { stage, missing: false };
  return { stage: definition.stages[0]!, missing: true };
}

const issueHref = (issue: { id: string; identifier?: string | null }) => `/issues/${issue.identifier ?? issue.id}`;

function toCard(issue: RawIssue, stageMissing: boolean): Card {
  const fields = readFields(issue.description);
  const place = fieldStartingWith(fields, "city");
  const title = issue.title.replace(/^(pickup|lead|drop-?off)\s*:\s*/i, "");
  // Pickup titles end with the city, which the card already shows.
  const city = place ? `, ${place.split(",")[0]!.trim()}` : null;
  return {
    id: issue.id,
    title: city && title.endsWith(city) ? title.slice(0, -city.length) : title,
    place,
    note: fieldStartingWith(fields, "next step"),
    date: readDate(fieldStartingWith(fields, "pickup date") ?? fieldStartingWith(fields, "drop-off date")),
    stageMissing,
    href: issueHref(issue),
  };
}

function buildBoard(definition: BoardDefinition, issues: RawIssue[], exists: boolean): Board {
  const columns = definition.stages.map((stage) => ({ stage, cards: [] as Card[] }));
  let total = 0;
  for (const issue of issues) {
    if (issue.status === "cancelled" && !definition.stages.includes("lost")) continue;
    const { stage, missing } = issue.status === "cancelled" ? { stage: "lost", missing: false } : stageOf(issue, definition);
    columns.find((column) => column.stage === stage)!.cards.push(toCard(issue, missing));
    total += 1;
  }
  return { key: definition.key, name: definition.project, exists, total, columns };
}

function pickupProgress(issues: RawIssue[], config: DesktopConfig, now: Date): Snapshot["pickups"] {
  const definition = BOARDS[0]!;
  const since = now.getTime() - config.pickupTargetDays * DAY_MS;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  let done = 0;
  let next: Card | null = null;
  for (const issue of issues) {
    if (issue.status === "cancelled") continue;
    const { stage, missing } = stageOf(issue, definition);
    const card = toCard(issue, missing);
    if (["collected", "processing", "closed"].includes(stage)) {
      const at = card.date?.getTime() ?? new Date(issue.completedAt ?? issue.updatedAt).getTime();
      if (at >= since && at <= now.getTime()) done += 1;
    } else if (card.date && card.date.getTime() >= today && (!next?.date || card.date < next.date)) {
      next = card;
    }
  }
  return { done, target: config.pickupTarget, days: config.pickupTargetDays, next };
}

const ROLE_LABELS: Record<string, string> = {
  ceo: "Chief executive", cto: "Technology", cmo: "Marketing and sales", cfo: "Finance",
  pm: "Project manager", security: "Security", engineer: "Engineer", designer: "Designer", qa: "Quality", general: "",
};

function buildTeam(raw: RawData): TeamMember[] | null {
  if (!raw.agents) return null;
  const titles = new Map((raw.issues ?? []).map((issue) => [issue.id, issue.title]));
  return raw.agents.filter((agent) => agent.status !== "terminated").map((agent) => {
    const run = raw.runs?.find((candidate) => candidate.agentId === agent.id && candidate.status === "running");
    const state: AgentState = agent.status === "error" ? "problem"
      : agent.status === "paused" || agent.status === "pending_approval" ? "paused"
        : run || agent.status === "running" ? "working" : "ready";
    return {
      id: agent.id,
      name: agent.name,
      job: agent.title || ROLE_LABELS[agent.role ?? ""] || "",
      state,
      doing: run ? (run.issueId && titles.get(run.issueId)) || run.currentStatusMessage || null : null,
      spentCents: agent.spentMonthlyCents ?? 0,
      budgetCents: agent.budgetMonthlyCents ?? 0,
      href: `/agents/${agent.id}`,
    };
  });
}

const text = (value: unknown): string | null => (typeof value === "string" && value.trim() ? value.trim() : null);

/** An agent starts the title with "Email:", "Quote:" or "Spend:"; that becomes the label. */
export function describeApproval(approval: RawApproval): { kind: string; title: string; detail: string | null } {
  const payload = approval.payload ?? {};
  if (approval.type === "hire_agent") {
    return { kind: "Hire", title: `Hire ${text(payload.name) ?? "a new agent"}`, detail: text(payload.title) ?? text(payload.capabilities) };
  }
  if (approval.type === "budget_override_required") {
    return { kind: "Budget", title: `${text(payload.scopeName) ?? "An agent"} reached its budget`, detail: text(payload.guidance) };
  }
  const title = text(payload.title);
  const prefixed = /^(email|quote|spend|other)\s*:\s*(.+)$/is.exec(title ?? "");
  const label = prefixed?.[1]!.toLowerCase();
  return {
    kind: label && label !== "other" ? label[0]!.toUpperCase() + label.slice(1) : approval.type === "approve_ceo_strategy" ? "Plan" : "Approval",
    title: prefixed?.[2] ?? title ?? (approval.type === "approve_ceo_strategy" ? "Review the plan" : "Review a request"),
    detail: text(payload.summary) ?? text(payload.recommendedAction),
  };
}

function buildNeedsYou(raw: RawData): NeedsYou[] | null {
  // Without approvals or tasks an empty list could hide something, so say nothing.
  if (!raw.approvals || !raw.issues || !raw.agents) return null;
  const names = new Map(raw.agents.map((agent) => [agent.id, agent.name]));
  const items: NeedsYou[] = raw.approvals.filter((approval) => approval.status === "pending").map((approval) => ({
    id: approval.id,
    ...describeApproval(approval),
    from: names.get(approval.requestedByAgentId ?? "") ?? null,
    at: new Date(approval.createdAt),
    href: `/approvals/${approval.id}`,
  }));
  for (const issue of raw.issues) {
    if (!issue.assigneeUserId || !["todo", "in_progress", "in_review", "blocked"].includes(issue.status)) continue;
    items.push({ id: issue.id, kind: "Task", title: issue.title, detail: STATUS_LABELS[issue.status] ?? null, from: null, at: new Date(issue.updatedAt), href: issueHref(issue) });
  }
  for (const agent of raw.agents) {
    if (agent.status === "error") {
      items.push({ id: agent.id, kind: "Problem", title: `${agent.name} has stopped with an error`, detail: "Open the agent to see what went wrong.", from: null, at: new Date(0), href: `/agents/${agent.id}` });
    }
  }
  // The longest wait comes first.
  return items.sort((left, right) => left.at.getTime() - right.at.getTime());
}

export const STATUS_LABELS: Record<string, string> = {
  backlog: "Backlog", todo: "To do", in_progress: "In progress", in_review: "In review", blocked: "Blocked", done: "Done", cancelled: "Cancelled",
};
const STATUS_ORDER = ["in_progress", "blocked", "in_review", "todo", "backlog", "done"];

function buildTasks(raw: RawData, now: Date): Snapshot["tasks"] {
  if (!raw.issues) return null;
  const names = new Map((raw.agents ?? []).map((agent) => [agent.id, agent.name]));
  const count = (status: string) => raw.issues!.filter((issue) => issue.status === status).length;
  const recent = (issue: RawIssue) => now.getTime() - new Date(issue.completedAt ?? issue.updatedAt).getTime() < 7 * DAY_MS;
  const rows = raw.issues
    .filter((issue) => STATUS_ORDER.includes(issue.status) && (issue.status !== "done" || recent(issue)))
    .map((issue) => ({
      id: issue.id,
      ref: issue.identifier ?? null,
      title: issue.title,
      status: issue.status,
      owner: issue.assigneeAgentId ? names.get(issue.assigneeAgentId) ?? null : issue.assigneeUserId ? "You or a teammate" : null,
      updatedAt: new Date(issue.updatedAt),
      href: issueHref(issue),
    }))
    .sort((left, right) => STATUS_ORDER.indexOf(left.status) - STATUS_ORDER.indexOf(right.status) || right.updatedAt.getTime() - left.updatedAt.getTime());
  return {
    open: raw.issues.filter((issue) => !["done", "cancelled"].includes(issue.status)).length,
    inProgress: count("in_progress"),
    blocked: count("blocked"),
    doneThisWeek: raw.issues.filter((issue) => issue.status === "done" && recent(issue)).length,
    rows,
  };
}

const VERBS: Record<string, string> = {
  "issue.created": "created", "issue.updated": "updated", "issue.checked_out": "started", "issue.released": "stopped work on",
  "issue.comment_added": "commented on", "issue.commented": "commented on", "issue.document_created": "wrote a document for",
  "issue.document_updated": "updated a document on", "issue.attachment_added": "attached a file to", "agent.created": "added",
  "agent.updated": "updated", "agent.paused": "paused", "agent.resumed": "resumed", "approval.created": "asked for approval",
  "approval.approved": "approved a request", "approval.rejected": "rejected a request", "project.created": "created",
  "project.updated": "updated", "company.created": "created the company", "company.updated": "updated the company",
};
/** Bookkeeping events that tell the owner nothing. */
const QUIET = /^(issue\.read_|heartbeat\.|cost\.|plugin\.|issue\.monitor_)/;

function buildActivity(raw: RawData): ActivityRow[] | null {
  if (!raw.activity) return null;
  const names = new Map<string, string>();
  for (const issue of raw.issues ?? []) names.set(issue.id, issue.title);
  for (const agent of raw.agents ?? []) names.set(agent.id, agent.name);
  for (const project of raw.projects ?? []) names.set(project.id, project.name);
  return raw.activity.filter((event) => !QUIET.test(event.action)).map((event) => {
    const subject = names.get(event.entityId) ?? text(event.details?.title) ?? text(event.details?.name);
    const status = event.action === "issue.updated" ? STATUS_LABELS[String(event.details?.status)] : undefined;
    const verb = VERBS[event.action] ?? event.action.replace(/[._]/g, " ");
    return {
      id: event.id,
      who: names.get(event.actorId) ?? event.actorName ?? (event.actorType === "user" ? "You or a teammate" : "Paperclip"),
      what: status ? `moved ${subject ? `“${subject}”` : "a task"} to ${status}` : subject ? `${verb} “${subject}”` : verb,
      at: new Date(event.createdAt),
    };
  });
}

function buildBudget(raw: RawData): Snapshot["budget"] {
  if (!raw.dashboard) return null;
  const { monthSpendCents, monthBudgetCents } = raw.dashboard.costs;
  // A company without its own limit can still have limits on its agents.
  const agentLimits = (raw.agents ?? []).filter((agent) => agent.status !== "terminated")
    .reduce((sum, agent) => sum + (agent.budgetMonthlyCents ?? 0), 0);
  return { spentCents: monthSpendCents, limitCents: monthBudgetCents || agentLimits };
}

export function buildSnapshot(raw: RawData, config: DesktopConfig, now: Date): Snapshot {
  const boards = BOARDS.flatMap((definition) => {
    const issues = raw.boards[definition.key];
    const project = findBoardProject(raw.projects, definition);
    if (definition.optional && !project) return [];
    const board = !raw.projects || (project && !issues) ? null : buildBoard(definition, issues ?? [], Boolean(project));
    return [{ definition, board }];
  });
  const pickupIssues = raw.boards.pickups ?? (raw.projects && !findBoardProject(raw.projects, BOARDS[0]!) ? [] : null);
  return {
    companyName: raw.company?.name ?? null,
    team: buildTeam(raw),
    needsYou: buildNeedsYou(raw),
    boards,
    pickups: pickupIssues ? pickupProgress(pickupIssues, config, now) : null,
    budget: buildBudget(raw),
    tasks: buildTasks(raw, now),
    activity: buildActivity(raw),
  };
}

export function findBoardProject(projects: RawProject[] | null, definition: BoardDefinition): RawProject | undefined {
  const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return projects?.find((project) => plain(project.name) === plain(definition.project));
}

export function money(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

export function ago(at: Date, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - at.getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "yesterday" : days < 30 ? `${days} days ago` : at.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
