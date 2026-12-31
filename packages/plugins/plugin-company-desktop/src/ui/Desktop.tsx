import {
  useCallback, useEffect, useRef, useState,
  type AnchorHTMLAttributes, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode,
} from "react";
import { ago, money, STATUS_LABELS, type Board, type Snapshot } from "../model.js";
import { Glyph, Wallpaper } from "./icons.js";
import { defaultLayout, keepOnScreen, MENU_BAR, readLayout, type Area, type Layout, type WindowState } from "./layout.js";
import { STYLES } from "./styles.js";

export type LinkFor = (path: string) => AnchorHTMLAttributes<HTMLAnchorElement>;

export interface DesktopProps {
  snapshot: Snapshot;
  /** Sources that failed in the last refresh. */
  failed: string[];
  freshAt: Date | null;
  loading: boolean;
  dark: boolean;
  /** True when the numbers are made up, for the standalone preview. */
  sample?: boolean;
  /** Remembers the window layout in this browser under this key. */
  storageKey?: string;
  linkFor: LinkFor;
  onRefresh: () => void;
}

interface AppDefinition {
  id: string;
  name: string;
  badge?: number;
  render: () => ReactNode;
}

const STAGE_LABEL = (stage: string) => stage[0]!.toUpperCase() + stage.slice(1);
const shortDate = (date: Date) => date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function useArea(): [(element: HTMLElement | null) => void, Area | null] {
  const [area, setArea] = useState<Area | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const ref = useCallback((element: HTMLElement | null) => {
    observer.current?.disconnect();
    if (!element) return;
    const measure = () => setArea({ width: element.clientWidth, height: element.clientHeight });
    measure();
    observer.current = new ResizeObserver(measure);
    observer.current.observe(element);
  }, []);
  return [ref, area];
}

export function Desktop(props: DesktopProps) {
  const { snapshot, failed, freshAt, loading, dark, sample, storageKey, linkFor, onRefresh } = props;
  const now = useNow();
  const [rootRef, area] = useArea();
  const phone = area !== null && (area.width < 820 || area.height < 480);
  const waiting = snapshot.needsYou?.length ?? 0;

  const apps: AppDefinition[] = [
    { id: "needsYou", name: "Needs you", badge: waiting, render: () => <NeedsYouApp snapshot={snapshot} now={now} linkFor={linkFor} /> },
    ...snapshot.boards.map(({ definition, board }) => ({
      id: definition.key, name: definition.project, render: () => <BoardApp name={definition.project} board={board} linkFor={linkFor} />,
    })),
    { id: "team", name: "Team", render: () => <TeamApp snapshot={snapshot} linkFor={linkFor} /> },
    { id: "tasks", name: "Tasks", render: () => <TasksApp snapshot={snapshot} now={now} linkFor={linkFor} /> },
    { id: "budget", name: "Budget", render: () => <BudgetApp snapshot={snapshot} linkFor={linkFor} /> },
    { id: "activity", name: "Activity", render: () => <ActivityApp snapshot={snapshot} now={now} /> },
  ];

  return (
    <div ref={rootRef} className={`cd${phone ? " cd-phone" : ""}`} data-theme={dark ? "dark" : "light"}>
      <style>{STYLES}</style>
      <Wallpaper />
      {area && (
        <Shell
          key={storageKey ?? "preview"}
          area={area} phone={phone} apps={apps} storageKey={storageKey}
          menu={(tidy) => (
            <MenuBar {...{ snapshot, failed, freshAt, loading, sample, linkFor, onRefresh, now, phone }} onTidy={tidy} />
          )}
          widgets={(open) => <Widgets snapshot={snapshot} now={now} open={open} loading={loading} />}
          loading={loading}
        />
      )}
    </div>
  );
}

