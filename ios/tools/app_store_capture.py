#!/usr/bin/env python3
"""Capture the real, running simulator app; never renders replacement screens."""

import argparse, json, os, pathlib, subprocess, time, uuid
from time import sleep
from start_store_capture import REGIONS

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUTPUT = pathlib.Path(os.getenv("PUFI_MEDIA_OUTPUT", str(ROOT / "AppStoreMedia" / "2026-12")))
DEVICES = {"iphone": os.getenv("PUFI_IPHONE_UDID", ""), "ipad": os.getenv("PUFI_IPAD_UDID", "")}
LANGUAGES = ["ro", "de", "en", "fr", "it", "es", "pt-BR", "nl", "pl", "hu", "uk", "ru"]


class Session:
    def __init__(self, family):
        self.family = family
        self.udid = DEVICES[family]
        container = subprocess.check_output(
            ["xcrun", "simctl", "get_app_container", self.udid, "com.horace.pufistars", "data"],
            text=True,
        ).strip()
        self.folder = pathlib.Path(container) / "Documents" / "AppStoreCapture"

    def command(self, js=None, action=None, timeout=30):
        key = uuid.uuid4().hex
        request = {"id": key, "js": js or "null", "action": action or "js"}
        temp = self.folder / "command.tmp"
        temp.write_text(json.dumps(request))
        temp.replace(self.folder / "command.json")
        if action == "stop":
            return "stopping"
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            try:
                response = json.loads((self.folder / "response.json").read_text())
                if response["id"] == key:
                    if "error" in response:
                        raise RuntimeError(response["error"])
                    return response.get("value")
            except (FileNotFoundError, json.JSONDecodeError):
                pass
            time.sleep(0.05)
        raise TimeoutError(f"{self.family}: {request}")

    def click(self, selector):
        return self.command(
            f"(()=>{{const e=document.querySelector({json.dumps(selector)});if(!e)throw Error('Missing '+{json.dumps(selector)});e.click();return true}})()"
        )

    def screenshot(self, path):
        path = pathlib.Path(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["xcrun", "simctl", "io", self.udid, "screenshot", "--mask=ignored", str(path)],
            check=True,
            capture_output=True,
        )

    def info(self):
        return self.command(
            "JSON.stringify({lang:lang,title:document.title,width:innerWidth,height:innerHeight,text:document.body.innerText.slice(-1200)})"
        )


SLUGS = "archipelago tour mathematics reading chess clock world victory parents".split()
ORDER = [1, 3, 4, 5, 6, 7, 8, 9, 2]
# Demo progress for this simulator only. No game code or rendered elements replaced.
SEED = """(()=>{
 const m=localStorage;
 const put=(key,obj)=>m.setItem(key,JSON.stringify(obj));
 put('pufi_tour1',1);
 put('mw_data',{prog:{add0:3,add1:2,cmp0:3,nb0:3},all:false});
 put('tm_data',{prog:{cuckoo0:3,cuckoo1:3},all:false,seen:{}});
 put('ch_lv',{learn:4,stars:3,capture:2,seen:2});
 put('ch_belt',1);
 put('cg_data',{wins:{easy:2,mid:0,hard:0}});
 put('wm_chest',{});
 put('pufi_limit',0);
 put('pufi_music',{on:true,vol:35});
 const days={}, H=window.__hmT(), key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 for(let i=0;i<7;i++){
   const d=new Date();d.setDate(d.getDate()-i);
   const t=[12,17,9,14,21,12,16][i]*60;
   const math={t:t-240,ok:12+i,bad:1,lv:2}, read={t:240,ok:6,bad:4,lv:1};
   days[key(d)]={t,w:{math,read},g:{'mw:add':{...math,w:'math',name:H.math},'rd:fish':{...read,w:'read',name:H.read}}};
 }
 put('pufi_stats',{days});
 return true;
})()"""


