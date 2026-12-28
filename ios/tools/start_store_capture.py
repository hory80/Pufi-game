"""Start an opt-in, localized XCTest session on a dedicated Pufi simulator."""

import argparse
import os
from pathlib import Path
import plistlib
import subprocess

REGIONS = dict(
    zip(
        "ro de en fr es it pt-BR nl pl uk ru hu".split(),
        "RO DE US FR ES IT BR NL PL UA RU HU".split(),
    )
)


def start(family, language):
    dev = os.environ[f"PUFI_{family.upper()}_UDID"]
    directory = Path(os.environ["PUFI_CAPTURE_BUILD_DIR"]) / "Build" / "Products"
    (template,) = directory.glob("PufiStars_*.xctestrun")
    run = plistlib.loads(template.read_bytes())
    host = run["PufiStarsTests"]
    region = REGIONS[language]
    code = language.split("-")[0]
    host.update(TestLanguage=language, TestRegion=region, TestTimeoutsEnabled=False)
    host["CommandLineArguments"] = [
        "-PufiStoreKitTest",
        "-AppleLanguages",
        "(" + language + ")",
        "-AppleLocale",
        code + "_" + region,
    ]
    host["EnvironmentVariables"].update(PUFI_CAPTURE="1", TZ="Asia/Bangkok")
    localized = directory / f"{family}-{language}.xctestrun"
    localized.write_bytes(plistlib.dumps(run))
    return subprocess.call(
        [
            "xcodebuild",
            "test-without-building",
            "-xctestrun",
            str(localized),
            "-destination",
            "platform=iOS Simulator,id=" + dev,
            "-parallel-testing-enabled",
            "NO",
            "-collect-test-diagnostics",
            "never",
            "-only-testing:PufiStarsTests/AppStoreCaptureTests/testCaptureSession",
        ]
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("family", choices=["iphone", "ipad"])
    parser.add_argument("language", choices=REGIONS)
    args = parser.parse_args()
    raise SystemExit(start(args.family, args.language))
