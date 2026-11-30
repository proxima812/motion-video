# @the_tatarverse hosts for the quad / relay reels: copy every pose photo
# avatars/<host>/<NN>_<поза>.png -> public/quad/<host>/<latin>.png and write src/kit/quadFit.ts
# (per-photo scale so every photo fills the 540x590 box by height, like FIT_AHU in talk.tsx).
#   python3 scripts/quad-avatars.py              - all hosts
#   python3 scripts/quad-avatars.py aysylu       - copy only the listed hosts (quadFit.ts is still written for all)
# Copies are cleaned: near-invisible alpha noise goes to 0 (a faint frame along the photo edge would show as a
# rectangle under the white sticker outline), small photos (< 700 px tall) are upscaled 2x (Lanczos + light sharpen).
# QuadHost = the four hosts of the quad series (V60-V74); HostId = every host with a photo set (relay reels, presets).
import os, sys
from PIL import Image, ImageFilter

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUAD = ["ahu", "alicja", "kamilya", "alsu"]
HOSTS = QUAD + ["aysylu", "chulpan"]
NAMES = {
    "00_нейтральная": "neutral", "01_задумчивая": "pensive", "02_мечтательная": "dreamy", "03_недовольная": "displeased",
    "04_удивление": "surprised", "05_радостно_машет": "waving", "06_вдохновение": "inspired", "06_объясняет": "explaining",
    "07_восторг": "delighted", "07_скепсис": "skeptical", "8_размышляет": "thinking", "9_сдержанная_улыбка": "soft-smile",
    "10_смех": "laughing", "11_недоумение": "puzzled", "12_разочарование": "disappointed", "14_улыбка_вверх": "smile-up",
    # Aysylu / Chulpan sets are numbered 00-55 without gaps (like the *_anime sets)
    "07_объясняет": "explaining", "08_восторг": "delighted", "09_скепсис": "skeptical", "10_размышляет": "thinking",
    "11_сдержанная_улыбка": "soft-smile", "12_смех": "laughing", "13_недоумение": "puzzled", "14_разочарование": "disappointed",
    "15_улыбка_вверх": "smile-up",
    "16_указывает_вверх": "point-up", "17_указывает_вниз": "point-down", "18_показывает_влево": "present-left",
    "19_показывает_вправо": "point-right", "20_пожимает_плечами": "shrug", "21_рука_у_сердца": "hand-on-heart", "22_стоп": "stop",
    "23_палец_у_губ": "shush", "24_аплодирует": "clapping", "25_большой_палец": "thumbs-up", "26_скрещенные_руки": "arms-crossed",
    "27_фейспалм": "facepalm", "28_сердце_руками": "heart-hands", "29_победа": "victory", "30_слушает": "listening",
    "31_подмигивает": "wink", "32_смущение": "embarrassed", "33_тревога": "anxious", "34_испуг": "scared", "35_облегчение": "relieved",
    "36_гордость": "proud", "37_растрогана": "touched", "38_раздражение": "annoyed", "39_воздушный_поцелуй": "air-kiss",
    "40_сдерживает_смех": "holding-laugh", "41_притворно_плачет": "fake-cry", "42_закатывает_глаза": "eye-roll",
    "43_надула_щёки": "puffed-cheeks", "44_шепчет_секрет": "whisper", "45_зевает": "yawn", "46_отвращение": "disgust",
    "47_любопытство": "curious", "48_скука": "bored", "49_решимость": "determined", "50_подозрение": "suspicious",
    "51_благодарность": "grateful", "52_обида": "hurt", "53_нетерпение": "impatient",
    "54_растерянность": "flustered", "55_восхищение": "heart-eyes",
}
BOX = 540 / 590
EDGE = 6  # px band along the photo border where faint alpha is noise


def clean(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    a = im.getchannel("A")
    px = a.load()
    for y in range(h):
        border_y = y < EDGE or y >= h - EDGE
        for x in range(w):
            v = px[x, y]
            if v and (v < 6 or (v < 128 and (border_y or x < EDGE or x >= w - EDGE))):
                px[x, y] = 0
    im.putalpha(a)
    if h < 700:  # upscale small photos in premultiplied alpha (no dark fringes), then a light sharpen
        big = im.convert("RGBa").resize((w * 2, h * 2), Image.LANCZOS).convert("RGBA")
        rgb = big.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
        rgb.putalpha(big.getchannel("A"))
        im = rgb
    return im


only = set(sys.argv[1:])
fit = {}
for h in HOSTS:
    src, dst = os.path.join(root, "avatars", h), os.path.join(root, "public", "quad", h)
    fit[h] = {}
    if not os.path.isdir(src):  # a clone without this host's photo set: keep her type, no poses
        print(h, "- no avatars/" + h + ", skipped")
        continue
    copy = not only or h in only
    os.makedirs(dst, exist_ok=True)
    readme = []
    for fn in sorted(os.listdir(src)):
        stem, ext = os.path.splitext(fn)
        if ext.lower() != ".png": continue
        if stem not in NAMES: raise SystemExit(f"unknown pose {h}/{fn}: add it to NAMES and to Emotion in TatAvatar.tsx")
        e = NAMES[stem]
        im = Image.open(os.path.join(src, fn))
        w, hh = im.size
        if copy: clean(im).save(os.path.join(dst, f"{e}.png"), optimize=False)
        fit[h][e] = round(max(1, w / hh / BOX), 3)
        readme.append(f"{e}.png <- avatars/{h}/{fn}")
    if copy: open(os.path.join(dst, "README.txt"), "w", encoding="utf-8").write("\n".join(readme) + "\n")
    print(h, len(fit[h]), "poses", "copied" if copy else "(fit only)")

q = lambda e: f'"{e}"'
L = ["// Generated by scripts/quad-avatars.py: per-photo scale of each host's poses (public/quad/<host>/<pose>.png).",
     'import type { Emotion } from "./TatAvatar";', "",
     "/** the four hosts of the quad series */",
     "export type QuadHost = " + " | ".join(q(h) for h in QUAD) + ";",
     "/** every host with a photo set (relay reels, presets) */",
     "export type HostId = QuadHost | " + " | ".join(q(h) for h in HOSTS if h not in QUAD) + ";",
     "export const HOST_IDS: HostId[] = [" + ", ".join(q(h) for h in HOSTS) + "];", "",
     "export const QUAD_POSES: Record<HostId, Emotion[]> = {"]
for h in HOSTS: L.append(f"  {h}: [{', '.join(q(e) for e in fit[h])}],")
L += ["};", "", "export const QUAD_FIT: Record<HostId, Partial<Record<Emotion, number>>> = {"]
for h in HOSTS: L.append(f"  {h}: {{ {', '.join(f'{q(e)}: {v}' for e, v in fit[h].items() if v != 1)} }},")
L += ["};", ""]
open(os.path.join(root, "src", "kit", "quadFit.ts"), "w", encoding="utf-8").write("\n".join(L))
print("src/kit/quadFit.ts written")
