import { useCallback, useEffect, useRef, useState } from "react";
import { BOARDS, findBoardProject, type RawData, type RawIssue } from "../model.js";

const POLL_MS = 10_000;
const EMPTY: RawData = {
  company: null, dashboard: null, agents: null, runs: null, approvals: null, issues: null, projects: null, activity: null, boards: {},
};

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { credentials: "include", headers: { Accept: "application/json" }, signal });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return (await response.json()) as T;
}

/**
 * Loads every source on its own, so one failure leaves the others working. A
 * source that fails keeps its last good value, and its name goes in `failed`.
 */
export async function loadRaw(companyId: string, previous: RawData, signal: AbortSignal): Promise<{ raw: RawData; failed: string[] }> {
  const base = `/companies/${encodeURIComponent(companyId)}`;
  const failed: string[] = [];
  const read = async <T,>(label: string, path: string, last: T | null | undefined): Promise<T | null> => {
    try {
      return await getJson<T>(path, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      failed.push(label);
      return last ?? null;
    }
  };
  const [company, dashboard, agents, runs, approvals, issues, activity, projectData] = await Promise.all([
    read("company", base, previous.company),
    read("budget", `${base}/dashboard`, previous.dashboard),
    read("agents", `${base}/agents`, previous.agents),
    read("live runs", `${base}/live-runs`, previous.runs),
    read("approvals", `${base}/approvals?status=pending`, previous.approvals),
    read("tasks", `${base}/issues?view=index`, previous.issues),
    read("activity", `${base}/activity?limit=60`, previous.activity),
    (async () => {
      const projects = await read("projects", `${base}/projects`, previous.projects);
      const boards: RawData["boards"] = {};
      await Promise.all(BOARDS.map(async (definition) => {
        const project = findBoardProject(projects, definition);
        if (!project) return;
        boards[definition.key] = await read<RawIssue[]>(
          definition.project.toLowerCase(),
          `${base}/issues?view=compact&projectId=${encodeURIComponent(project.id)}`,
          previous.boards[definition.key],
        );
      }));
      return { projects, boards };
    })(),
  ]);
  return { raw: { company, dashboard, agents, runs, approvals, issues, activity, ...projectData }, failed };
}

export interface LiveData {
  raw: RawData;
  /** Names of the sources that failed in the last refresh. */
  failed: string[];
  /** When every source last loaded together. */
  freshAt: Date | null;
  loading: boolean;
  refresh: () => void;
}

/** Refreshes every ten seconds while the tab is visible, and at once when it returns. */
export function useLiveData(companyId: string | null): LiveData {
  const [state, setState] = useState<Omit<LiveData, "refresh">>({ raw: EMPTY, failed: [], freshAt: null, loading: true });
  const latest = useRef<RawData>(EMPTY);
  const [kick, setKick] = useState(0);

  useEffect(() => {
    latest.current = EMPTY;
    setState({ raw: EMPTY, failed: [], freshAt: null, loading: true });
  }, [companyId]);

  useEffect(() => {
    if (!companyId) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let busy = false;
    const run = async () => {
      if (busy || document.hidden) return;
      busy = true;
      clearTimeout(timer);
      try {
        const { raw, failed } = await loadRaw(companyId, latest.current, controller.signal);
        if (controller.signal.aborted) return;
        latest.current = raw;
        setState((last) => ({ raw, failed, freshAt: failed.length ? last.freshAt : new Date(), loading: false }));
      } catch (error) {
        if (!controller.signal.aborted) throw error;
      } finally {
        busy = false;
        if (!controller.signal.aborted) timer = setTimeout(run, POLL_MS);
      }
    };
    void run();
    document.addEventListener("visibilitychange", run);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [companyId, kick]);

  const refresh = useCallback(() => setKick((value) => value + 1), []);
  return { ...state, refresh };
}
