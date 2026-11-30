# motion-video

## Git
- Commit ANY change right away, without asking: code, components, rules, skills, configs — every edit, however small (one logical change = one commit, clear message). Never leave uncommitted work at the end of a step. Push to `origin main` (or the current branch), so any step can be rolled back.
- Only the engine, components and rules are in git. Never commit reels/media (`video/`, `public/`, `out/`, `avatars/ahu/`, `SFX/`, audio/video files) or keys (`.env`, tokens) — see `.gitignore`.

## Host style presets
- Every @the_tatarverse host has her own reel style, tied to the avatar: animation, elements, decor, way of telling the idea, palette family and cover styles. Code: `src/kit/presets/<host>.tsx`; full rules: `.claude/skills/new-v/SKILL.md` «Пресеты ведущих»; samples V75-V77; relay code example (parked, had Alsu): `video/81-*/src-parked/`.
  - Ahu - эксперт: covers giant-number / timer; grid + ripple bg, mask slide-ups, fast cuts; thesis → number → short conclusion; palettes emerald / gold / forest.
  - Alicja - подруга: cover bubble; warm glows + dots, handwritten accents, soft blur crossfades; story → feeling → soft conclusion; palettes honey / terracotta / caramel.
  - Камиля - хранительница: covers form-stamp / map; ruled paper, Prata serif, slow dissolves; «раньше → сейчас» → moral; palettes garnet / rose / olive.
  - Айсылу - стилистка (V81): no approved covers yet; studio backdrop + Didone masthead (Yeseva One), swatches, tags, flash cuts, glides behind a mask; look → detail → punchline; palettes fuchsia / cherry / noir; voice Jasmine `tj9wwIq7s2HekkDfg1KH`.
  - Чулпан - исследовательница (V81): no approved covers yet; graph-paper notebook, pen strokes, highlighter, specimen cards with IPA, scan-line wipes; question → evidence → discovery; palettes teal / slate / lagoon; voice Mishki `Jhqrj1kYppTq06Kj3KFa`.
- Алсу was removed for good (2026-11-30): never use her (avatar, voice, preset, covers); five hosts remain.
- Style 2026 looks (`src/kit/styles26`, `STYLE26_LOOK`): Ahu liquid glass, Alicja scrapbook, Kamilya museum, Aysylu runway, Chulpan x-ray; the spoken words always leave the host in her own way (never an on-screen caption bar). Relays V80 / V81 are built in them.
- The republic is «Башкортостан» only, never «Башкирия» (text, voice, screen, captions).
- A single-host tatarverse reel uses its host's preset by default (`SoloReel` with `look: true`, the host's Title / motion / elements, cover in one of her styles, one palette of her family, the next reel of that host takes another). «Основной» (default kit) stays for @const_proxima and reels without a preset. Duo / quad reels only when the reel needs them.
- Never give a host another host's style, palette or cover styles. A new element goes into its host's preset file (and her `Showcase`).

## Fonts
- Google Fonts are local: every `@remotion/google-fonts/<Family>` import is aliased (remotion.config.ts, scripts/stills.mjs) to `src/fonts/google/<Family>.ts`, which reads `public/fonts/google` (fallback: fonts.gstatic.com). After adding a new family import, or on a fresh machine (public/ is not in git), run `bun scripts/fonts-local.mjs` and commit the regenerated stand-ins.

## Package manager
- Always use `bun` / `bunx` (e.g. `bunx remotion still ...`). Never `npx`, `npm` or `pnpm`.
