// Builds one self-contained HTML file that shows the desktop with sample data.
// It needs no Paperclip server. Usage: node scripts/build-preview.mjs [output.html]
import esbuild from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.resolve(process.argv[2] ?? path.join(packageRoot, "dist/preview.html"));

const result = await esbuild.build({
  entryPoints: [path.join(packageRoot, "preview/main.tsx")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["es2022"],
  jsx: "automatic",
  minify: true,
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
const script = result.outputFiles[0].text.replaceAll("</script", "<\\/script");

await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Company desktop preview</title>
<meta name="claude:search" content="A desktop-style live view of a recycling company with windows, a dock and widgets. It shows approvals, pickups, leads, agents, tasks and AI budget. All data on the page is sample data.">
</head>
<body style="margin:0">
<div id="root"></div>
<script>${script}</script>
</body>
</html>
`);
console.log(output);
