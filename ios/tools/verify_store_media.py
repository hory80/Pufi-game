"""Verify delivery dimensions, colour, content and streams. Create release inventory."""

from pathlib import Path
import csv, hashlib, json, struct, subprocess, sys
from app_store_capture import ORDER, REGIONS, SLUGS

root = Path(sys.argv[1])
diagnose = "--review" in sys.argv
v11 = "--v11" in sys.argv
if v11:
    from store_11_capture import NAMES
else:
    NAMES = [SLUGS[i - 1] for i in ORDER]
celebration = None if v11 else f"{NAMES.index('victory')+1:02d}-victory.png"
rows = []
issues = []
seen = set()
if not diagnose:
    titles = json.loads((root / "captions.json").read_text())
    assert titles.keys() == REGIONS.keys()
    assert all(len(t) == len(NAMES) and all(text.strip() for text in t) for t in titles.values())


def png(file):
    with file.open("rb") as f:
        assert f.read(8) == b"\x89PNG\r\n\x1a\n"
        f.seek(16)
        w, h, depth, mode = struct.unpack(">IIBB", f.read(10))
        return w, h, depth, mode


def victory(file):
    # Reject a late capture showing the plain end-of-level panel.
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-threads",
            "1",
            "-filter_threads",
            "1",
            "-v",
            "error",
            "-i",
            str(file),
            "-vf",
            "scale=30:40",
            "-vframes",
            "1",
            "-pix_fmt",
            "rgb24",
            "-f",
            "rawvideo",
            "-",
        ]
    )
    return (
        sum(
            r > 210 and 120 < g < 247 and b < 186
            for r, g, b in zip(raw[0::3], raw[1::3], raw[2::3])
        )
        > 200
    )


def add(file, w, h, info):
    digest = hashlib.sha256(file.read_bytes()).hexdigest()
    if digest in seen:
        issues.append("duplicate " + str(file))
    seen.add(digest)
    rows.append((file.relative_to(root), w, h, info, file.stat().st_size, digest))


def preview(file, device):
    data = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(file)]
        )
    )
    v, a = data["streams"]
    w, h = v["width"], v["height"]
    duration = float(data["format"]["duration"])
    assert (w, h) == ((886, 1920) if device == "iphone" else (1200, 1600))
    assert (
        v["codec_name"] == "h264"
        and v["profile"] == "High"
        and v["field_order"] == "progressive"
        and v["pix_fmt"] == "yuv420p"
        and v["level"] <= 40
        and v["avg_frame_rate"] == "30/1"
    )
    assert 15 <= duration <= 30 and file.stat().st_size < 500_000_000
    assert 10_000_000 <= int(v["bit_rate"]) <= 12_000_000
    assert (
        a["channels"] == 2 and a["codec_name"] == "aac" and int(a["sample_rate"]) in (44100, 48000)
    )
    assert abs(float(a["duration"]) - float(v["duration"])) < 0.11
    add(file, w, h, f"H.264 + AAC {duration:.2f}s")


for lang in REGIONS:
    for family in ["iphone", "ipad"]:
        raw = root / "originals" / lang / family / "screenshots"
        final = root / "upload" / lang / family / "screenshots"
        if diagnose:
            if not celebration:
                raise SystemExit("The 1.1 gallery has no victory screen to diagnose.")
            file = raw / celebration
            if file.exists():
                print(lang, family, "OK" if victory(file) else "RETAKE", flush=True)
            continue
        dims = (1320, 2868) if family == "iphone" else (2064, 2752)
        for folder, size, numbers in [
            ("screenshots", dims, range(1, len(NAMES) + 1)),
            ("landscape", (2752, 2064), [1, 2, 4]),
        ]:
            files = sorted((final.parent / folder).glob("*.png"))
            if folder == "landscape" and not files:
                continue
            expected = [f"{i:02d}-{NAMES[i-1]}.png" for i in numbers]
            assert [p.name for p in files] == expected, (lang, family, folder)
            for file in files:
                src = raw.parent / folder / file.name
                assert png(file) == (*size, 8, 2), file
                assert png(src)[:2] == size, src
                if file.name == celebration and not (victory(src) and victory(file)):
                    issues.append(str(file))
                add(src, *size, "original")
                add(file, *size, "RGB")
        movies = sorted((final.parent / "previews").glob("*.mp4"))
        if v11:
            assert [p.name for p in movies] == (
                ["01-pufi.mp4"] if lang in ("en", "ro") else []
            ), final.parent
        if lang in ["ro", "en"]:
            assert movies, final.parent
        for file in movies:
            preview(file, family)
    if not diagnose:
        sheet = root / "review" / f"{lang}.png"
        height = 2290 if (root / "upload" / lang / "ipad/landscape").is_dir() else 1780
        sheet_size = (1408, 2344) if v11 else (2100, height)
        assert png(sheet) == (*sheet_size, 8, 2), sheet
        add(sheet, *sheet_size, "control")
        if not v11:
            add(root / "whats-new" / f"{lang}.txt", "", "", "text")
if not diagnose:
    if issues:
        raise SystemExit(issues)
    with (root / "manifest.csv").open("w", newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["file", "width", "height", "type", "bytes", "sha256"])
        writer.writerows(rows)
    print("Verified", len(rows), "files")
