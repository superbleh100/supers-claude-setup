---
name: "making-explainer-videos"
description: "Makes a short animated explainer video (Manim) from one topic phrase: checked script, silent subtitled draft, and a video pack that the user's PC voices with their cloned voice."
---

# Making explainer videos

The chat makes the picture; the user's PC makes the voice. This skill writes a checked script, renders silent scenes with Manim CE in the code sandbox, burns subtitles into a draft, and zips a video pack. The user drags the pack onto `make-final.bat` on their PC, which voices each line with Chatterbox from their own voice clips. The voice clips never come to the chat.

## Rules for every run

1. **Two OKs from the user.** Get their OK on the script before rendering, and on the draft before the pack is final. A render takes minutes and a wrong script wastes all of it.
2. **Every claim is labelled.** Each script row carries FACT (with a source), INFERENCE, GUESS or Analogy. Before the video is shared outside the family, run a separate fact-check (the fact-checking-deliverables skill). Explainer viewers trust a confident voice.
3. **Each line has a mood.** One of `informative` (default), `fun`, `passionate`, `calm`, `timid`. Use `calm` for the last line. The PC picks the matching voice clip, so a wrong mood is heard, not seen.
4. **The pack format is fixed.** `make-final.bat` reads exactly the files and fields in "Pack format" below. Do not rename them.
5. **No LaTeX.** The sandbox has no LaTeX. Use `Text`, never `Tex` or `MathTex`; write formulas with Unicode (x², π, ≈, ×).
6. **Plain words.** Write for an intelligent adult who does not know the topic. Define each term on screen at first use. Give one everyday comparison per new idea. Short sentences, one idea each, 2 to 4 sentences per line.

## Workflow

Copy this checklist and tick it off:

```text
Video progress:
- [ ] 1 Brief: topic, length, viewers
- [ ] 2 Script table written and labelled
- [ ] 3 User OK on the script
- [ ] 4 Sandbox ready (Manim CE 0.22.1 imports)
- [ ] 5 Scenes coded and quick-rendered; contact sheet clean
- [ ] 6 Full render, draft.mp4 built
- [ ] 7 User OK on the draft
- [ ] 8 Video pack zip made and checked
- [ ] 9 Hand-off message sent
```

**Step 1. Brief.** From the phrase, set the topic, a length (default 2 to 4 minutes, 6 to 10 scenes, about 30 lines) and the viewers (default: the user and friends). Ask only what you cannot guess. Done when the three are stated in one line.

**Step 2. Script.** Research the facts (web search; prefer primary sources). Write `script.md`: a title line, then a table with columns `# | On screen | Narration / subtitle | Mood | Label, source`, then "Terms used" and "Sources". Done when every row has a mood and a label.

**Step 3. User OK.** Show the script table. Change it until the user says OK.

**Step 4. Sandbox.** Run:

```bash
python3 -c "import manim" 2>/dev/null || {
  (sudo apt-get install -y libpango1.0-dev pkg-config ffmpeg || apt-get install -y libpango1.0-dev pkg-config ffmpeg) >/dev/null 2>&1
  python3 -m venv /tmp/mvenv && /tmp/mvenv/bin/pip install -q manim==0.22.1; }
```

Use `/tmp/mvenv/bin/manim` if the venv was made. (System pip often fails on Debian with "externally managed" or missing pangocairo; the venv avoids both.) Done when `manim --version` prints 0.22.1.

**Step 5. Scenes.** Write `src/lines.py` and `src/video.py` from the templates below: one `Narrated` scene class per scene (`S01`, `S02`, ...), and one `self.say(...)` per narration line. Quick-render with `-ql`, then make a contact sheet per scene (`ffmpeg -i S01.mp4 -vf "fps=1/2,scale=480:-1,tile=4x3" sheet.png`) and look at it. Check for: overlapping text, text off screen, content below y = -2.6 (the subtitle band), and leftover objects from the last line. Done when every sheet is clean. If not, fix and re-render that scene only.