class Capture(Session):
    def wait(self, condition, seconds=16):
        until = time.monotonic() + seconds
        while time.monotonic() < until:
            if self.command("!!(" + condition + ")"):
                return
            sleep(0.12)
        raise TimeoutError(condition + " " + self.info())

    def reset(self, quiet=True):
        self.command("window._pendingReload=true;true")
        self.command(action="reload")
        sleep(0.48)
        self.wait(
            "!window._pendingReload && document.readyState==='complete' && window.__premium===true && document.querySelectorAll('#arch .ar-isl').length===9"
        )
        if quiet:
            self.command("if(voiceOn)document.querySelector('#mute').click();true")
        sleep(0.28)

    def prepare(self, language):
        self.language = language
        self.wait("document.readyState==='complete' && !!window.__switchLang && !!window.__hmT", 40)
        code = language.split("-")[0]
        self.command("window.__switchLang(" + json.dumps(code) + ");true")
        sleep(0.4)
        self.command(SEED)
        sleep(0.4)
        self.reset()
        self.wait("lang===" + json.dumps(code))
        self.wait("navigator.language.split('-')[0]===" + json.dumps(code))
        print(
            self.family,
            language,
            self.command("[lang,navigator.languages,innerWidth,innerHeight,window.__premium]"),
            flush=True,
        )

    def shot(self, n, landscape=False):
        name = f"{ORDER.index(n)+1:02d}-{SLUGS[n-1]}.png"
        dest = "landscape" if landscape else "screenshots"
        file = OUTPUT / "originals" / self.language / self.family / dest / name
        self.wait("document.fonts.status==='loaded' && !document.querySelector('#ar-portal')")
        if n == 8:
            self.wait("document.querySelector('#pw .pw-pufi')?.complete", 1)
        self.wait("innerWidth>innerHeight" if landscape else "innerWidth<innerHeight")
        if n == 8:
            import shutil

            file.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(self.folder / self.command(action="frame"), file)
        else:
            self.screenshot(file)
        print(time.strftime("%H:%M:%S"), file, flush=True)

    def island(self, key, travel=False):
        if travel:
            self.command(
                "document.querySelector('#arch .ar-isl[data-k="
                + key
                + "]').dispatchEvent(new MouseEvent('click',{bubbles:true}));true"
            )
        else:
            self.command("window.__hmOpen('" + key + "');true")

    def home(self, landscape=False):
        self.command("window.__islHour=12;window.__archRefresh();true")
        self.wait(
            "document.querySelector('#ar-boat') && document.querySelector('#arch .ar-quest') && !window.__islInfo().night"
        )
        sleep(0.45)
        self.shot(1, landscape)

    def tour(self):
        self.command(
            "window.__tourReset();document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));true"
        )
        self.wait("document.querySelector('#pt-ov .nx')")
        self.click("#pt-ov .nx")
        self.wait("document.querySelector('#pt-ov .hand')")
        sleep(0.75)
        self.shot(2)
        self.click("#pt-ov .skip")

    def math(self, landscape=False):
        self.island("math")
        self.wait(
            "document.querySelector('#mw-root .wm-chest.ready') && document.querySelector('#mw-root .wp-pufi')"
        )
        sleep(0.83)
        self.shot(3, landscape)

    def read(self):
        # Enter before the menu layout callback, so its hidden map cannot obscure the aquarium.
        self.command("window.__hmOpen('read');document.querySelector('#rd-g-fish').click();true")
        self.wait("document.querySelector('#rd-menu').offsetHeight===0")
        self.wait("document.querySelectorAll('.rd-water .rd-fish2').length>=3")
        sleep(1.25)
        self.shot(4)

    def chess(self, landscape=False):
        self.island("chess")
        self.wait(
            "document.querySelector('#ch-root .wp-svg') && document.querySelector('#ch-root .ch-belt') && !document.querySelector('#pw')"
        )
        sleep(0.84)
        self.shot(5, landscape)

    def clock(self):
        self.island("time")
        self.click(".tm-world")
        self.click('[data-lk="tm:cuckoo"]')
        self.command("document.querySelectorAll('#tm-main .tm-grid .rb-card')[2].click();true")
        self.wait(
            "[...document.querySelectorAll('#tm-main button')].some(b=>b.textContent.includes('💡'))"
        )
        sleep(0.42)
        self.command(
            "[...document.querySelectorAll('#tm-main button')].find(b=>b.textContent.includes('💡')).click();true"
        )
        self.wait("document.querySelector('.tm-ghostH')")
        sleep(0.28)
        self.shot(6)

    def world(self):
        self.island("world")
        self.wait("document.querySelector('#flags button') && !locked")
        # The French Louvre photo is absent from the bundle. Use a country
        # with three real photographs, selected through the game's own Next.
        for _ in range(80):
            if self.command("target[3]==='JP'"):
                break
            self.click("#nextBtn")
            self.wait("!locked")
        else:
            raise RuntimeError("Japan did not appear in the game")
        self.command(
            "[...document.querySelectorAll('#flags button')].find(b=>b._c===target).click();true"
        )
        self.wait(
            "!document.getElementById('mapbox').hidden && document.querySelectorAll('#mons .mon').length===3"
        )
        self.wait(
            "document.querySelectorAll('#mons .mon img').length===3 && [...document.querySelectorAll('#mons .mon img')].every(i=>i.complete&&i.naturalWidth>0)"
        )
        sleep(1.4)
        self.shot(7)

    def additions(self):
        self.wait("document.querySelector('#mw-main [data-lk=\"mw:add\"]')")
        self.click('#mw-main [data-lk="mw:add"]')
        self.click("#mw-main .mw-grid .rb-card")

    def answer(self):
        self.wait("document.querySelector('#mw-res')?.textContent==='?'")
        self.command(r"""(()=>{
  const [_,a,op,b]=document.querySelector('#mw-res').parentNode.textContent.match(/(\d+)\s*([+−])\s*(\d+)/);
  const n=op==='+'?Number(a)+Number(b):a-b;
  document.querySelectorAll('#mw-main .mw-ans button').forEach(e=>{if(+e.textContent===n)e.click()});
  return n})()""")

    def victory(self):
        self.island("math")
        self.additions()
        for _ in range(6):
            self.answer()
        self.wait("document.querySelectorAll('#pw .pw-st:not(.pw-off)').length===3")
        sleep(1.62)
        self.shot(8)

    def parents(self):
        # Only in this test session: supply a positive adult response for this one tap.
        # The game renders its normal Parents screen and reads the simulated week.
        self.command("""(()=>{const gate=window.__parentsGate;
   try{window.__parentsGate=()=>Promise.resolve(true);document.querySelector('#hm-gear').click()}
   finally{window.__parentsGate=gate}
   return true})()""")
        self.wait("document.querySelector('.pa-section .rp-days')")
        self.click(".pa-section summary")
        sleep(0.6)
        self.wait("document.querySelector('.pa-section[open] .rp-rec')")
        self.shot(9)

    def scenes(self, language, selected=range(1, 10)):
        self.prepare(language)
        for i, fn in enumerate(
            [
                self.home,
                self.tour,
                self.math,
                self.read,
                self.chess,
                self.clock,
                self.world,
                self.victory,
                self.parents,
            ],
            1,
        ):
            if i not in selected:
                continue
            if i > 2:
                self.reset()
            fn()


