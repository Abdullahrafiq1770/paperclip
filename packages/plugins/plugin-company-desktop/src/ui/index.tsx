import { useHostNavigation, usePluginData, type PluginPageProps } from "@paperclipai/plugin-sdk/ui";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_CONFIG, type DesktopConfig } from "../config.js";
import { buildSnapshot } from "../model.js";
import { useLiveData } from "./data.js";
import { Desktop } from "./Desktop.js";

/** Follows the light or dark class that Paperclip sets on the page. */
export function usePageIsDark(): boolean {
  const read = () => document.documentElement.classList.contains("dark");
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

export function DesktopPage({ context }: PluginPageProps) {
  const companyId = context.companyId;
  const navigation = useHostNavigation();
  const dark = usePageIsDark();
  const live = useLiveData(companyId);
  const { data: config, error: configError, refresh: refreshConfig } = usePluginData<DesktopConfig>("config", { companyId });
  const snapshot = useMemo(
    () => buildSnapshot(live.raw, config ?? DEFAULT_CONFIG, new Date()),
    [live.raw, config],
  );
  // The desktop covers the whole window, so it renders outside the page column.
  return createPortal(
    <Desktop
      snapshot={snapshot}
      failed={configError ? [...live.failed, "the pickup target"] : live.failed}
      freshAt={live.freshAt}
      loading={live.loading}
      dark={dark}
      storageKey={`paperclip.company-desktop.${companyId}`}
      linkFor={(path) => navigation.linkProps(path)}
      onRefresh={() => { live.refresh(); if (configError) refreshConfig(); }}
    />,
    document.body,
  );
}

/** Opens the desktop from the top bar of every page. */
export function DesktopToolbarLink() {
  const navigation = useHostNavigation();
  return (
    <a
      {...navigation.linkProps("/desktop")}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="13" rx="2" /><path d="M9 21h6M12 17v4" />
      </svg>
      Desktop
    </a>
  );
}
