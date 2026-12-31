import type { RawData, RawIssue } from "../src/model.js";

/** Made-up data for the standalone preview and the tests. Every customer here is fictional. */
export function sampleData(now: Date): RawData {
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3_600_000).toISOString();
  const day = (offset: number) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  let number = 10;
  const issue = (title: string, status: string, projectId: string, assignee: string | null, hoursAgo: number, lines: string[] = []): RawIssue => {
    number += 1;
    return {
      id: `task-${number}`, identifier: `ELE-${number}`, title, status, projectId, assigneeAgentId: assignee, assigneeUserId: null,
      description: lines.map((line) => `- ${line}`).join("\n"), createdAt: at(hoursAgo + 48), updatedAt: at(hoursAgo),
      completedAt: status === "done" ? at(hoursAgo) : null,
    };
  };
  const pickup = (customer: string, city: string, stage: string, offset: number | null, next: string | null, status = "in_progress") =>
    issue(`Pickup: ${customer}, ${city.split(",")[0]}`, status, "p-pickups", "operations", Math.abs(offset ?? 3) + 2, [
      `Stage: ${stage}`, `City and state: ${city}`, ...(offset === null ? [] : [`Pickup date: ${day(offset)}`]), ...(next ? [`Next step: ${next}`] : []),
    ]);
  const lead = (name: string, city: string, stage: string, next: string, status = "in_progress") =>
    issue(`Lead: ${name}`, status, "p-leads", "sales", 5, [`Stage: ${stage}`, `City and state: ${city}`, `Next step: ${next}`]);
  const dropoff = (name: string, stage: string, next: string, status = "in_progress") =>
    issue(`Drop-off: ${name}`, status, "p-dropoffs", "operations", 4, [`Stage: ${stage}`, `Next step: ${next}`]);

  const pickups = [
    pickup("Sample Dental Group", "Atlanta, GA", "requested", null, "Agree a date"),
    pickup("Example Logistics", "Dallas, TX", "scheduled", 4, "Confirm the labor team"),
    pickup("Demo High School", "Marietta, GA", "scheduled", 7, "Get the device list"),
    pickup("Placeholder Law", "Decatur, GA", "collected", -1, "Count and weigh devices"),
    pickup("Test Credit Union", "Charlotte, NC", "processing", -6, "Wipe 34 hard drives"),
    pickup("Sample Hotels", "Orlando, FL", "closed", -15, null, "done"),
    pickup("Example Clinic", "Atlanta, GA", "closed", -28, null, "done"),
  ];
  const leads = [
    lead("Demo Office Park", "Atlanta, GA", "new", "Find the right contact"),
    lead("Example University", "Athens, GA", "new", "Check their surplus rules"),
    lead("Sample Insurance", "Tampa, FL", "contacted", "Follow up Monday"),
    lead("Placeholder Media", "Nashville, TN", "contacted", "Wait for a reply"),
    lead("Test Medical Center", "Macon, GA", "interested", "Send pickup times"),
    lead("Demo Realty", "Austin, TX", "quoted", "Owner to approve the quote"),
    lead("Example Logistics", "Dallas, TX", "won", "Moved to Pickups", "done"),
  ];
  const dropoffs = [
    dropoff("Sample household, 4 items", "booked", "Expected Saturday"),
    dropoff("Sample household, 9 items", "received", "Sort for resale"),
  ];
  const other = [
    issue("Win back customers from last year", "in_progress", "p-win", "sales", 0.1),
    issue("Work out what a pickup costs us", "in_progress", "p-win", "finance", 0.4),
    issue("Collect proof for website claims", "blocked", "p-win", "compliance", 20),
    issue("Write the pickup process", "todo", "p-win", "operations", 26),
    issue("Fill in the missing business facts", "done", "p-win", "ceo", 30),
  ];
  other.push({ ...issue("Send your current customer list", "todo", "p-win", null, 22), assigneeUserId: "owner" });
  const agent = (id: string, name: string, title: string, status: string, spent: number, budget: number) =>
    ({ id, name, title, status, spentMonthlyCents: spent, budgetMonthlyCents: budget });
  const approval = (id: string, by: string, hoursAgo: number, title: string, summary: string) =>
    ({ id, type: "request_board_approval", status: "pending", requestedByAgentId: by, createdAt: at(hoursAgo), payload: { title, summary } });

  return {
    company: { name: "Electronic Recycling Solution" },
    dashboard: { costs: { monthSpendCents: 11_240, monthBudgetCents: 0 } },
    agents: [
      agent("ceo", "CEO", "Sets priorities and reports to you", "idle", 1_860, 5_000),
      agent("sales", "Sales", "Wins pickups", "running", 5_410, 12_500),
      agent("compliance", "Compliance", "Rules, permits and data security", "idle", 1_120, 4_500),
      agent("operations", "Operations", "Plans pickups and tracks devices", "idle", 1_590, 4_000),
      agent("finance", "Finance", "Prices, margins and weekly numbers", "running", 1_260, 4_000),
    ],
    runs: [
      { id: "run-1", agentId: "sales", status: "running", issueId: other[0]!.id },
      { id: "run-2", agentId: "finance", status: "running", issueId: other[1]!.id },
    ],
    approvals: [
      approval("approval-1", "sales", 0.6, "Email: Offer a free pickup to 12 past customers", "Hi, it has been a while since we collected your old electronics. Business pickups of 20 or more items are free. Would a pickup in January suit you?"),
      approval("approval-2", "sales", 3, "Quote: Demo Realty, 85 devices", "Free pickup for 85 devices, with certificates for 20 wiped drives."),
      approval("approval-3", "operations", 5, "Spend: $48 for pallet wrap and labels", "Needed for the Example Logistics pickup."),
    ],
    issues: [...pickups, ...leads, ...dropoffs, ...other],
    projects: [
      { id: "p-pickups", name: "Pickups" }, { id: "p-leads", name: "Leads" }, { id: "p-dropoffs", name: "Drop-offs" }, { id: "p-win", name: "Win more pickups" },
    ],
    boards: { pickups, leads, dropoffs },
    activity: [
      ["sales", "issue.checked_out", other[0]!.id, 0.1], ["finance", "issue.checked_out", other[1]!.id, 0.4], ["sales", "approval.created", "approval-1", 0.6],
      ["operations", "issue.comment_added", pickups[3]!.id, 2], ["sales", "issue.created", leads[1]!.id, 4], ["compliance", "issue.updated", other[2]!.id, 20],
      ["ceo", "issue.created", other[5]!.id, 22],
    ].map(([actorId, action, entityId, hours], index) => ({
      id: `event-${index}`, actorType: "agent", actorId: String(actorId), action: String(action), entityType: "issue", entityId: String(entityId),
      details: action === "issue.updated" ? { status: "blocked" } : null, createdAt: at(Number(hours)),
    })),
  };
}
