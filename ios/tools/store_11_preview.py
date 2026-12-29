"""Film the Pufi 1.1 gameplay route on an opt-in, localized simulator."""

import argparse
import json
from time import sleep

import app_store_capture as kit
from app_store_preview import record
from store_11_capture import Gallery, check_output

WINDOWS = [
    ("portal", 2),
    ("comic", 9),
    ("mirror", 12),
    ("fly", 8),
    ("board", 3),
    ("run", 3.5),
    ("party", 3),
]


def play(s, mark):
    click, js, wait = s.click, s.command, s.wait
    mark("portal")
    s.island("robo", travel=True)
    wait(
        "!document.querySelector('#ar-portal') && document.querySelector('#rb-root .rb-st[data-z=prog]')"
    )
    mark("map")
    sleep(1.6)
    js(
        "document.querySelector('#rb-root .rb-st[data-z=prog]').dispatchEvent(new MouseEvent('click',{bubbles:true}));true"
    )
    wait("document.querySelectorAll('#rb-main .wm-st').length===12")
    sleep(1.45)
    mark("board")
    js("document.querySelectorAll('#rb-main .wm-st')[4].click();true")
    wait("document.querySelector('.rb-pal')")
    sleep(0.8)
    mark("code")
    for key in [1, 1, 3, 3, 3, 3]:
        s.arrow(key)
        sleep(0.34)
    mark("run")
    click("#rb-main .rb-ctrl .rb-b.go")
    sleep(4.8)
    for _ in range(4):
        if js("document.querySelector('#rb-root').hidden"):
            break
        click("#rb-back")
    wait("document.querySelector('#rb-root').hidden")
    js("openComics();true")
    wait("document.querySelectorAll('.cm-ep img').length===10")
    sleep(1.4)
    mark("comic")
    click('[data-lk="cm:ep5"] .cm-film-b')
    # The in-game replay reads the story and the bubbles. No microphone input.
    wait("document.querySelector('.cm-frame img')?.src.endsWith('/ep05/p4.webp')", 95)
    mark("mirror")
    wait("document.querySelector('.cm-frame img')?.src.endsWith('/ep05/p5.webp')", 25)
    mark("fly")
    wait("document.querySelector('.cm-frame img')?.src.endsWith('/ep05/p6.webp')", 25)
    mark("land")
    click("#cm-back")
    click("#cm-back")
    wait("document.getElementById('cm-root').hidden")
    sleep(0.5)
    js("openIsland();true")
    wait("document.querySelector('#isl-stage svg')")
    sleep(1.2)
    click("#isl-shopb")
    wait("document.querySelector('#isl-shop .it[data-s=party]')")
    sleep(0.7)
    mark("party")
    click("#isl-shop .it[data-s=party]")
    wait("document.querySelector('.isl-dancer')")
    mark("dance")
    sleep(5.5)
    mark("end")
    sleep(0.6)


def cuts(m, cues):
    # Retain each bubble and its whole spoken line, using the actual cue times.
    first = [v["at"] for v in cues if m["comic"] - 0.4 < v["at"] < m["fly"] - 0.4]
    if len(first) != 8:
        raise ValueError("Expected narration and a bubble for each of four panels.")
    star, hero = first[1], first[-1]
    # A panel's speech can precede its first decoded frame in the simulator.
    flying = [v["at"] for v in cues if m["fly"] - 0.4 < v["at"] < m["land"]]
    if len(flying) < 2:
        raise ValueError("Inspect the two panel 5 speech cues before editing.")
    fly = flying[1]
    next_panel = min(flying[2:] + [m["land"]])
    return [
        [m["portal"] - 1.7, min(4.25, m["map"] - m["portal"] + 2.75)],
        [m["board"] + 0.23, m["run"] - m["board"] + 3.43],
        [star - 1.55, min(3.45, first[2] - star + 1.29)],
        [hero - 1.3, min(3.45, flying[0] - hero + 1.08)],
        [fly - 1.95, min(3.7, next_panel - fly + 1.75)],
        [m["dance"] + 0.45, 4.1],
    ]


class Preview(Gallery):
    def scenes(self, language, selected):
        base = kit.OUTPUT / "originals" / language / self.family / "preview"
        if (base / "game.mov").exists():
            raise FileExistsError("Preserve the previous capture before retaking " + str(base))
        record(self, language, play, WINDOWS)
        marks = json.loads((base / "marks.json").read_text())
        cues = json.loads((base / "voices.json").read_text())
        (base / "cuts.json").write_text(json.dumps(cuts(marks, cues), indent=2))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("family", choices=kit.DEVICES)
    p.add_argument("language", choices=kit.LANGUAGES)
    args = p.parse_args()
    check_output()
    kit.session(args.family, args.language, capture_type=Preview)