**Step 6. Full render.** Render each scene at `-qh` (1080p 60 fps, about 1 to 3 minutes per scene). Then run `build.py` (template below). It joins the clips, writes the subtitles and narration files, and burns subtitles into `draft.mp4`. Done when `draft.mp4` plays and its length matches the sum of the scene clips.

**Step 7. User OK.** Give the user `draft.mp4` and the contact sheets. Fix what they ask, re-render only the changed scenes, and run `build.py` again.

**Step 8. Pack.** `build.py` also writes the pack folder. Zip it as `<slug>-video-pack.zip`. Check: every scene clip exists, `narration.json` has one row per line with a valid mood, and the zip opens. If a check fails, return to Step 6.

**Step 9. Hand-off.** Give the user the zip and the draft, then tell them:
1. Save the zip in `your video folder (for example C:/Users/you/Videos/Claude)`.
2. Drag it onto `D:/Coding/video-studio/make-final.bat`.
3. Wait about 2 minutes for a 3-minute video. `<slug>-video-pack-voiced.mp4` appears next to the zip.

## Pack format (read by make-final.bat)

```text
<slug>-video-pack/
  scenes/S01.mp4 ...   silent, NO subtitles, 1920x1080 60 fps
  narration.json       list of rows (fields below)
  narration.csv        same rows as CSV
  narration.txt        "[S01.1] text" per line
  subtitles.srt        draft subtitles (the PC writes new ones from the real voice times)
  script.md            the checked script
  README.txt           what is in the pack and how to use it
```

Row fields: `id, scene, line_in_scene, scene_start_s, scene_end_s, video_start_s, video_end_s, slot_s, text, mood`. The PC places each line at `scene_start_s`; if the voice runs long, it holds the scene's last frame, so slots may be a little short but never need to be exact.

## Timing

The user's cloned voice speaks about 3.7 words per second. `say()` gives each line `words / 3.0 + 0.35` seconds (minimum 2.2 s): long enough to read the subtitle, without long quiet gaps after the voice.

## Template: src/lines.py

```python
# One entry per narration line, grouped by scene key. Text, or (text, mood).
LINES = {
 "s01": [
  "Every part of a computer plugs into one board: the motherboard.",
  ("Think of it as a city, with roads for data and a power grid.", "fun"),
 ],
 "s02": [("So that is the whole idea.", "calm")],
}
```

## Template: src/video.py (base class and one scene)

```python
from manim import *
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from lines import LINES
config.background_color = "#1c1c1c"
TIMING_DIR = os.environ.get("TIMING_DIR", "/tmp/timing"); os.makedirs(TIMING_DIR, exist_ok=True)
MOODS = {"informative", "fun", "passionate", "calm", "timid"}

def line(entry):
    text, mood = (entry, "informative") if isinstance(entry, str) else entry
    assert mood in MOODS, f"bad mood {mood}"
    return text, mood

class Narrated(Scene):
    key = None
    def setup(self):
        self.idx = 0; self.log = []
    def say(self, *anims, run_time=None, rate=3.0, minimum=2.2):
        text, mood = line(LINES[self.key][self.idx]); self.idx += 1
        start = self.renderer.time
        read = max(minimum, len(text.split()) / rate) + 0.35
        used = 0
        if anims:
            rt = run_time or min(max(1.0, read * 0.6), 3.0)
            self.play(*anims, run_time=rt); used = rt
        if read - used > 0: self.wait(read - used)
        self.log.append({"text": text, "mood": mood, "start": round(start, 3), "end": round(self.renderer.time, 3)})
    def tear_down(self):
        assert self.idx == len(LINES[self.key]), f"{self.key}: used {self.idx} of {len(LINES[self.key])} lines"
        json.dump({"lines": self.log}, open(os.path.join(TIMING_DIR, self.key + ".json"), "w"), indent=1)
    def clear_stage(self, rt=0.6):
        if self.mobjects: self.play(*[FadeOut(m) for m in self.mobjects], run_time=rt)

class S01(Narrated):
    key = "s01"
    def construct(self):
        title = Text("How a motherboard works", font_size=56, weight=BOLD).to_edge(UP, buff=0.5)
        self.say(Write(title))
        self.say(FadeIn(Text("roads · power · clock", font_size=36)))
        self.clear_stage()
```

