#!/usr/bin/env python3
"""Test de ascultare pentru vocile lui Pufi.

Generează aceleași 10 fraze din joc (română, germană, engleză) cu mai mulți
furnizori de voce și face o pagină index.html în care le asculți una lângă alta.

Rulare (pe Mac, din rădăcina repo-ului):
    export AZURE_SPEECH_KEY=...        AZURE_SPEECH_REGION=westeurope
    export ELEVENLABS_API_KEY=...
    export GOOGLE_TTS_KEY=...          # cheie API Google Cloud cu Text-to-Speech activat
    python3 tools/voice-test/voice_test.py
    open tools/voice-test/out/index.html

Fiecare furnizor e opțional: dacă lipsește cheia lui, e sărit. Pe Mac se adaugă
automat și vocea Apple (comanda `say`), ca reper: e aceeași voce pe care o aude
copilul acum pe iPad.

Opțiuni:
    --langs ro,de,en       limbile testate (implicit toate trei)
    --only azure,eleven    doar anumiți furnizori (apple, azure, eleven, google)
    --dry                  scrie doar pagina, fără audio (pentru verificare)

Consum estimat: ~2.000 de caractere pe voce și limbă. Încape în nivelurile
gratuite (Azure 500.000/lună, Google 1 milion/lună, ElevenLabs gratuit ~10.000/lună:
pentru ElevenLabs testăm implicit o singură voce cu 2 modele).
Doar biblioteca standard Python, nimic de instalat.
"""
import argparse, html, json, os, shutil, subprocess, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"

SENT = {
    "ro": [
        "Salut! Eu sunt Pufi. Hai să ne jucăm împreună!",
        "Bravo! Ai câștigat trei stele!",
        "Pune săgețile în ordine și apasă Start. Du-l pe RoboPufi la baterie!",
        "Aseară a fost o furtună mare pe Insula Roboților. Vântul a luat bateriile, s-au stins luminile și mașinăriile s-au oprit.",
        "Pisica Miti stă pe întuneric. Aprinde becul din căsuța ei!",
        "Cât fac șapte plus cinci?",
        "Este ora trei și un sfert.",
        "Numără din doi în doi: doi, patru, șase, opt, zece.",
        "Ups! Nu-i nimic, mai încearcă o dată.",
        "A, ca în albină. Citește cuvântul: casă.",
    ],
    "de": [
        "Hallo! Ich bin Pufi. Komm, wir spielen zusammen!",
        "Super! Du hast drei Sterne gewonnen!",
        "Leg die Pfeile in die richtige Reihenfolge und drück auf Start. Bring RoboPufi zur Batterie!",
        "Gestern Abend gab es einen großen Sturm auf der Roboterinsel. Der Wind hat die Batterien weggeweht, die Lichter sind aus und die Maschinen stehen still.",
        "Miti, die Katze, sitzt im Dunkeln. Mach die Lampe in ihrem Häuschen an!",
        "Wie viel ist sieben plus fünf?",
        "Es ist Viertel nach drei.",
        "Zähle in Zweierschritten: zwei, vier, sechs, acht, zehn.",
        "Hoppla! Macht nichts, versuch es noch einmal.",
        "A wie Apfel. Lies das Wort: Haus.",
    ],
    "en": [
        "Hi! I'm Pufi. Let's play together!",
        "Well done! You won three stars!",
        "Put the arrows in order and press Start. Take RoboPufi to the battery!",
        "Last night a big storm hit Robot Island. The wind blew the batteries away, the lights went out and the machines stopped.",
        "Miti the cat is sitting in the dark. Light the bulb in her little house!",
        "What is seven plus five?",
        "It's quarter past three.",
        "Count by twos: two, four, six, eight, ten.",
        "Oops! Never mind, try again.",
        "A, as in apple. Read the word: house.",
    ],
}
LOCALE = {"ro": "ro-RO", "de": "de-DE", "en": "en-US"}

# Voci Azure (neurale). Se pot schimba aici; lista completă e în documentația Azure.
AZURE_VOICES = {
    "ro": ["ro-RO-AlinaNeural", "ro-RO-EmilNeural"],
    "de": ["de-DE-SeraphinaMultilingualNeural", "de-DE-KatjaNeural"],
    "en": ["en-US-AvaMultilingualNeural", "en-US-AnaNeural"],
}
ELEVEN_MODELS = os.environ.get("ELEVEN_MODELS", "eleven_multilingual_v2,eleven_v3").split(",")


