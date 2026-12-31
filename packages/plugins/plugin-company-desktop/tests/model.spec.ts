import { describe, expect, it } from "vitest";
import { sampleData } from "../preview/sample.js";
import { DEFAULT_CONFIG, readConfig } from "../src/config.js";
import { BOARDS, buildSnapshot, describeApproval, readDate, readFields, stageOf, type RawIssue } from "../src/model.js";

const NOW = new Date(2027, 0, 20, 12);
const pickups = BOARDS[0]!;
const issue = (overrides: Partial<RawIssue>): RawIssue => ({
  id: "i", title: "Pickup: A, B", status: "in_progress", createdAt: NOW.toISOString(), updatedAt: NOW.toISOString(), ...overrides,
});

describe("stages", () => {
  it.each([
    ["- Stage: scheduled", "todo", "scheduled", false],
    ["- **Stage:** `Collected` (all 40)", "in_progress", "collected", false],
    ["- Stage: waiting on Bob", "in_progress", "requested", true],
    ["", "in_progress", "requested", true],
    ["- Stage: scheduled", "done", "closed", false],
  ])("reads %j with status %s", (description, status, stage, missing) => {
    expect(stageOf(issue({ description, status }), pickups)).toEqual({ stage, missing });
  });

  it("keeps a lead that finished as lost out of won", () => {
    expect(stageOf(issue({ description: "- Stage: lost", status: "done" }), BOARDS[1]!).stage).toBe("lost");
  });
});

describe("fields and dates", () => {
  it("keeps the first value and values with colons", () => {
    const fields = readFields("- Next step: call at 9:30\n- Next step: other\nStage: no bullet");
    expect(fields.get("next step")).toBe("call at 9:30");
    expect(fields.has("stage")).toBe(false);
  });

  it("reads common date forms as local days and rejects impossible ones", () => {
    const expected = new Date(2027, 0, 5).getTime();
    for (const text of ["2027-01-05 (owner approved)", "1/5/2027", "Jan 5, 2027"]) expect(readDate(text)?.getTime()).toBe(expected);
    for (const text of ["2027-02-31", "next week", null]) expect(readDate(text)).toBeNull();
  });
});

describe("snapshot", () => {
  it("counts collected pickups inside the window only, and finds the next one", () => {
    const raw = sampleData(NOW);
    raw.boards.pickups = [
      issue({ id: "1", description: "- Stage: collected\n- Pickup date: 2027-01-10" }),
      issue({ id: "2", description: "- Stage: closed\n- Pickup date: 2026-08-01", status: "done" }),
      issue({ id: "3", description: "- Stage: closed", status: "done", completedAt: "2027-01-02T12:00:00Z" }),
      issue({ id: "4", description: "- Stage: collected\n- Pickup date: 2027-01-11", status: "cancelled" }),
      issue({ id: "5", description: "- Stage: scheduled\n- Pickup date: 2027-01-28" }),
      issue({ id: "6", description: "- Stage: scheduled\n- Pickup date: 2027-01-20" }),
    ];
    const snapshot = buildSnapshot(raw, DEFAULT_CONFIG, NOW);
    expect(snapshot.pickups).toMatchObject({ done: 2, target: 50, days: 90, next: { id: "6" } });
  });

  it("puts everything that waits for the owner in one list, longest wait first", () => {
    const items = buildSnapshot(sampleData(NOW), DEFAULT_CONFIG, NOW).needsYou!;
    expect(items.map((item) => item.kind)).toEqual(["Task", "Spend", "Quote", "Email"]);
    expect(items.at(-1)).toMatchObject({ title: "Offer a free pickup to 12 past customers", from: "Sales" });
  });

  it("says that a source is missing instead of showing it as empty", () => {
    const raw = { ...sampleData(NOW), approvals: null, dashboard: null };
    raw.boards = { ...raw.boards, leads: null };
    const snapshot = buildSnapshot(raw, DEFAULT_CONFIG, NOW);
    expect(snapshot.needsYou).toBeNull();
    expect(snapshot.budget).toBeNull();
    expect(snapshot.boards.find(({ definition }) => definition.key === "leads")!.board).toBeNull();
  });

  it("shows a board without its project as not set up, and leaves out Drop-offs", () => {
    const raw = { ...sampleData(NOW), projects: [], boards: {} };
    const { boards } = buildSnapshot(raw, DEFAULT_CONFIG, NOW);
    expect(boards.map(({ definition, board }) => [definition.key, board?.exists])).toEqual([["pickups", false], ["leads", false]]);
  });

  it("does not repeat the city in a card title", () => {
    const { board } = buildSnapshot(sampleData(NOW), DEFAULT_CONFIG, NOW).boards[0]!;
    expect(board!.columns[0]!.cards[0]).toMatchObject({ title: "Sample Dental Group", place: "Atlanta, GA" });
  });

  it("adds up agent limits when the company has none", () => {
    expect(buildSnapshot(sampleData(NOW), DEFAULT_CONFIG, NOW).budget).toEqual({ spentCents: 11_240, limitCents: 30_000 });
  });

  it("shows what a working agent is doing", () => {
    const sales = buildSnapshot(sampleData(NOW), DEFAULT_CONFIG, NOW).team!.find((member) => member.id === "sales");
    expect(sales).toMatchObject({ state: "working", doing: "Win back customers from last year" });
  });
});

describe("approvals and settings", () => {
  it("labels a request from its title and copes with an empty payload", () => {
    const base = { id: "a", type: "request_board_approval", status: "pending", createdAt: NOW.toISOString() };
    expect(describeApproval({ ...base, payload: { title: "Quote: Demo, 85 devices" } })).toMatchObject({ kind: "Quote", title: "Demo, 85 devices" });
    expect(describeApproval({ ...base, payload: null })).toMatchObject({ kind: "Approval", title: "Review a request" });
  });

  it("falls back to the defaults for unusable settings", () => {
    expect(readConfig({ pickupTarget: "many", pickupTargetDays: 0 })).toEqual(DEFAULT_CONFIG);
    expect(readConfig({ pickupTarget: 60, pickupTargetDays: 30 })).toEqual({ pickupTarget: 60, pickupTargetDays: 30 });
  });
});
