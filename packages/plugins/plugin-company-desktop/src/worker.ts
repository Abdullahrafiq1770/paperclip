import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import { readConfig } from "./config.js";

const plugin = definePlugin({
  async setup(ctx) {
    ctx.data.register("config", async (params: Record<string, unknown>) => {
      const companyId = typeof params.companyId === "string" ? params.companyId : undefined;
      return readConfig(await ctx.config.get(companyId));
    });
  },

  async onHealth() {
    return { status: "ok", message: "Company Desktop ready" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
