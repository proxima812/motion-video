import fs from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16);
Config.setPixelFormat("yuv420p");
Config.setChromiumOpenGlRenderer("angle"); // WebGL2 for tactile-glass-ui

// Google Fonts from local files (scripts/fonts-local.mjs): every @remotion/google-fonts/<Family> import resolves to
// src/fonts/google/<Family>.ts, which reads public/fonts/google instead of fonts.gstatic.com (no render timeouts).
const localFonts = (): Record<string, string> => {
  const dir = path.resolve(process.cwd(), "src/fonts/google");
  const file = path.join(dir, "aliases.json");
  if (!fs.existsSync(file)) return {};
  const families: string[] = JSON.parse(fs.readFileSync(file, "utf8"));
  return Object.fromEntries(families.map((f) => [`@remotion/google-fonts/${f}$`, path.join(dir, `${f}.ts`)]));
};

// Tailwind v4 + "@/..." alias for shadcn / Remocn components + local Google Fonts
Config.overrideWebpackConfig((config) => {
  const c = enableTailwind(config);
  return {
    ...c,
    resolve: {
      ...c.resolve,
      alias: { ...(c.resolve?.alias ?? {}), ...localFonts(), "@": path.resolve(process.cwd(), "src") },
    },
  };
});
