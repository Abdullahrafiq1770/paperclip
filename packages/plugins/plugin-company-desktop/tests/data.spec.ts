import { afterEach, expect, it, vi } from "vitest";
import { sampleData } from "../preview/sample.js";
import { loadRaw } from "../src/ui/data.js";

afterEach(() => vi.unstubAllGlobals());

it("keeps the last good value of a source that fails and names it", async () => {
  const last = sampleData(new Date());
  vi.stubGlobal("fetch", vi.fn(async (url: string) =>
    url.includes("/approvals") ? new Response("no", { status: 500 })
      : Response.json(url.endsWith("/projects") ? [{ id: "p 1", name: "pickups" }] : [])));
  const { raw, failed } = await loadRaw("c1", last, new AbortController().signal);
  expect(failed).toEqual(["approvals"]);
  expect(raw.approvals).toBe(last.approvals);
  expect(raw.issues).toEqual([]);
  expect(Object.keys(raw.boards)).toEqual(["pickups"]);
  expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toContain("/api/companies/c1/issues?view=compact&projectId=p%201");
});