def http(url, data=None, headers=None, method=None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def safe(s):
    return "".join(c if c.isalnum() or c in "-_." else "_" for c in s)


# ---------- furnizori ----------
def apple_voices(lang):
    """Vocile Apple instalate pe Mac pentru limbă; preferă cele Premium/Enhanced."""
    if not shutil.which("say"):
        return []
    lines = subprocess.run(["say", "-v", "?"], capture_output=True, text=True).stdout.splitlines()
    loc = LOCALE[lang].replace("-", "_")
    names = []
    for ln in lines:
        parts = ln.split("#")[0].rstrip()
        if loc in parts:
            name = parts[: parts.rfind(loc)].strip()
            names.append(name)
    names.sort(key=lambda n: (0 if "Premium" in n else 1 if "Enhanced" in n or "Îmbunătățit" in n else 2))
    return names[:2]


def apple(lang, voice, text, dest):
    aiff = dest.with_suffix(".aiff")
    subprocess.run(["say", "-v", voice, "-o", str(aiff), text], check=True)
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", str(aiff), str(dest.with_suffix(".m4a"))], check=True)
    aiff.unlink(missing_ok=True)
    return dest.with_suffix(".m4a")


def azure(lang, voice, text, dest):
    key, region = os.environ["AZURE_SPEECH_KEY"], os.environ.get("AZURE_SPEECH_REGION", "westeurope")
    ssml = (f"<speak version='1.0' xml:lang='{LOCALE[lang]}'><voice name='{voice}'>"
            f"{html.escape(text)}</voice></speak>").encode("utf-8")
    audio = http(f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", ssml, {
        "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3", "User-Agent": "pufi-voice-test"}, "POST")
    p = dest.with_suffix(".mp3"); p.write_bytes(audio); return p


