"""Read the approved strings verbatim and unpack the game's local Baloo 2 faces."""

from pathlib import Path
import base64, io, json, re, sys
from fontTools.ttLib import TTFont
from fontTools.merge import Merger

root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
task = (root / "tasks/12-app-store-materiale.md").read_text()
titles = {}
for row in task.split("## Textele de pe capturi")[1].split("## Filmul")[0].splitlines():
    if not row.startswith("|") or row.startswith("|-"):
        continue
    values = [x.strip() for x in row.strip("|").split("|")]
    if values[0] == "#":
        langs = values[1:]
        titles.update({lang: [] for lang in langs})
    else:
        for lang, text in zip(langs, values[1:], strict=True):
            titles[lang].append(text)
notes = dict(
    re.findall(
        r"^- \*\*([a-zA-Z-]+):\*\* (.+)$",
        task.split("## Textul „Ce e nou”")[1].split("## Politica")[0],
        re.M,
    )
)
assert (
    titles.keys() == notes.keys()
    and len(titles) == 12
    and all(len(t) == 9 for t in titles.values())
)
(out / "captions.json").write_text(json.dumps(titles, ensure_ascii=False, indent=2) + "\n")
for lang, text in notes.items():
    path = out / "whats-new" / f"{lang}.txt"
    path.parent.mkdir(exist_ok=True)
    path.write_text(text + "\n")
css = (root / "src/l10n_000_font.html").read_text()
faces = []
for index, encoded in enumerate(re.findall(r"800;src:url\(data:font/woff2;base64,([^)]*)", css)):
    font = TTFont(io.BytesIO(base64.b64decode(encoded)))
    font.flavor = None
    file = out / f"face-{index}.ttf"
    font.save(file)
    faces.append(str(file))
merged = Merger().merge(faces)
merged.save(out / "Baloo.ttf")
for path in faces:
    Path(path).unlink()
