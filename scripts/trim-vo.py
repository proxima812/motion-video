# Trim silence around each voice line and optionally speed it up (pitch kept).
# Reads public/vN/vo/raw/l*.mp3+json, writes public/vN/vo/l*.mp3+json with rescaled timings.
# Usage: python3 scripts/trim-vo.py N [tempo]   tempo = one value for all lines or a comma list, one per line (1.06,1.06,1.02,...)
import json, os, re, subprocess, sys
N, arg = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "1.0"
TS = [float(x) for x in arg.split(",")]
d = f"public/v{N}/vo"; i = 1
while os.path.exists(f"{d}/raw/l{i}.json"):
    T = TS[i - 1] if len(TS) > 1 else TS[0]
    a = json.load(open(f"{d}/raw/l{i}.json", encoding="utf-8"))
    ch, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    # skip [tags] when finding first/last spoken char
    inside, idx = False, []
    for k, c in enumerate(ch):
        if c == "[": inside = True
        if not inside and not c.isspace(): idx.append(k)
        if c == "]": inside = False
    # real start of the sound: v4 places the first spoken char late after a leading [tag] (up to ~0.4 s),
    # so trimming by the alignment alone cut the first word; keep everything from the audio onset
    out = subprocess.run(["ffmpeg", "-i", f"{d}/raw/l{i}.mp3", "-af", "silencedetect=noise=-45dB:d=0.04", "-f", "null", "-"], capture_output=True, text=True).stderr
    sil_s = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    sil_e = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    onset = sil_e[0] if sil_s and sil_s[0] < 0.01 and sil_e else 0.0
    al = st[idx[0]]
    if 0 < al - onset < 0.6:  # the first word really starts at the onset
        st = list(st); st[idx[0]] = onset
    t0 = max(0, min(st[idx[0]] - 0.04, onset - 0.03)); t1 = en[idx[-1]] + 0.15
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/raw/l{i}.mp3", "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}",
                    "-af", f"atempo={T},afade=t=out:st={(t1-t0)/T-0.05:.3f}:d=0.05", "-b:a", "192k", f"{d}/l{i}.mp3"], check=True)
    sc = lambda ts: [round(max(0, (t - t0) / T), 4) for t in ts]
    json.dump({"characters": ch, "character_start_times_seconds": sc(st), "character_end_times_seconds": sc(en)},
              open(f"{d}/l{i}.json", "w", encoding="utf-8"), ensure_ascii=False)
    i += 1
print(f"v{N}: {i-1} lines, tempo {arg}")
