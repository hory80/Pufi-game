"""Film the real SwiftUI/WKWebView game and collect its own sound for editing."""

import argparse, base64, json, shutil, signal, subprocess, time
from pathlib import Path
from time import sleep
from app_store_capture import Capture, OUTPUT


def record(s, language):
    base = OUTPUT / "originals" / language / s.family / "preview"
    base.mkdir(parents=True, exist_ok=True)
    s.prepare(language)
    s.reset(quiet=False)
    j, c, wait = s.command, s.click, s.wait
    j("window.__islHour=12;window.__archRefresh();true")
    wait(
        "innerWidth<innerHeight && window.__premium && voiceOn && document.querySelector('#ar-boat')"
    )
    j(Path(__file__).with_name("preview_audio.js").read_text())
    sleep(0.8)
    log = base / "record.log"
    movie = base / "game.mov"
    marks = {}

    def mark(label):
        marks[label] = time.time() - zero
        print(label, round(marks[label], 3), flush=True)

    with log.open("w") as err:
        proc = subprocess.Popen(
            [
                "xcrun",
                "simctl",
                "io",
                s.udid,
                "recordVideo",
                "--codec=hevc",
                "--mask=ignored",
                "--force",
                str(movie),
            ],
            stderr=err,
        )
        try:
            deadline = time.monotonic() + 30
            while "Recording started" not in log.read_text():
                if proc.poll() is not None or time.monotonic() > deadline:
                    raise RuntimeError(log.read_text())
                sleep(0.02)
            zero = time.time()
            sleep(2.5)
            mark("portal")
            s.island("math", travel=True)
            wait(
                "document.querySelector('#mw-root .wm-chest.ready') && !document.querySelector('#ar-portal')"
            )
            sleep(2.75)
            mark("mapEnd")
            s.additions()
            for index in range(6):
                wait("document.querySelector('#mw-res')?.textContent==='?'", 40)
                sleep(0.96 if index >= 4 else 0.16)
                mark("answer" + str(index))
                s.answer()
            wait("document.querySelectorAll('#pw .pw-st:not(.pw-off)').length===3", 40)
            mark("win")
            sleep(4.25)
            wait("!document.querySelector('#pw')")
            c("#mw-ovBack")
            for _ in range(4):
                if j("document.querySelector('#mw-root').hidden"):
                    break
                c("#mw-back")
            wait("document.querySelector('#mw-root').hidden")
            sleep(0.8)
            mark("chess")
            s.island("chess", travel=True)
            wait("document.querySelector('#ch-g-game') && !document.querySelector('#ar-portal')")
            c("#ch-g-game")
            c('.cg-opp[data-k="easy"]')
            wait("document.querySelector('#cg-sq60 .ch-pc.w')")
            sleep(0.85)
            mark("tip")
            c("#cg-tipB")
            wait(
                "document.querySelector('.cg-arrows') && document.querySelectorAll('.cg-tip').length===2"
            )
            start, finish = j(
                """[...document.querySelectorAll('.cg-tip')].sort((a,b)=>Number(!!b.querySelector('.ch-pc.w'))-Number(!!a.querySelector('.ch-pc.w'))).map(x=>x.id)"""
            )
            sleep(1.42)
            c("#" + start)
            sleep(0.38)
            c("#" + finish)
            wait("document.querySelector('#" + finish + " .ch-pc.w')")
            mark("move")
            sleep(2.1)
            for selector in ["#cg-back", "#cg-back", "#ch-backBtn"]:
                c(selector)
            wait(
                "document.querySelector('#ch-root').hidden && document.querySelector('#cg-root').hidden"
            )
            for _ in range(10):
                j("window.__hmOpen('read');document.querySelector('#rd-g-train').click();true")
                if j("document.querySelectorAll('.rd-wagon').length>=2"):
                    break
                j(
                    "document.querySelector('#rd-backBtn').click(); document.querySelector('#rd-backBtn').click();true"
                )
            wait(
                "document.querySelector('#rd-menu').offsetHeight===0 && document.querySelectorAll('.rd-wagon').length>=2"
            )
            sleep(0.4)
            mark("train")
            for i in range(2):
                sleep(1.25)
                j("""(()=>{
                 const clean=x=>x.toLocaleLowerCase().normalize('NFC');
                 const word=clean(document.querySelector('#rd-task').textContent);
                 const choices=[...document.querySelectorAll('.rd-choice:not(.used)')];
                 const prefix=[...document.querySelectorAll('.rd-wagon.full')].map(e=>clean(e.textContent)).join('');
                 const label=document.querySelector('#rd-stage .rd-emoji').textContent;
                 const item=window.__rd.WORDS[lang].find(([icon,w])=>label===icon&&word.includes(clean(w.replaceAll('-',''))));
                 if(!item)return false;
                 const k=prefix?1:0;
                 const match=choices.find(e=>clean(e.textContent)===clean(item[1].split('-')[k]));
                 if (match) match.click();
                 return !!match})()""")
            sleep(2.1)
            print("Wagons", j("document.querySelectorAll('.rd-wagon.full').length"), flush=True)
            c("#rd-backBtn")
            c("#rd-backBtn")
            wait("document.querySelector('#rd-root').hidden")
            sleep(0.8)
            mark("end")
            sleep(2.8)
        finally:
            j("window.previewAudio.done=true;true")
            proc.send_signal(signal.SIGINT)
            proc.wait(timeout=60)
            (base / "marks.json").write_text(json.dumps(marks, indent=1))
    cues = j("window.previewAudio.speeches")
    for cue in cues:
        cue["at"] = cue["time"] / 1000 - zero
    (base / "voices.json").write_text(json.dumps(cues, ensure_ascii=False, indent=1))
    tracks = j("window.previewAudio.tracks.map(t=>[t.rate,t.start,t.chunks.length])")
    meta = []
    for i, (rate, when, count) in enumerate(tracks):
        if not count:
            continue
        print("WebAudio", i, rate, count, flush=True)
        part = base / f"track{i}.f32"
        with part.open("wb") as out:
            for block in range(0, count, 24):
                out.write(base64.b64decode(j(f"window.previewAudio.data({i},{block})")))
        meta.append(dict(path=part.name, rate=rate, at=when / 1000 - zero))
    (base / "tracks.json").write_text(json.dumps(meta, indent=1))
    if not meta:
        raise RuntimeError("No game audio samples")
    for i, cue in enumerate(cues):
        if not cue["text"] or not any(
            marks[label] - 0.6 <= cue["at"] <= marks[label] + length
            for label, length in [
                ("portal", 4.25),
                ("answer4", 2),
                ("answer5", 2),
                ("win", 1),
                ("tip", 1.2),
                ("train", 4),
            ]
        ):
            continue
        print("Speech", i, round(cue["at"], 2), cue["text"], flush=True)
        name = j(json.dumps(cue), action="speech", timeout=35)
        shutil.copyfile(s.folder / name, base / f"voice{i}.caf")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("family", choices=["iphone", "ipad"])
    parser.add_argument("language")
    args = parser.parse_args()
    record(Capture(args.family), args.language)
