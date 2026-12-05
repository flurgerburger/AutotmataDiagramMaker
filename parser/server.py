"""
Lightweight local HTTP server for the Python Set-Builder Parser.
Proxied by Vite at /api/parse-set-builder during local development.
"""

from __future__ import annotations
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from set_builder_parser import parse_set_builder

HOST = "127.0.0.1"
PORT = 8765


class SetBuilderHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(204, {})

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(200, {"status": "ok"})
            return
        self._send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:
        if self.path not in ("/parse-set-builder", "/api/parse-set-builder"):
            self._send_json(404, {"error": "Not found"})
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8")
        try:
            data = json.loads(raw_body) if raw_body else {}
        except json.JSONDecodeError:
            self._send_json(400, {"error": "Invalid JSON"})
            return

        expr = str(data.get("expression", ""))
        result = parse_set_builder(expr)
        self._send_json(200, result)

    def log_message(self, format: str, *args) -> None:
        # Keep console output clean
        pass


def main() -> None:
    server = HTTPServer((HOST, PORT), SetBuilderHandler)
    print(f"Python Set-Builder Parser listening on http://{HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
