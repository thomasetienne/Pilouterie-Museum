"""Serve the saved web page, scripts and editable assets from disk."""

from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
import json
import os
import secrets
from threading import Lock

import pilou_mcp as mcp


PROJECT = Path(__file__).resolve().parents[1]
INDEX_PATH = PROJECT / "index.html"
NOT_FOUND_PAGE = PROJECT / "src/defis/casino/404.html"
PUBLIC_DIRS = {name: PROJECT / name for name in ("src", "assets")}


class LocalHandler(BaseHTTPRequestHandler):
    def do_CONNECT(self):
        self.send_error(HTTPStatus.FORBIDDEN)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        request = urlsplit(self.path)
        if request.scheme or request.netloc:
            self.send_error(HTTPStatus.FORBIDDEN)
            return

        path = unquote(request.path)
        if path == "/mcp":
            if not self.mcp_allowed():
                return
            self.send_json({"error": "Transport HTTP : utilise POST /mcp."}, HTTPStatus.METHOD_NOT_ALLOWED)
            return
        if path in {"/", "/skate"}:
            self.send_file(INDEX_PATH.read_bytes(), "text/html; charset=utf-8")
            return

        directory, _, relative_path = path.removeprefix("/").partition("/")
        root = PUBLIC_DIRS.get(directory)
        if root and relative_path:
            resource = (root / relative_path).resolve()
            if resource.is_relative_to(root) and resource.is_file():
                mime = guess_type(resource.name)[0] or "application/octet-stream"
                self.send_file(resource.read_bytes(), mime)
                return

        # Une page demandée par le navigateur reçoit la 404 du Casino du Temps ;
        # une ressource absente (script, texture) garde une 404 sans corps HTML.
        if "text/html" in self.headers.get("Accept", "") and NOT_FOUND_PAGE.is_file():
            body = NOT_FOUND_PAGE.read_bytes()
            self.send_response(HTTPStatus.NOT_FOUND)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
        else:
            self.send_error(HTTPStatus.NOT_FOUND)
        print(f"Ressource locale absente : {path}", flush=True)

    def do_POST(self):
        path = urlsplit(self.path).path
        if path == "/mcp":
            self.serve_mcp()
        elif path.startswith("/api/mcp/"):
            self.serve_bridge(path.removeprefix("/api/mcp/"))
        else:
            self.send_error(HTTPStatus.NOT_FOUND)

    def do_DELETE(self):
        if urlsplit(self.path).path != "/mcp":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        if not self.mcp_allowed():
            return
        sid = self.headers.get("Mcp-Session-Id")
        with self.server.mcp_lock:
            version = self.server.mcp_sessions.pop(sid, None)
        if version is None:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        with mcp.HUB.lock:
            mcp.HUB.pairs.pop(sid, None)
        self.send_response(HTTPStatus.NO_CONTENT)
        self.end_headers()

    def read_json(self, limit=64_000):
        try:
            size = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return None
        if not 0 < size <= limit:
            return None
        try:
            return json.loads(self.rfile.read(size))
        except (ValueError, UnicodeDecodeError):
            return None

    def same_origin(self):
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        allowed = {f"{name}:{self.server.server_port}" for name in ("127.0.0.1", "localhost", "[::1]", self.server.server_address[0])}
        public_origin = os.environ.get("PILOU_PUBLIC_ORIGIN")
        if public_origin and host == urlsplit(public_origin).netloc:
            return origin in (None, public_origin)
        return host in allowed and (origin is None or origin == f"http://{host}")

    def mcp_allowed(self):
        if not self.same_origin():
            self.send_json({"error": "Origine refusée."}, HTTPStatus.FORBIDDEN)
            return False
        if not mcp.authorized(self.headers.get("Authorization")):
            self.send_json({"error": "Jeton manquant ou invalide."}, HTTPStatus.UNAUTHORIZED)
            return False
        return True

    def serve_mcp(self):
        if not self.mcp_allowed():
            return
        message = self.read_json(256_000)
        if message is None:
            self.send_json({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "JSON invalide."}}, HTTPStatus.BAD_REQUEST)
            return
        if not isinstance(message, dict):
            self.send_json({"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Objet JSON-RPC attendu."}}, HTTPStatus.BAD_REQUEST)
            return
        session = self.headers.get("Mcp-Session-Id")
        initialize = message.get("method") == "initialize"
        if not initialize:
            with self.server.mcp_lock:
                version = self.server.mcp_sessions.get(session)
            if version is None:
                self.send_json({"error": "Session MCP requise."}, HTTPStatus.NOT_FOUND if session else HTTPStatus.BAD_REQUEST)
                return
            if self.headers.get("MCP-Protocol-Version", version) != version:
                self.send_json({"error": "Version MCP incompatible."}, HTTPStatus.BAD_REQUEST)
                return
        reply = mcp.handle_rpc(message, session)
        if initialize and reply and "result" in reply:
            session = secrets.token_urlsafe(24)
            with self.server.mcp_lock:
                self.server.mcp_sessions[session] = reply["result"]["protocolVersion"]
        if reply is None:
            self.send_response(HTTPStatus.ACCEPTED)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        self.send_json(reply, HTTPStatus.OK, {"Mcp-Session-Id": session} if session else {})

    def serve_bridge(self, action):
        if not self.same_origin():
            self.send_json({"error": "Origine refusée."}, HTTPStatus.FORBIDDEN)
            return
        body = self.read_json() or {}
        if not isinstance(body, dict):
            self.send_error(HTTPStatus.BAD_REQUEST)
            return
        sid = body.get("sid") if isinstance(body.get("sid"), str) else None
        if action == "hello":
            self.send_json(mcp.HUB.hello(sid), HTTPStatus.OK)
        elif action == "poll":
            commands = mcp.HUB.poll(sid, body.get("state"))
            self.send_json({"commands": commands} if commands is not None else {"error": "session"}, HTTPStatus.OK if commands is not None else HTTPStatus.GONE)
        elif action == "ack" and isinstance(body.get("id"), str):
            ok = mcp.HUB.ack(sid, body["id"], body.get("result"))
            self.send_json({"ok": ok}, HTTPStatus.OK if ok else HTTPStatus.NOT_FOUND)
        else:
            self.send_error(HTTPStatus.NOT_FOUND)

    def send_json(self, payload, status, headers=None):
        body = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def send_file(self, body, mime):
        size = len(body)
        first, last = 0, size - 1
        requested = self.headers.get("Range")
        if requested:
            bounds = re.fullmatch(r"bytes=(\d*)-(\d*)", requested)
            if bounds:
                start, end = bounds.groups()
                if start:
                    first = int(start)
                    last = min(int(end), size - 1) if end else size - 1
                elif end:
                    first = max(0, size - int(end))
            if not bounds or not any(bounds.groups()) or first > last:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header("Content-Range", f"bytes */{size}")
                self.end_headers()
                return

        self.send_response(HTTPStatus.PARTIAL_CONTENT if requested else HTTPStatus.OK)
        if requested:
            self.send_header("Content-Range", f"bytes {first}-{last}/{size}")
        self.send_header("Content-Type", mime)
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' "
            "'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; "
            "connect-src 'self' data: blob:; worker-src 'self' blob:",
        )
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(last - first + 1))
        self.end_headers()
        if self.command == "GET":
            try:
                self.wfile.write(body[first:last + 1])
            except (BrokenPipeError, ConnectionResetError):
                pass

    def log_message(self, *_):
        pass


class LocalServer(ThreadingHTTPServer):
    def __init__(self, address):
        self.mcp_sessions = {}
        self.mcp_lock = Lock()
        super().__init__(address, LocalHandler)
