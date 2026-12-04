"""Integration du catalogue et du transport HTTP avec le serveur du jeu."""
import http.client
import json
import sys
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "server"))
import local_http
import pilou_mcp


class MuseumCatalogTest(unittest.TestCase):
    def test_http_catalog(self):
        with local_http.LocalServer(("127.0.0.1", 0)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            self.addCleanup(server.shutdown)
            client = http.client.HTTPConnection(*server.server_address, timeout=5)
            self.addCleanup(client.close)
            headers = {"Authorization": f"Bearer {pilou_mcp.TOKEN}", "Content-Type": "application/json",
                       "Accept": "application/json, text/event-stream"}

            def post(method, params, notify=False):
                msg = {"jsonrpc": "2.0", "method": method, "params": params}
                if not notify:
                    msg["id"] = 1
                client.request("POST", "/mcp", json.dumps(msg), headers)
                response = client.getresponse()
                body = response.read()
                return response, json.loads(body) if body else None

            response, data = post("initialize", {"protocolVersion": "2025-11-25",
                "clientInfo": {"name": "museum-test", "version": "1"}, "capabilities": {}})
            self.assertIn("resources", data["result"]["capabilities"])
            headers["Mcp-Session-Id"] = response.getheader("Mcp-Session-Id")
            headers["MCP-Protocol-Version"] = data["result"]["protocolVersion"]
            self.assertEqual(post("notifications/initialized", {}, notify=True)[0].status, 202)
            resources = post("resources/list", {})[1]["result"]["resources"]
            manifest = json.loads((local_http.PROJECT / "assets/models/museum/manifest.json").read_text())
            self.assertEqual(len(resources), len(manifest["models"]) + 1)
            for model in manifest["models"]:
                uri = pilou_mcp.CATALOG_URI + "/" + model["id"]
                content = post("resources/read", {"uri": uri})[1]["result"]["contents"][0]
                item = json.loads(content["text"])
                self.assertEqual(item["texte"], model.get("cartel", model["description"]))
                self.assertEqual(item["fiction"], bool(model.get("fiction")))
            self.assertIn("error", post("resources/read", {"uri": "pilouterie://inconnu"})[1])
            client.request("DELETE", "/mcp", headers=headers)
            response = client.getresponse()
            response.read()
            self.assertEqual(response.status, 204)
            self.assertEqual(post("resources/list", {})[0].status, 404)
