#!/usr/bin/env python3
"""Regenerate the MRKS4 library numbers shown on the status site.

Reads every docs/debt/<module>.md checklist of an MRKS4 checkout (one PS4 function per line:
"- [x]" implemented, "- [ ]" not yet) and writes data/mrks4.json, data/mrks4.js and
data/mrks4-badge.json (a shields.io endpoint badge for the profile README).

    python tools/mrks4_stats.py --repo <path to an MRKS4 checkout>
    python tools/mrks4_stats.py --repo <checkout> --ref main     (read a branch, not the files on disk)

Only counts are written: library names, implemented / total, and how many of the implemented
ones are deliberate no-ops. Nothing else from the repository ends up on the site.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
from pathlib import Path

LINE_RE = re.compile(
    r"^- \[(?P<state>[ x])\] `(?P<name>[^`]+)` `(?P<nid>[A-Za-z0-9+\-]{1,16}|nid-pending)`"
    r"(?: (?:—|--) (?P<tag>claimed|noop): .*)?$"
)

# Modules games ship themselves (sce_module/*.prx): MRKS4 relinks the game's own copy, so
# their tracker measures an optional native replacement, not what a game needs to run.
BUNDLED = {"libc"}

# One line per library, shown on the site.
ROLES = {
    "libkernel": "Kernel: threads, memory, files, clocks, events",
    "libc": "C runtime (games ship their own copy)",
    "libSceGnmDriver": "GPU command buffers and shaders",
    "libSceVideoOut": "Display, flips and vblank",
    "libSceAudioOut": "Audio output",
    "libSceAudio3d": "3D audio ports",
    "libSceAjm": "Audio decoding jobs (ATRAC9)",
    "libScePad": "Controllers",
    "libSceSaveData": "Save data",
    "libSceNpTrophy": "Trophies (local store)",
    "libSceUserService": "Users and log-in",
    "libSceSystemService": "System settings and events",
    "libSceFiber": "Fibers (cooperative threads)",
    "libScePlayGo": "Streaming install chunks",
    "libSceVideodec": "Video decoding",
    "libSceNet": "Sockets and networking",
    "libSceNetCtl": "Network state (offline)",
    "libSceHttp": "HTTP client (offline)",
    "libSceSsl": "TLS (offline)",
    "libSceNpManager": "PSN account (\"no PSN account\")",
    "libSceNpTus": "PSN title storage (offline)",
    "libSceNpScore": "PSN leaderboards (offline)",
    "libSceNpMatching2": "PSN matchmaking (offline)",
    "libSceNpAuth": "PSN auth (offline)",
    "libSceNpCommerce": "PSN store (offline)",
    "libSceNpUtility": "PSN utilities (offline)",
    "libSceNpWebApi": "PSN web API (offline)",
    "libSceMsgDialog": "System message dialogs",
    "libSceCommonDialog": "Dialog framework",
    "libSceSysmodule": "System module loading",
    "libSceAppContentUtil": "App content and DLC",
    "libSceDiscMap": "Disc layout",
    "libSceShareUtility": "Share button",
    "libSceLibcInternal": "Internal C runtime helpers",
    "libSceRtc": "Real-time clock and dates",
}


def read_debt_files(repo: Path, ref: str | None) -> dict[str, str]:
    if ref is None:
        return {p.stem: p.read_text(encoding="utf-8") for p in sorted((repo / "docs/debt").glob("*.md"))
                if p.name != "README.md"}
    git = ["git", "-C", str(repo)]
    names = subprocess.run(git + ["ls-tree", "--name-only", ref, "docs/debt/"], check=True,
                           capture_output=True, text=True).stdout.split()
    out = {}
    for path in names:
        if path.endswith(".md") and not path.endswith("README.md"):
            out[Path(path).stem] = subprocess.run(git + ["show", f"{ref}:{path}"], check=True,
                                                  capture_output=True, encoding="utf-8").stdout
    return out


def count(text: str) -> dict:
    # Union merges can leave the same NID twice; the more advanced line wins.
    state: dict[str, tuple[bool, bool]] = {}
    for raw in text.splitlines():
        m = LINE_RE.match(raw.rstrip())
        if not m:
            continue
        key = m["name"] if m["nid"] == "nid-pending" else m["nid"]
        done, noop = m["state"] == "x", m["tag"] == "noop"
        if key not in state or (done and not state[key][0]):
            state[key] = (done, noop)
    implemented = sum(1 for d, _ in state.values() if d)
    return {"total": len(state), "implemented": implemented,
            "noop": sum(1 for d, n in state.values() if d and n)}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", required=True, type=Path, help="MRKS4 checkout")
    ap.add_argument("--ref", help="git ref to read instead of the files on disk")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parent.parent / "data")
    args = ap.parse_args()

    libs = []
    for module, text in read_debt_files(args.repo, args.ref).items():
        c = count(text)
        if c["total"]:
            libs.append({"name": module, "role": ROLES.get(module, ""),
                         "bundled": module in BUNDLED, **c})
    libs.sort(key=lambda l: (l["bundled"], -l["implemented"] / l["total"], l["name"].lower()))

    core = [l for l in libs if not l["bundled"]]
    data = {
        "generated": dt.date.today().isoformat(),
        "libraries": libs,
        "summary": {
            "libraries": len(libs),
            "libraries_complete": sum(1 for l in core if l["implemented"] == l["total"]),
            "functions": sum(l["total"] for l in core),
            "implemented": sum(l["implemented"] for l in core),
            "bundled_functions": sum(l["total"] for l in libs if l["bundled"]),
        },
    }
    args.out.mkdir(parents=True, exist_ok=True)
    # Keep the old date when nothing changed, so a scheduled run does not commit every day.
    old_path = args.out / "mrks4.json"
    if old_path.exists():
        old = json.loads(old_path.read_text(encoding="utf-8"))
        if old.get("libraries") == data["libraries"]:
            data["generated"] = old.get("generated", data["generated"])
    blob = json.dumps(data, indent=2)
    (args.out / "mrks4.json").write_text(blob + "\n", encoding="utf-8")
    (args.out / "mrks4.js").write_text(f"window.MRKS4_STATS = {blob};\n", encoding="utf-8")
    s = data["summary"]
    # shields.io endpoint badge for the profile README.
    badge = {"schemaVersion": 1, "label": "MRKS4 functions",
             "message": f"{s['implemented']:,} / {s['functions']:,}", "color": "ff6a3d"}
    (args.out / "mrks4-badge.json").write_text(json.dumps(badge) + "\n", encoding="utf-8")
    print(f"{s['libraries']} libraries, {s['implemented']}/{s['functions']} functions implemented "
          f"(libc's {s['bundled_functions']} counted apart)")


if __name__ == "__main__":
    main()
