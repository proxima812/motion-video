// Many stills of one composition in a single bundle + browser session (much faster than `remotion still` per frame).
//   node scripts/stills.mjs <CompositionId> <outDir> <frame> [frame ...] [--props='{"name":"preset-aysylu-fuchsia"}'] [--entry=src/kit/styles26/preview.tsx]   -> <outDir>/f<frame>.jpg
// --entry = another registerRoot file (light entries bundle only what they need: fewer fonts, faster first frame)
// Mirrors remotion.config.ts (Tailwind v4, "@/..." alias, local Google Fonts, ANGLE GL) - keep in sync if the config changes.
import path from "node:path";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";

const argv = process.argv.slice(2);
const propsArg = argv.find((a) => a.startsWith("--props="));
const entryArg = argv.find((a) => a.startsWith("--entry="));
const inputProps = propsArg ? JSON.parse(propsArg.slice("--props=".length)) : {};
const [id, outDir, ...rest] = argv.filter((a) => a !== propsArg && a !== entryArg);
const frames = rest.flatMap((a) => a.split(/[\s,]+/)).filter(Boolean); // zsh passes "$FR" as one word
if (!id || !outDir || !frames.length) {
  console.error("usage: node scripts/stills.mjs <CompositionId> <outDir> <frame> [frame ...]");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.resolve(entryArg ? entryArg.slice("--entry=".length) : "src/index.ts"),
  webpackOverride: (config) => {
    const c = enableTailwind(config);
    // local Google Fonts (scripts/fonts-local.mjs), as in remotion.config.ts
    const aliases = path.resolve("src/fonts/google/aliases.json");
    const fonts = existsSync(aliases) ? Object.fromEntries(JSON.parse(readFileSync(aliases, "utf8")).map((f) => [`@remotion/google-fonts/${f}$`, path.resolve("src/fonts/google", `${f}.ts`)])) : {};
    return { ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), ...fonts, "@": path.resolve("src") } } };
  },
});
const chromiumOptions = { gl: "angle" };
// the catalog loads many Google Fonts + WebGL shaders: give the first frame time (default 30 s is too short)
const timeoutInMilliseconds = 180000;
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds });
for (const fr of frames.map(Number)) {
  const t = Date.now();
  await renderStill({ composition, serveUrl, inputProps, frame: fr, output: path.join(outDir, `f${fr}.jpg`), imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance: browser, chromiumOptions, overwrite: true, timeoutInMilliseconds });
  console.log(`f${fr} ${Date.now() - t} ms`);
}
await browser.close({ silent: true });
