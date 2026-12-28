#!/usr/bin/env python3
import json
import os
import shutil
import subprocess
import tempfile
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
FFMPEG_BIN = shutil.which("ffmpeg")


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=STATIC_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, payload, status=HTTPStatus.OK):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/health":
            self._send_json({"ok": True, "ffmpeg": bool(FFMPEG_BIN)})
            return
        if self.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/convert-mp4":
            self._handle_convert_mp4()
            return
        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def _handle_convert_mp4(self):
        if not FFMPEG_BIN:
            self._send_json(
                {"error": "ffmpeg is not installed on the server"},
                status=HTTPStatus.SERVICE_UNAVAILABLE,
            )
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0

        if length <= 0 or length > 200 * 1024 * 1024:
            self._send_json(
                {"error": "Invalid video payload size"},
                status=HTTPStatus.BAD_REQUEST,
            )
            return

        raw_bytes = self.rfile.read(length)
        tmp_dir = tempfile.mkdtemp(prefix="cartoon_mp4_")
        ctype = (self.headers.get("Content-Type") or "").lower()
        in_ext = "mp4" if "mp4" in ctype else "webm"
        in_path = os.path.join(tmp_dir, f"input.{in_ext}")
        out_path = os.path.join(tmp_dir, "output.mp4")

        try:
            with open(in_path, "wb") as f:
                f.write(raw_bytes)

            cmd = [
                FFMPEG_BIN,
                "-y",
                "-i",
                in_path,
                "-map",
                "0:v:0",
                "-map",
                "0:a?",
                "-c:v",
                "libx264",
                "-profile:v",
                "baseline",
                "-level",
                "3.1",
                "-preset",
                "veryfast",
                "-crf",
                "20",
                "-pix_fmt",
                "yuv420p",
                "-r",
                "30",
                "-movflags",
                "+faststart",
                "-c:a",
                "aac",
                "-b:a",
                "128k",
                out_path,
            ]
            proc = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=180,
                check=False,
            )
            if proc.returncode != 0 or not os.path.exists(out_path):
                err_tail = proc.stderr.decode("utf-8", errors="replace")[-600:]
                self._send_json(
                    {"error": f"ffmpeg conversion failed: {err_tail}"},
                    status=HTTPStatus.INTERNAL_SERVER_ERROR,
                )
                return

            with open(out_path, "rb") as f:
                mp4_bytes = f.read()

            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Length", str(len(mp4_bytes)))
            self.send_header("Content-Disposition", 'attachment; filename="cartoon-video.mp4"')
            self.end_headers()
            self.wfile.write(mp4_bytes)
        except subprocess.TimeoutExpired:
            self._send_json(
                {"error": "ffmpeg conversion timed out"},
                status=HTTPStatus.GATEWAY_TIMEOUT,
            )
        except Exception as exc:
            self._send_json(
                {"error": f"Conversion error: {exc}"},
                status=HTTPStatus.INTERNAL_SERVER_ERROR,
            )
        finally:
            shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    server = ThreadingHTTPServer(("0.0.0.0", PORT), StudioHandler)
    print(f"Cartoon Studio server listening on http://0.0.0.0:{PORT} (ffmpeg={bool(FFMPEG_BIN)})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