def session(family, language, existing=False, selected=None, capture_type=Capture):
    import start_store_capture

    proc = None
    log = OUTPUT / f"{family}-{language}.log"
    if not existing:
        if not DEVICES[family]:
            raise ValueError("Missing dedicated simulator UDID")
        with log.open("w") as output:
            proc = subprocess.Popen(
                [os.sys.executable, start_store_capture.__file__, family, language],
                stdout=output,
                stderr=subprocess.STDOUT,
            )
    s = None
    try:
        for _ in range(120):
            if proc and proc.poll() is not None:
                raise RuntimeError("Capture host failed")
            # A previous interrupted XCTest can leave a ready file in the old
            # container. Wait for this launch before resolving the current one.
            if (
                proc
                and not s
                and "Capture StoreKit unlock_all verified" not in log.read_text(errors="replace")
            ):
                sleep(1)
                continue
            try:
                if not s or not s.folder.parent.exists() or _ % 5 == 0:
                    s = capture_type(family)
                if (s.folder / "ready").exists():
                    break
            except subprocess.CalledProcessError:
                pass
            sleep(1)
        else:
            raise TimeoutError("XCTest not ready")
        sleep(1)
        if s.command("innerHeight<innerWidth"):
            s.command(action="portrait")
            sleep(1.2)
        s.scenes(language, selected or range(1, 10))
    finally:
        if s and (s.folder / "ready").exists():
            s.command(action="stop")
        if proc and proc.wait(timeout=65) != 0:
            raise RuntimeError("Test exit failure")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("family", choices=DEVICES)
    parser.add_argument("--languages", nargs="+", choices=REGIONS, default=LANGUAGES)
    parser.add_argument("--scenes", nargs="+", type=int, choices=range(1, 10))
    parser.add_argument("--existing", action="store_true")
    parser.add_argument("--action", choices=["stop", "landscape", "portrait"])
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    if args.action:
        Capture(args.family).command(action=args.action)
    else:
        errors = []
        for i, language in enumerate(args.languages):
            try:
                session(args.family, language, args.existing and i == 0, args.scenes)
            except Exception as e:
                print("Error", args.family, language, e, flush=True)
                errors.append(language)
        if errors:
            raise SystemExit("Recheck: " + ",".join(errors))
