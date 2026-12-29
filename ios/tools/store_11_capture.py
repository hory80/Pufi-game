"""Pufi 1.1. Run only on the opt-in capture simulators, one process per device."""

import argparse
import os
import shutil
from time import sleep

import app_store_capture as kit

NAMES = (
    "archipelago",
    "comics",
    "robopufi",
    "mathematics",
    "chess",
    "clock",
    "island",
    "parents",
)
# Keep the originals from task 12 for unchanged activities. Never use a framed export as input.
REUSE = {4: "02-mathematics", 5: "04-chess", 6: "05-clock", 8: "08-parents"}
EXAMPLE = """
(()=>{
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 put('stele',153);
 put('cm_prog',{5:1});
 put('rb_data',{prog:{p0:3,p1:3,p2:2,p3:3},hello:true,storyI:1,storyZ:{prog:1},
   opened:1,owned:['hat:cap'],bolts:11,mig2:1});
 put('isl_deco',[{k:'treehouse',x:560,y:470},{k:'slide',x:870,y:520},
    {k:'balloon',x:965,y:420},{k:'flowers',x:600,y:670},
    {k:'carousel',x:925,y:710},{k:'fountain',x:735,y:600}]);
 const keys=['pufi','time','read','math','shapes','robo','chess','world'];
 put('isl_pts',Object.fromEntries(keys.map(k=>[k,15])));
 put('isl_seen',Object.fromEntries(keys.map(k=>[k,2])));
 put('cm_recs',{});
 return true;
})()"""


class Gallery(kit.Capture):
    def setup(self, language):
        self.prepare(language)
        self.command(EXAMPLE)
        self.reset()
        self.wait("innerHeight>innerWidth && window.__premium")

    def save_frame(self, n):
        self.wait("document.fonts.status==='loaded' && !document.querySelector('#ar-portal')")
        file = self.destination / f"{n:02d}-{NAMES[n-1]}.png"
        shutil.copyfile(self.folder / self.command(action="frame"), file)
        print(self.family, self.language, file.name, flush=True)

    def comics(self):
        self.command("started=true;openComics();true")
        self.wait("document.querySelectorAll('.cm-ep img').length===10")
        self.click('[data-lk="cm:ep5"] .cm-film-b')
        self.wait(
            "document.querySelector('.cm-frame img')?.src.endsWith('/ep05/p5.webp') && document.querySelector('.cm-bub.done')",
            20,
        )
        sleep(0.18)
        self.save_frame(2)

    def puzzle(self):
        self.command("started=true;openRobo();window.__rb.zones.prog();true")
        self.wait("document.querySelectorAll('#rb-main .wm-st').length===12")
        self.command("document.querySelectorAll('#rb-main .wm-st')[4].click();true")
        self.wait("document.querySelector('.rb-pal')")

    def arrow(self, direction):
        self.click(f".rb-pal button:nth-child({direction})")

    def scenes(self, language, selected):
        self.setup(language)
        self.destination = kit.OUTPUT / "originals" / language / self.family / "screenshots"
        self.destination.mkdir(parents=True, exist_ok=True)
        previous = (
            kit.ROOT
            / "AppStoreMedia"
            / "2026-12"
            / "originals"
            / language
            / self.family
            / "screenshots"
        )
        for n, old in REUSE.items():
            shutil.copyfile(
                previous / (old + ".png"), self.destination / f"{n:02d}-{NAMES[n-1]}.png"
            )
        if 1 in selected:
            self.command("window.__islHour=12;window.__archRefresh();true")
            self.wait(
                "document.querySelector('#ar-boat') && document.querySelector('#arch .ar-quest') && !window.__islInfo().night"
            )
            sleep(0.75)
            self.save_frame(1)
        if 2 in selected:
            self.comics()
        if 3 in selected:
            self.reset()
            self.puzzle()
            for direction in [1, 1, 3, 3]:
                self.arrow(direction)
            sleep(0.46)
            self.save_frame(3)
        if 7 in selected:
            self.reset()
            self.command("window.__islHour=12;started=true;openIsland();true")
            self.wait(
                "document.querySelector('#isl-stage svg') && !document.getElementById('isl-root').hidden"
            )
            sleep(1.35)
            self.save_frame(7)


def check_output():
    previous = kit.ROOT / "AppStoreMedia" / "2026-12"
    if not os.getenv("PUFI_MEDIA_OUTPUT") or kit.OUTPUT.resolve() == previous.resolve():
        raise SystemExit("Set PUFI_MEDIA_OUTPUT to a separate folder for 1.1.")
    kit.OUTPUT.mkdir(parents=True, exist_ok=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("family", choices=kit.DEVICES)
    p.add_argument("languages", nargs="+", choices=kit.LANGUAGES)
    p.add_argument("--existing", action="store_true")
    p.add_argument("--scenes", nargs="+", type=int, choices=[1, 2, 3, 7])
    args = p.parse_args()
    check_output()
    failed = []
    for i, language in enumerate(args.languages):
        try:
            kit.session(
                args.family, language, args.existing and i == 0, args.scenes, capture_type=Gallery
            )
        except Exception as error:
            print("Error", args.family, language, error, flush=True)
            failed.append(language)
    if failed:
        raise SystemExit("Recheck " + ",".join(failed))