def eleven_voice_id():
    ids = os.environ.get("ELEVEN_VOICE_IDS")
    if ids:
        return ids.split(",")[0]
    data = json.loads(http("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]}))
    voices = data.get("voices", [])
    pre = [v for v in voices if v.get("category") == "premade"] or voices
    if not pre:
        raise RuntimeError("niciun glas ElevenLabs disponibil în cont")
    print(f"   ElevenLabs: folosesc vocea „{pre[0].get('name')}” ({pre[0]['voice_id']}). Alt glas: export ELEVEN_VOICE_IDS=<id>")
    return pre[0]["voice_id"]


def eleven(lang, voice, text, dest):
    vid, model = voice.split("|")
    body = json.dumps({"text": text, "model_id": model}).encode()
    audio = http(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128", body, {
        "xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json", "Accept": "audio/mpeg"}, "POST")
    p = dest.with_suffix(".mp3"); p.write_bytes(audio); return p


def google_voices(lang):
    key = os.environ["GOOGLE_TTS_KEY"]
    data = json.loads(http("https://texttospeech.googleapis.com/v1/voices?" + urllib.parse.urlencode({"languageCode": LOCALE[lang], "key": key})))
    names = [v["name"] for v in data.get("voices", [])]
    for kind in ("Chirp3-HD", "Neural2", "Wavenet"):
        pick = [n for n in names if kind in n]
        if pick:
            return pick[:2]
    return names[:1]


def google(lang, voice, text, dest):
    key = os.environ["GOOGLE_TTS_KEY"]
    body = json.dumps({"input": {"text": text}, "voice": {"languageCode": LOCALE[lang], "name": voice},
                       "audioConfig": {"audioEncoding": "MP3"}}).encode()
    data = json.loads(http("https://texttospeech.googleapis.com/v1/text:synthesize?key=" + urllib.parse.quote(key), body,
                           {"Content-Type": "application/json"}, "POST"))
    import base64
    p = dest.with_suffix(".mp3"); p.write_bytes(base64.b64decode(data["audioContent"])); return p


def plan(langs, only):
    """Lista (furnizor, limbă, voce, funcție)."""
    jobs = []
    want = lambda k: not only or k in only
    if want("apple") and shutil.which("say"):
        for l in langs:
            for v in apple_voices(l):
                jobs.append(("Apple", l, v, apple))
    if want("azure") and os.environ.get("AZURE_SPEECH_KEY"):
        for l in langs:
            for v in AZURE_VOICES[l]:
                jobs.append(("Azure", l, v, azure))
    if want("eleven") and os.environ.get("ELEVENLABS_API_KEY"):
        try:
            vid = eleven_voice_id()
            for l in langs:
                for m in ELEVEN_MODELS:
                    jobs.append(("ElevenLabs", l, f"{vid}|{m.strip()}", eleven))
        except Exception as e:
            print("   ElevenLabs sărit:", e)
    if want("google") and os.environ.get("GOOGLE_TTS_KEY"):
        for l in langs:
            try:
                for v in google_voices(l):
                    jobs.append(("Google", l, v, google))
            except Exception as e:
                print(f"   Google sărit pentru {l}:", e)
    return jobs


def label(prov, voice):
    if prov == "ElevenLabs":
        return f"ElevenLabs · {voice.split('|')[1]}"
    return f"{prov} · {voice}"


def page(results, langs):
    css = ("body{font:15px -apple-system,system-ui,sans-serif;margin:16px;background:#FFF8EC;color:#24325F}"
           "h1{font-size:22px}h2{margin-top:28px}table{border-collapse:collapse;width:100%;background:#fff}"
           "td,th{border:1px solid #EADFCB;padding:6px;vertical-align:top;text-align:left}th{background:#FFF1D2;font-size:13px}"
           "td.t{width:34%}audio{width:190px;height:34px}.err{color:#C23030;font-size:12px}"
           ".tip{background:#fff;border-left:5px solid #2EC4D6;padding:8px 12px}")
    h = [f"<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Test voci Pufi</title><style>{css}</style>",
         "<h1>🔊 Test voci Pufi</h1><p class=tip>Ascultă fiecare rând de la stânga la dreapta. Notează pentru fiecare coloană: "
         "naturalețe, căldură (sună prietenos pentru un copil?), pronunția numelui „Pufi” și a numerelor, și dacă ar putea fi vocea lui Pufi.</p>"]
    for l in langs:
        cols = sorted({(r["prov"], r["voice"]) for r in results if r["lang"] == l})
        h.append(f"<h2>{ {'ro':'🇷🇴 Română','de':'🇩🇪 Deutsch','en':'🇬🇧 English'}[l] }</h2><table><tr><th>Fraza</th>")
        h += [f"<th>{html.escape(label(p, v))}</th>" for p, v in cols] + ["</tr>"]
        for i, t in enumerate(SENT[l]):
            h.append(f"<tr><td class=t>{i+1}. {html.escape(t)}</td>")
            for p, v in cols:
                r = next((r for r in results if r["lang"] == l and r["prov"] == p and r["voice"] == v and r["i"] == i), None)
                if r and r.get("file"):
                    h.append(f"<td><audio controls preload=none src='{html.escape(r['file'])}'></audio></td>")
                else:
                    h.append(f"<td class=err>{html.escape((r or {}).get('err', '—'))}</td>")
            h.append("</tr>")
        h.append("</table>")
    (OUT / "index.html").write_text("".join(h), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--langs", default="ro,de,en")
    ap.add_argument("--only", default="")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    langs = [l for l in a.langs.split(",") if l in SENT]
    only = {x.strip() for x in a.only.split(",") if x.strip()}
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = plan(langs, only)
    if not jobs and not a.dry:
        print("Nu am niciun furnizor: setează cel puțin o cheie (vezi începutul fișierului) sau rulează pe Mac pentru vocile Apple.")
        sys.exit(1)
    results, chars = [], 0
    for prov, l, voice, fn in jobs:
        print(f"→ {label(prov, voice)} [{l}]")
        folder = OUT / l / safe(label(prov, voice)); folder.mkdir(parents=True, exist_ok=True)
        for i, t in enumerate(SENT[l]):
            r = {"prov": prov, "lang": l, "voice": voice, "i": i}
            if a.dry:
                r["err"] = "(dry run)"
            else:
                try:
                    p = fn(l, voice, t, folder / f"{i+1:02d}")
                    r["file"] = str(p.relative_to(OUT)); chars += len(t) if prov != "Apple" else 0
                except urllib.error.HTTPError as e:
                    r["err"] = f"HTTP {e.code}: {e.read()[:160].decode('utf-8', 'replace')}"
                except Exception as e:
                    r["err"] = str(e)[:200]
                if "err" in r:
                    print("   eroare:", r["err"])
            results.append(r)
    page(results, langs)
    print(f"\nGata. Caractere trimise la furnizori plătiți: {chars}.")
    print(f"Deschide: {OUT / 'index.html'}")


if __name__ == "__main__":
    main()
