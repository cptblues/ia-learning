#!/usr/bin/env python3
"""Local project tracker. Python 3.10+, no dependencies."""
import json
import secrets
import threading
import webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = Path(__file__).resolve().parent
PORT = 8765
HOST = f"127.0.0.1:{PORT}"
ORIGIN = "http://" + HOST
PLAN = json.loads((ROOT / "plan.json").read_text(encoding="utf-8"))
IDS = {task[0] for phase in PLAN for task in phase[3]}
DATA = ROOT / ".local" / "progress.json"
TOKEN = secrets.token_urlsafe(32)


def load():
    if not DATA.exists():
        return {"tasks": {}}
    return validate(json.loads(DATA.read_text(encoding="utf-8")))


def validate(data):
    if not isinstance(data, dict) or not isinstance(data.get("tasks"), dict):
        raise ValueError("Format de suivi invalide")
    out = {}
    for key, item in data["tasks"].items():
        if key not in IDS or not isinstance(item, dict):
            raise ValueError("Étape inconnue")
        status = item.get("status", "todo")
        notes = item.get("notes", "")
        if status not in {"todo", "doing", "blocked", "done"} or not isinstance(notes, str) or len(notes) > 4000:
            raise ValueError("Statut ou notes invalides")
        out[key] = {"status": status, "notes": notes}
    return {"tasks": out}


def save(data):
    DATA.parent.mkdir(exist_ok=True)
    temp = DATA.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(DATA)


class Handler(BaseHTTPRequestHandler):
    def send(self, code, payload, kind="application/json; charset=utf-8"):
        if not isinstance(payload, bytes):
            payload = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(payload)

    def allowed(self):
        if self.headers.get("Host") != HOST:
            self.send(403, {"error": "Utiliser " + ORIGIN})
            return False
        return True

    def do_GET(self):
        if not self.allowed():
            return
        files = {"/": ("tracker/index.html", "text/html; charset=utf-8"),
                 "/app.js": ("tracker/app.js", "text/javascript; charset=utf-8"),
                 "/style.css": ("tracker/style.css", "text/css; charset=utf-8")}
        if self.path in files:
            path, kind = files[self.path]
            self.send(200, (ROOT / path).read_bytes(), kind)
        elif self.path == "/api/state":
            try:
                self.send(200, {"plan": PLAN, "progress": load(), "token": TOKEN,
                                "source_present": (ROOT / "home-agent/pc/app.py").is_file()})
            except (OSError, ValueError):
                self.send(500, {"error": "Suivi illisible. Sauvegarder .local/progress.json avant de le réparer."})
        else:
            self.send(404, {"error": "Introuvable"})

    def do_POST(self):
        if not self.allowed():
            return
        if self.path != "/api/state":
            return self.send(404, {"error": "Introuvable"})
        if self.headers.get("Origin") != ORIGIN or not secrets.compare_digest(self.headers.get("X-Tracker-Token", ""), TOKEN):
            return self.send(403, {"error": "Requête non autorisée"})
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 1024 * 1024:
                raise ValueError("Taille invalide")
            data = validate(json.loads(self.rfile.read(n)))
            save(data)
            self.send(200, {"ok": True})
        except (ValueError, UnicodeError):
            self.send(400, {"error": "Données invalides"})
        except OSError:
            self.send(500, {"error": "Échec de sauvegarde sur disque"})

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    try:
        server = HTTPServer(("127.0.0.1", PORT), Handler)
    except OSError as exc:
        raise SystemExit(f"Impossible d'ouvrir le port {PORT} : {exc}")
    print("IA Learning — " + ORIGIN, flush=True)
    print("Ctrl+C pour quitter. Suivi local : .local/progress.json", flush=True)
    threading.Thread(target=lambda: webbrowser.open(ORIGIN), daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
