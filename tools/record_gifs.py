"""Record each animation to looping GIFs (correct form + common mistake) with Playwright + ffmpeg.
STATUS: not yet run successfully. A first attempt using page.clock gave uneven loops; this version
drives requestAnimationFrame with a fixed 16 ms timestep instead. Run after tools/build.py:
    pip install playwright pillow && playwright install chromium   (ffmpeg must be on PATH)
    python3 tools/record_gifs.py            -> gifs/<slug>-correct.gif, gifs/<slug>-mistake.gif
"""
import json, os, pathlib, subprocess, shutil
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((R/"data/exercises.json").read_text())
SLUGS = [e["slug"] for e in data["exercises"]]
FRAMES, STEPS_PER_FRAME, FPS = 220, 4, 15   # 4 x 16 ms = 64 ms of animation time per frame (~real time at 15 fps)
INIT = """(()=>{let t=0,q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
performance.now=()=>t;window.__step=ms=>{t+=ms;const r=q;q=[];r.forEach(cb=>{try{cb(t)}catch(e){console.error(e)}})};})();"""
tmp = R/".rec"; out = R/"gifs"; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 800, "height": 900}); pg.add_init_script(INIT)
    for s in SLUGS:
        for mode in ("correct", "mistake"):
            pg.goto((R/f"docs/{s}.html").as_uri())
            pg.evaluate("()=>{const b=document.querySelector('section.ex button');if(b)b.parentElement.style.display='none'}")
            if mode == "mistake": pg.click("section.ex input[type=checkbox]")
            d = tmp/f"{s}-{mode}"; d.mkdir(parents=True, exist_ok=True)
            for i in range(FRAMES):
                pg.evaluate(f"()=>{{for(let k=0;k<{STEPS_PER_FRAME};k++)__step(16)}}")
                pg.locator("section.ex").screenshot(path=str(d/f"{i:04d}.png"))
            subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",str(d/"%04d.png"),
                "-vf","scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none",
                "-loop","0",str(out/f"{s}-{mode}.gif")], check=True)
            print("wrote", out/f"{s}-{mode}.gif")
    b.close()
shutil.rmtree(tmp, ignore_errors=True)
