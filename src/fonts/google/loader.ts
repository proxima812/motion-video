import { continueRender, delayRender, staticFile } from "remotion";

// Local Google Fonts (scripts/fonts-local.mjs): the same API as @remotion/google-fonts/<Family>
// (loadFont(style, { weights, subsets }) -> { fontFamily, ... }), but every font file is read from
// public/fonts/google (a copy of fonts.gstatic.com) - renders no longer depend on Google answering in time.
// A file missing locally (e.g. on a machine where the script was not run) falls back to fonts.gstatic.com.

export type LocalFontMeta = {
  fontFamily: string;
  unicodeRanges: Record<string, string>;
  /** unique remote urls; fonts[style][weight][subset] = index in it */
  urls: string[];
  /** local path (inside public/) per url index, null = not downloaded */
  local: (string | null)[];
  fonts: Record<string, Record<string, Record<string, number>>>;
};

type Options = { weights?: string[]; subsets?: string[]; document?: Document; ignoreTooManyRequestsWarning?: boolean };

const loaded = new Map<string, Promise<void>>();
const dataCache = new Map<number | string, Promise<ArrayBuffer>>();

const fetchData = (meta: LocalFontMeta, i: number): Promise<ArrayBuffer> => {
  const key = meta.urls[i];
  let p = dataCache.get(key);
  if (!p) {
    p = (async () => {
      const local = meta.local[i];
      if (local) {
        try {
          const r = await fetch(staticFile(local));
          if (r.ok) return await r.arrayBuffer();
        } catch {
          // fall through to Google
        }
      }
      console.warn(`[fonts] ${meta.fontFamily}: no local file, loading ${meta.urls[i]}`);
      const r = await fetch(meta.urls[i]);
      if (!r.ok) throw new Error(`[fonts] ${meta.fontFamily}: ${r.status} ${meta.urls[i]}`);
      return r.arrayBuffer();
    })();
    dataCache.set(key, p);
  }
  return p;
};

export const makeFont = (meta: LocalFontMeta) => {
  const loadFont = (style?: string, options?: Options) => {
    const promises: Promise<void>[] = [];
    if (typeof FontFace !== "undefined" && typeof document !== "undefined") {
      const styles = style ? [style] : Object.keys(meta.fonts);
      for (const st of styles) {
        const byWeight = meta.fonts[st];
        if (!byWeight) throw new Error(`The font ${meta.fontFamily} does not have a style ${st}`);
        const weights = options?.weights ?? Object.keys(byWeight);
        for (const w of weights) {
          const bySubset = byWeight[w];
          if (!bySubset) throw new Error(`The font ${meta.fontFamily} does not have a weight ${w} in style ${st}`);
          const subsets = options?.subsets ?? Object.keys(bySubset);
          for (const sub of subsets) {
            const i = bySubset[sub];
            if (i === undefined) throw new Error(`weight: ${w} subset: ${sub} is not available for '${meta.fontFamily}'`);
            const key = `${meta.fontFamily}-${st}-${w}-${sub}`;
            let p = loaded.get(key);
            if (!p) {
              const handle = delayRender(`Loading font ${key} (local)`, { timeoutInMilliseconds: 60000 });
              const target = options?.document ?? document;
              p = fetchData(meta, i)
                .then((data) => {
                  const face = new FontFace(meta.fontFamily, data, { weight: w, style: st, unicodeRange: meta.unicodeRanges[sub] });
                  return face.load().then((f) => {
                    target.fonts.add(f);
                  });
                })
                .catch((e) => {
                  console.error(e);
                })
                .finally(() => continueRender(handle));
              loaded.set(key, p);
            }
            promises.push(p);
          }
        }
      }
    }
    return { fontFamily: meta.fontFamily, fonts: meta.fonts, unicodeRanges: meta.unicodeRanges, waitUntilDone: () => Promise.all(promises).then(() => undefined) };
  };
  return { fontFamily: meta.fontFamily, getInfo: () => meta, loadFont, loadVariableFont: loadFont };
};
