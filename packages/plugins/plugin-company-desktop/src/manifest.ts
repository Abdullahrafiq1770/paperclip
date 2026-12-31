import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";
import { DEFAULT_CONFIG } from "./config.js";

const PLUGIN_ID = "paperclip.company-desktop";

const manifest: PaperclipPluginManifestV1 = {
  id: PLUGIN_ID,
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Company Desktop",
  description: "Desktop-style live view of the company: what waits for you, pickups, leads, agents, tasks and AI budget.",
  author: "Paperclip",
  categories: ["ui"],
  capabilities: ["ui.page.register", "ui.action.register"],
  instanceConfigSchema: {
    type: "object",
    properties: {
      pickupTarget: {
        type: "integer",
        title: "Pickup target",
        description: "How many pickups you want within the number of days below.",
        minimum: 1,
        default: DEFAULT_CONFIG.pickupTarget,
      },
      pickupTargetDays: {
        type: "integer",
        title: "Days the target covers",
        description: "Use 30 for a monthly target or 90 for a quarter.",
        minimum: 1,
        maximum: 366,
        default: DEFAULT_CONFIG.pickupTargetDays,
      },
    },
  },
  entrypoints: {
    worker: "./dist/worker.js",
    ui: "./dist/ui",
  },
  ui: {
    slots: [
      {
        type: "page",
        id: "company-desktop-page",
        displayName: "Desktop",
        exportName: "DesktopPage",
        routePath: "desktop",
      },
      {
        type: "globalToolbarButton",
        id: "company-desktop-button",
        displayName: "Desktop",
        exportName: "DesktopToolbarLink",
      },
    ],
  },
};

export default manifest;