function Shell({ area, phone, apps, storageKey, menu, widgets, loading }: {
  area: Area; phone: boolean; apps: AppDefinition[]; storageKey?: string; loading: boolean;
  menu: (tidy: () => void) => ReactNode; widgets: (open: (id: string) => void) => ReactNode;
}) {
  const [layout, setLayout] = useState<Layout>(() => readLayout(storageKey) ?? defaultLayout(area));
  // Until someone moves a window, the default layout follows the screen size.
  const [custom, setCustom] = useState(() => readLayout(storageKey) !== null);
  const [phoneApp, setPhoneApp] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const shown = custom ? layout : defaultLayout(area);
  const top = Math.max(0, ...Object.values(shown).map((window) => window.z));

  const change = (id: string, next: Partial<WindowState>) => {
    const updated = { ...shown, [id]: { ...(shown[id] ?? defaultLayout(area).spare!), ...next } };
    setLayout(updated);
    setCustom(true);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // Private browsing can refuse storage. The layout then lasts for this visit.
    }
  };
  const open = (id: string) => {
    if (document.activeElement instanceof HTMLElement) returnTo.current = document.activeElement;
    if (phone) setPhoneApp(id);
    else change(id, { status: "open", z: top + 1 });
  };
  const tidy = () => {
    setCustom(false);
    try {
      if (storageKey) localStorage.removeItem(storageKey);
    } catch {
      // Nothing was stored, so there is nothing to remove.
    }
  };

  if (phone) {
    const current = apps.find((app) => app.id === phoneApp);
    return (
      <>
        {menu(tidy)}
        <main className="cd-home" inert={current ? true : undefined}>
          <nav className="cd-grid" aria-label="Apps">
            {apps.map((app) => <AppButton key={app.id} app={app} onOpen={() => open(app.id)} />)}
          </nav>
          {widgets(open)}
        </main>
        {current && (
          <section className="cd-sheet" aria-label={current.name}>
            <header>
              <button type="button" className="cd-back" autoFocus onClick={() => { setPhoneApp(null); returnTo.current?.focus(); }}>‹ Home</button>
              <h2>{current.name}</h2>
            </header>
            <div className="cd-body">{loading ? <Loading /> : current.render()}</div>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      {menu(tidy)}
      <aside className="cd-widgets" aria-label="At a glance">{widgets(open)}</aside>
      <main>
        {apps.map((app) => {
          const state = shown[app.id];
          if (state?.status !== "open") return null;
          return (
            <Window
              key={app.id} id={app.id} title={app.name} state={state} area={area} front={state.z === top}
              onChange={(next) => change(app.id, next)}
              onFocus={() => { if (state.z !== top) change(app.id, { z: top + 1 }); }}
              onHide={(status) => { change(app.id, { status }); document.getElementById(`cd-dock-${app.id}`)?.focus(); }}
            >
              {loading ? <Loading /> : app.render()}
            </Window>
          );
        })}
      </main>
      <nav className="cd-dock" aria-label="Apps">
        {apps.map((app) => (
          <AppButton key={app.id} app={app} status={shown[app.id]?.status} onOpen={() => open(app.id)} />
        ))}
      </nav>
    </>
  );
}

function AppButton({ app, status, onOpen }: { app: AppDefinition; status?: WindowState["status"]; onOpen: () => void }) {
  return (
    <button
      type="button" id={`cd-dock-${app.id}`} className="cd-app" onClick={onOpen}
      aria-label={app.badge ? `${app.name}, ${app.badge} waiting` : app.name}
    >
      <span className="cd-icon" data-app={app.id}><Glyph name={app.id} />{app.badge ? <b>{app.badge > 99 ? "99+" : app.badge}</b> : null}</span>
      <span className="cd-name">{app.name}</span>
      <i data-on={status === "open" || status === "hidden" ? "" : undefined} />
    </button>
  );
}

function Window({ id, title, state, area, front, onChange, onFocus, onHide, children }: {
  id: string; title: string; state: WindowState; area: Area; front: boolean; children: ReactNode;
  onChange: (next: Partial<WindowState>) => void; onFocus: () => void; onHide: (status: "closed" | "hidden") => void;
}) {
  // While dragging, the position lives here. It is saved once, on release.
  const [drag, setDrag] = useState<Partial<WindowState> | null>(null);
  const live = useRef<Partial<WindowState> | null>(null);
  const box = keepOnScreen({ ...state, ...drag }, area);
  const style: CSSProperties = state.zoomed
    ? { left: 8, top: MENU_BAR + 8, width: area.width - 16, height: area.height - MENU_BAR - 104, zIndex: state.z }
    : { left: box.x, top: box.y, width: box.w, height: box.h, zIndex: state.z };

  const begin = (event: ReactPointerEvent<HTMLElement>, mode: "move" | "size") => {
    if (event.button !== 0 || state.zoomed || (event.target as Element).closest("button")) return;
    const handle = event.currentTarget;
    const from = { px: event.clientX, py: event.clientY, ...box };
    handle.setPointerCapture(event.pointerId);
    const move = (next: PointerEvent) => {
      const dx = next.clientX - from.px;
      const dy = next.clientY - from.py;
      live.current = mode === "move" ? { x: from.x + dx, y: from.y + dy } : { w: from.w + dx, h: from.h + dy };
      setDrag(live.current);
    };
    const end = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      if (live.current) {
        const { x, y, w, h } = keepOnScreen({ ...state, ...live.current }, area);
        onChange({ x, y, w, h });
      }
      live.current = null;
      setDrag(null);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  return (
    <section
      className="cd-window" data-app={id} data-front={front ? "" : undefined} style={style} aria-label={title}
      // Raising on click, not on press, keeps the press available to links inside.
      onClick={onFocus}
    >
      <header onPointerDown={(event) => begin(event, "move")} onDoubleClick={() => onChange({ zoomed: !state.zoomed })}>
        <span className="cd-lights">
          <button type="button" aria-label={`Close ${title}`} onClick={(event) => { event.stopPropagation(); onHide("closed"); }}>×</button>
          <button type="button" aria-label={`Minimize ${title}`} onClick={(event) => { event.stopPropagation(); onHide("hidden"); }}>–</button>
          <button type="button" aria-label={`${state.zoomed ? "Restore" : "Zoom"} ${title}`} onClick={() => onChange({ zoomed: !state.zoomed })}>+</button>
        </span>
        <h2>{title}</h2>
      </header>
      <div className="cd-body" tabIndex={0}>{children}</div>
      {!state.zoomed && <span className="cd-grip" onPointerDown={(event) => begin(event, "size")} />}
    </section>
  );
}

function MenuBar({ snapshot, failed, freshAt, loading, sample, linkFor, onRefresh, onTidy, now, phone }: Omit<DesktopProps, "dark" | "storageKey"> & {
  now: Date; phone: boolean; onTidy: () => void;
}) {
  const working = snapshot.team?.filter((member) => member.state === "working").length ?? 0;
  const time = (date: Date) => date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const status = loading ? "Connecting…"
    : failed.length ? `Couldn't refresh ${failed.length > 3 ? "most data" : failed.join(", ")}${freshAt ? `. Last full update ${time(freshAt)}` : ""}`
      : working ? `${working} ${working === 1 ? "agent" : "agents"} working`
        : snapshot.team?.length && snapshot.team.every((member) => member.state === "paused") ? "All agents are paused" : "No agent is working right now";
  return (
    <header className="cd-menu">
      <strong>{snapshot.companyName ?? "Company"}</strong>
      <a {...linkFor("/dashboard")}>{phone ? "Paperclip" : "Open Paperclip"}</a>
      {!phone && <button type="button" onClick={onTidy}>Tidy windows</button>}
      {sample && <mark>Sample data</mark>}
      <span className="cd-status" role="status" data-state={failed.length ? "bad" : working ? "live" : "calm"}>{status}</span>
      {failed.length > 0 && <button type="button" onClick={onRefresh}>Try again</button>}
      {!phone && <time>{shortDate(now)}&ensp;{time(now)}</time>}
    </header>
  );
}

function Widgets({ snapshot, now, open, loading }: { snapshot: Snapshot; now: Date; open: (id: string) => void; loading: boolean }) {
  const { needsYou, pickups, budget, tasks } = snapshot;
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dash = loading ? "…" : "Not loaded";
  const spent = budget?.limitCents ? budget.spentCents / budget.limitCents : 0;
  return (
    <>
      <button type="button" className="cd-widget cd-hello" onClick={() => open("needsYou")}>
        <small>{greeting}</small>
        <big>{!needsYou ? dash : needsYou.length === 0 ? "Nothing is waiting for you" : `${needsYou.length} ${needsYou.length === 1 ? "thing needs" : "things need"} you`}</big>
      </button>
      <button type="button" className="cd-widget cd-target" onClick={() => open("pickups")}>
        <Ring share={pickups ? pickups.done / pickups.target : 0}><b>{pickups?.done ?? "–"}</b><span>{pickups ? `of ${pickups.target}` : ""}</span></Ring>
        <span>
          <big>Pickups</big>
          <small>{pickups ? `Done in the last ${pickups.days} days` : dash}</small>
          {pickups && <small>{pickups.next?.date ? `Next: ${pickups.next.title}, ${shortDate(pickups.next.date)}` : "No pickup has a date yet"}</small>}
        </span>
      </button>
      <button type="button" className="cd-widget" onClick={() => open("budget")}>
        <small>AI budget this month</small>
        <big>{budget ? money(budget.spentCents) : dash}{budget?.limitCents ? <em> of {money(budget.limitCents)}</em> : null}</big>
        {budget && budget.limitCents > 0 && <Meter share={spent} />}
      </button>
      <button type="button" className="cd-widget cd-counts" onClick={() => open("tasks")}>
        {tasks ? (
          <>
            <span><big>{tasks.inProgress}</big><small>In progress</small></span>
            <span data-bad={tasks.blocked ? "" : undefined}><big>{tasks.blocked}</big><small>Blocked</small></span>
            <span><big>{tasks.doneThisWeek}</big><small>Done this week</small></span>
          </>
        ) : <span><big>Tasks</big><small>{dash}</small></span>}
      </button>
    </>
  );
}

function Ring({ share, children }: { share: number; children: ReactNode }) {
  const length = 2 * Math.PI * 34;
  const filled = Math.min(1, Math.max(0, share)) * length;
  return (
    <span className="cd-ring">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" />
        {filled > 0 && <circle cx="40" cy="40" r="34" strokeDasharray={`${filled} ${length}`} />}
      </svg>
      <span>{children}</span>
    </span>
  );
}

function Meter({ share }: { share: number }) {
  return <span className="cd-meter" data-level={share >= 1 ? "over" : share >= 0.8 ? "near" : undefined}><i style={{ width: `${Math.min(100, share * 100)}%` }} /></span>;
}

const Loading = () => <p className="cd-empty">Loading…</p>;
function Missing({ what }: { what: string }) {
  return <p className="cd-empty"><b>Couldn't load {what}</b>Paperclip didn't answer. This view tries again every few seconds.</p>;
}
function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <p className="cd-empty"><b>{title}</b>{children}</p>;
}

interface AppProps { snapshot: Snapshot; linkFor: LinkFor }

function NeedsYouApp({ snapshot, now, linkFor }: AppProps & { now: Date }) {
  if (!snapshot.needsYou) return <Missing what="what needs you" />;
  if (!snapshot.needsYou.length) return <Empty title="Nothing is waiting for you">Emails, quotes, spending and hires that need your approval show up here.</Empty>;
  return (
    <ul className="cd-list">
      {snapshot.needsYou.map((item) => (
        <li key={item.id}>
          <a {...linkFor(item.href)}>
            <span className="cd-tag" data-kind={item.kind}>{item.kind}</span>
            <span className="cd-main"><b>{item.title}</b>{item.detail && <span className="cd-clamp">{item.detail}</span>}</span>
            <small>{item.at.getTime() ? <>{item.from && <>{item.from}<br /></>}{ago(item.at, now)}</> : "Now"}</small>
          </a>
        </li>
      ))}
    </ul>
  );
}

function BoardApp({ name, board, linkFor }: { name: string; board: Board | null; linkFor: LinkFor }) {
  if (!board) return <Missing what={name.toLowerCase()} />;
  if (!board.exists) return <Empty title={`No ${name} project yet`}>Create a project named “{name}” in Paperclip and its tasks appear here by stage.</Empty>;
  if (!board.total) return <Empty title={`No ${name.toLowerCase()} yet`}>Each task that an agent adds to the {name} project appears here.</Empty>;
  return (
    <div className="cd-board" style={{ "--n": board.columns.length } as CSSProperties}>
      {board.columns.map(({ stage, cards }) => (
        <section key={stage} data-empty={cards.length ? undefined : ""}>
          <h3>{STAGE_LABEL(stage)}<span>{cards.length}</span></h3>
          {cards.map((card) => (
            <a key={card.id} className="cd-card" {...linkFor(card.href)}>
              <b>{card.title}</b>
              {(card.date || card.place) && <span>{[card.date && shortDate(card.date), card.place].filter(Boolean).join(" · ")}</span>}
              {card.note && <span className="cd-clamp">{card.note}</span>}
              {card.stageMissing && <span className="cd-warn">Stage not written yet</span>}
            </a>
          ))}
        </section>
      ))}
    </div>
  );
}

const STATE_LABEL = { working: "Working", ready: "Ready", paused: "Paused", problem: "Problem" } as const;

function TeamApp({ snapshot, linkFor }: AppProps) {
  if (!snapshot.team) return <Missing what="your agents" />;
  if (!snapshot.team.length) return <Empty title="No agents yet">Agents that you add in Paperclip appear here with what they are doing.</Empty>;
  return (
    <ul className="cd-list">
      {snapshot.team.map((member) => (
        <li key={member.id}>
          <a {...linkFor(member.href)}>
            <span className="cd-face" data-state={member.state}>{member.name.slice(0, 1).toUpperCase()}</span>
            <span className="cd-main"><b>{member.name}</b><span className="cd-clamp">{member.doing ?? member.job}</span></span>
            <span className="cd-state" data-state={member.state}>{STATE_LABEL[member.state]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function TasksApp({ snapshot, now, linkFor }: AppProps & { now: Date }) {
  const { tasks } = snapshot;
  if (!tasks) return <Missing what="tasks" />;
  if (!tasks.rows.length) return <Empty title="No tasks yet">Work that you or the agents create appears here.</Empty>;
  const limit = 100;
  return (
    <>
      <ul className="cd-list">
        {tasks.rows.slice(0, limit).map((task) => (
          <li key={task.id}>
            <a {...linkFor(task.href)}>
              <span className="cd-dot" data-status={task.status} />
              <span className="cd-main"><b>{task.title}</b><span>{[STATUS_LABELS[task.status], task.owner].filter(Boolean).join(" · ")}</span></span>
              <small>{ago(task.updatedAt, now)}</small>
            </a>
          </li>
        ))}
      </ul>
      {tasks.rows.length > limit && <a className="cd-more" {...linkFor("/issues")}>See all {tasks.rows.length} tasks in Paperclip</a>}
    </>
  );
}

function BudgetApp({ snapshot, linkFor }: AppProps) {
  const { budget, team } = snapshot;
  if (!budget || !team) return <Missing what="the budget" />;
  const left = budget.limitCents - budget.spentCents;
  return (
    <div className="cd-money">
      <p><big>{money(budget.spentCents)}</big>{budget.limitCents ? ` of ${money(budget.limitCents)} spent on AI this month. ${left >= 0 ? `${money(left)} left.` : `${money(-left)} over.`}` : " spent on AI this month. No limit is set."}</p>
      {budget.limitCents > 0 && <Meter share={budget.spentCents / budget.limitCents} />}
      <ul className="cd-list">
        {team.map((member) => (
          <li key={member.id}>
            <a {...linkFor(member.href)}>
              <span className="cd-main"><b>{member.name}</b>{member.budgetCents > 0 && <Meter share={member.spentCents / member.budgetCents} />}</span>
              <small>{money(member.spentCents)}{member.budgetCents > 0 && ` of ${money(member.budgetCents)}`}</small>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActivityApp({ snapshot, now }: { snapshot: Snapshot; now: Date }) {
  if (!snapshot.activity) return <Missing what="activity" />;
  if (!snapshot.activity.length) return <Empty title="Nothing has happened yet">Everything your agents do is listed here, newest first.</Empty>;
  return (
    <ul className="cd-list">
      {snapshot.activity.map((row) => (
        <li key={row.id}><p><span className="cd-main"><span><b>{row.who}</b> {row.what}</span></span><small>{ago(row.at, now)}</small></p></li>
      ))}
    </ul>
  );
}
