"""Démarre le serveur local et ouvre Chrome si demandé."""

import os
import sys
from threading import Thread

from browser_macos import CHROME, open_chrome
from local_http import INDEX_PATH, LocalServer


HOST = os.environ.get("PILOUTERIE_HOST", os.environ.get("PILOU_HOST", "127.0.0.1"))
PORT = int(os.environ.get("PILOUTERIE_PORT", os.environ.get("PILOU_PORT", "47683")))
ADDRESS = f"http://{HOST}:{PORT}"


def main(args):
    if args not in ([], ["--serve-only"]):
        raise ValueError("Seule l’option --serve-only est prise en charge.")
    serve_only = bool(args)
    required = (INDEX_PATH,) if serve_only else (INDEX_PATH, CHROME)
    for path in required:
        if not path.is_file():
            raise FileNotFoundError(f"Fichier introuvable : {path}")

    with LocalServer((HOST, PORT)) as server:
        print(f"Pilouterie Skate sur {ADDRESS}/skate", flush=True)
        print(f"Serveur MCP : {ADDRESS}/mcp", flush=True)
        if serve_only:
            server.serve_forever()
            return 0

        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            return open_chrome(HOST, ADDRESS)
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except (OSError, ValueError) as error:
        print(f"Impossible d’ouvrir Pilouterie Skate. {error}", file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        sys.exit(0)