Render: `cd src && TIMING_DIR=../timing manim -qh video.py S01 S02 ...`. Copy each `media/videos/video/1080p60/Sxx.mp4` into `clips/`.

## Template: build.py

Run: `python3 build.py clips timing pack "<Video title>"`. It writes the pack folder and `pack/../draft.mp4`.

```python
import json, os, subprocess, sys, csv, glob
CLIPS, TIM, OUT, TITLE = sys.argv[1:5]
os.makedirs(os.path.join(OUT, "scenes"), exist_ok=True)
scenes = sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(CLIPS, "S*.mp4")))
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
off, srt, rows = 0.0, [], []
for sc in scenes:
    clip = os.path.join(CLIPS, sc + ".mp4")
    subprocess.check_call(["cp", clip, os.path.join(OUT, "scenes", sc + ".mp4")])
    for i, ln in enumerate(json.load(open(os.path.join(TIM, sc.lower() + ".json")))["lines"], 1):
        a, b = off + ln["start"], off + ln["end"]
        rows.append({"id": len(rows) + 1, "scene": sc, "line_in_scene": i, "scene_start_s": round(ln["start"], 2),
                     "scene_end_s": round(ln["end"], 2), "video_start_s": round(a, 2), "video_end_s": round(b, 2),
                     "slot_s": round(b - a, 2), "text": ln["text"], "mood": ln["mood"]})
        srt.append(f"{len(rows)}\n{ts(a)} --> {ts(b - 0.05)}\n{ln['text']}\n")
    off += dur(clip)
open(os.path.join(OUT, "subtitles.srt"), "w").write("\n".join(srt))
json.dump(rows, open(os.path.join(OUT, "narration.json"), "w"), indent=1, ensure_ascii=False)
with open(os.path.join(OUT, "narration.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
open(os.path.join(OUT, "narration.txt"), "w").write("".join(f"[{r['scene']}.{r['line_in_scene']}] {r['text']}\n" for r in rows))
open(os.path.join(OUT, "README.txt"), "w").write(
    f'VIDEO PACK: "{TITLE}"\n\nscenes/ silent scene clips (no subtitles); narration.json/.csv/.txt the {len(rows)} lines with times and mood;\n'
    "subtitles.srt draft subtitles; script.md the checked script.\n\nTo voice it: save this zip in your video folder and drag it onto\n"
    "make-final.bat in your Video Studio folder. The voiced MP4 appears next to the zip.\n")
lst = os.path.join(OUT, "..", "_list.txt"); clean = os.path.join(OUT, "..", "_clean.mp4")
open(lst, "w").write("".join(f"file '{os.path.abspath(os.path.join(CLIPS, s + '.mp4'))}'\n" for s in scenes))
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", clean])
style = "FontName=DejaVu Sans,FontSize=14,PrimaryColour=&H00FFFFFF,BackColour=&H99000000,BorderStyle=4,Outline=0,Shadow=0,MarginV=10,MarginL=30,MarginR=30"
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", clean, "-vf", f"subtitles={os.path.join(OUT, 'subtitles.srt')}:force_style='{style}'",
    "-c:v", "libx264", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(OUT, "..", "draft.mp4")])
os.remove(lst); os.remove(clean)
print("scenes", len(scenes), "lines", len(rows), "length_s", round(off, 1))
```

Copy `script.md` into the pack folder before zipping. Subtitle style FontSize=14 fits two lines; FontSize=20 wrapped to four lines and covered the picture.

## Scene craft

- One idea per scene. Build it up, then `clear_stage()` before the next idea, so no object lingers.
- Give each `say()` the animation that matches its words: the line about traces lights the traces.
- Keep labels at font size 20 or more, and keep all content above y = -2.6.
- Draw shapes with Manim primitives (rectangles, arrows, dots moving along paths). Do not use images or logos of real brands.
- Colours: blue `#58C4DD`, yellow `#FFD966`, green `#83C167`, red `#FC6255`, orange `#E8913A` on dark grey. Use one accent colour per scene for the focus.