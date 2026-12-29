"""Cut genuine gameplay only, retain game timing, encode an Apple portrait preview."""

import argparse, json, subprocess
from app_store_capture import OUTPUT


def read(file):
    return json.loads(file.read_text())


def encode(family, language):
    base = OUTPUT / "originals" / language / family / "preview"
    out = OUTPUT / "upload" / language / family / "previews" / "01-pufi.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    m = read(base / "marks.json")
    if (base / "cuts.json").exists():
        cuts = read(base / "cuts.json")
    else:
        # The two real, correct answers immediately precede the three-star celebration.
        # Each simulator can take a different amount of time to render the overlay.
        # Clamp shot lengths at the next marker before quantising to video frames.
        starts = [
            m["portal"] - 2,
            m["answer4"] - 0.7,
            m["answer5"] - 0.8,
            m["win"] - 0.2,
            m["chess"] - 0.2,
            m["tip"] - 0.24,
            m["train"],
            m["end"],
        ]
        lengths = [6.7, 3.6, 3.5, 3.2, 1.7, 3.35, 4.15, 2.1]
        cuts = [
            (a, min(b - a, d)) for a, b, d in zip(starts, starts[1:] + [m["end"] + 2.7], lengths)
        ]
    inputs = ["-hwaccel", "videotoolbox", "-threads", "3", "-i", str(base / "game.mov")]
    spec = []
    sounds = []
    # A single decoder keeps full-resolution iPad frames out of parallel trim buffers.
    w, h = (886, 1920) if family == "iphone" else (1200, 1600)
    ranges = []
    assert all(a >= 0 and d > 0 for a, d in cuts) and 15 <= sum(d for _, d in cuts) <= 30
    assert all(a + d <= b + 0.0001 for (a, d), (b, _) in zip(cuts, cuts[1:])), "Overlapping shots"
    for start, duration in cuts:
        first = round(30 * start)
        last = round(30 * (start + duration)) - 1
        ranges.append(f"between(n,{first},{last})")
    select = "+".join(ranges)
    spec.append(
        f"[0:v]setpts=PTS-STARTPTS,fps=30,select='{select}',setpts=N/(30*TB),scale={w}:{h}:flags=lanczos,setsar=1,format=yuv420p[video]"
    )

    def sound(path, at, volume, options):
        idx = len(sounds) + 1
        inputs.extend(options + ["-i", str(path)])
        shift = (
            f"adelay={round(at*1000)}:all=1"
            if at >= 0
            else f"atrim=start={-at},asetpts=PTS-STARTPTS"
        )
        spec.append(
            f"[{idx}:a]aresample=48000,aformat=channel_layouts=mono,{shift},volume={volume}[a{idx}]"
        )
        sounds.append(f"[a{idx}]")

    for track in read(base / "tracks.json"):
        sound(
            base / track["path"],
            track["at"],
            19 if track["path"] == "track0.f32" else 1.3,
            ["-f", "f32le", "-ar", str(track["rate"]), "-ac", "1"],
        )
    voices = read(base / "voices.json")
    used = []
    for file in sorted(base.glob("voice*.caf"), key=lambda f: int(f.stem[5:])):
        i = int(file.stem[5:])
        v = voices[i]
        at = v["at"]
        if "dance" in m:
            # The game starts speaking as the level opens or the shop closes.
            # Let the full line begin on the first clear shot of the action.
            for marker, shot in [("board", 1), ("party", -1)]:
                if abs(at - m[marker]) < 0.5:
                    at = max(at, cuts[shot][0] + 0.09)
        length = float(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "csv=p=0",
                    str(file),
                ]
            )
        )
        # Do not cut the narrator mid-sentence. Only include whole cues within a shot.
        if not any(
            start - 0.03 <= at and at + length <= start + dur + 0.05 for start, dur in cuts
        ):
            continue
        if any(at <= b and at + length >= a for a, b in used):
            continue
        used.append((at, at + length))
        print("Audio:", v["text"], flush=True)
        sound(file, at, 0.77, [])
    assert used and sounds, "Real game voice and music required"
    spec.append(
        "".join(sounds)
        + f'amix=inputs={len(sounds)}:normalize=0:duration=longest,apad,atrim=end={m["end"]+3},asplit={len(cuts)}'
        + "".join(f"[s{i}]" for i in range(len(cuts)))
    )
    for i, (start, duration) in enumerate(cuts):
        spec.append(
            f"[s{i}]atrim=start={start}:duration={duration},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={duration-.06}:d=0.06[clip{i}]"
        )
    spec.append(
        "".join(f"[clip{i}]" for i in range(len(cuts)))
        + f"concat=n={len(cuts)}:v=0:a=1,alimiter=limit=0.90:latency=1,pan=stereo|FL=c0|FR=c0[audio]"
    )
    command = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-filter_complex_threads",
        "2",
        *inputs,
        "-filter_complex",
        ";".join(spec),
        "-map",
        "[video]",
        "-map",
        "[audio]",
        "-r",
        "30",
        "-fps_mode",
        "cfr",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-threads",
        "4",
        "-profile:v",
        "high",
        "-level:v",
        "4.0",
        "-b:v",
        "11M",
        "-maxrate",
        "11M",
        "-minrate",
        "11M",
        "-bufsize",
        "11M",
        "-x264-params",
        "nal-hrd=cbr:force-cfr=1",
        "-g",
        "60",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(out),
    ]
    subprocess.run(command, check=True)
    print(out, out.stat().st_size)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("family", choices=["iphone", "ipad"])
    parser.add_argument("language")
    args = parser.parse_args()
    encode(args.family, args.language)
