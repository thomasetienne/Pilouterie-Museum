"""Ouvre Chrome dans une fenêtre dédiée sur macOS."""

from pathlib import Path
import subprocess
import sys


PROFILE = Path.home() / "Library/Application Support/Pilouterie Skate hors ligne/Chrome"
CHROME = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")


def open_chrome(host, address):
    PROFILE.mkdir(parents=True, exist_ok=True)
    print("Connexions externes bloquées. Quitte la fenêtre du jeu avec ⌘Q.", flush=True)
    command = [
        str(CHROME),
        f"--user-data-dir={PROFILE}",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-background-networking",
        "--disable-quic",
        "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
        f"--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE {host}",
        f"--proxy-server={address}",
        f"--proxy-bypass-list={host}",
        f"--app={address}/skate",
    ]
    log_path = PROFILE.parent / "chrome.log"
    with log_path.open("wb") as browser_log:
        status = subprocess.call(command, stdout=browser_log, stderr=subprocess.STDOUT)
    if status:
        print(f"Chrome s’est arrêté. Journal : {log_path}", file=sys.stderr)
    return status
