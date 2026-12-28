#!/usr/bin/env python3
import base64
import json
import os
import re
import shutil
import subprocess
import tempfile
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
FFMPEG_BIN = shutil.which("ffmpeg")
FLITE_VOICES = ["slt", "rms", "awb", "kal16", "slt", "rms"]

TELUGU_MAP = {
    "అ": "a", "ఆ": "aa", "ఇ": "i", "ఈ": "ee", "ఉ": "u", "ఊ": "oo", "ఎ": "e", "ఏ": "ae", "ఐ": "ai", "ఒ": "o", "ఓ": "oh", "ఔ": "au",
    "క": "ka", "ఖ": "kha", "గ": "ga", "ఘ": "gha", "చ": "cha", "ఛ": "chha", "జ": "ja", "ఝ": "jha",
    "ట": "ta", "ఠ": "tha", "డ": "da", "ఢ": "dha", "ణ": "na", "త": "tha", "థ": "thha", "ద": "da", "ధ": "dha", "న": "na",
    "ప": "pa", "ఫ": "pha", "బ": "ba", "భ": "bha", "మ": "ma", "య": "ya", "ర": "ra", "ల": "la", "వ": "va",
    "శ": "sha", "ష": "sha", "స": "sa", "హ": "ha", "ళ": "la", "క్ష": "ksha", "ఱ": "ra",
    "ా": "a", "ి": "i", "ీ": "ee", "ు": "u", "ూ": "oo", "ె": "e", "ే": "ae", "ై": "ai", "ొ": "o", "ో": "oh", "ౌ": "au", "్": "", "ం": "m", "ః": "h",
}


def sanitize_tts_text(text):
    if not text:
        return ""
    out = []
    for ch in text:
        if ch in TELUGU_MAP:
            out.append(TELUGU_MAP[ch])
        elif ch.isascii() and (ch.isalnum() or ch in " .,!?-"):
            out.append(ch)
        elif ch in "’'":
            out.append("'")
        elif ch.isspace():
            out.append(" ")
    cleaned = re.sub(r"\s+", " ", "".join(out)).strip()
    return cleaned[:400]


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
        if self.path == "/api/tts":
            self._handle_tts()
            return
        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def _handle_tts(self):
        if not FFMPEG_BIN:
            self._send_json({"error": "ffmpeg not installed"}, status=HTTPStatus.SERVICE_UNAVAILABLE)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 65536))
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json({"error": "Invalid JSON"}, status=HTTPStatus.BAD_REQUEST)
            return

        text = sanitize_tts_text(str(payload.get("text", "")))
        if not text:
            self._send_json({"error": "Empty text"}, status=HTTPStatus.BAD_REQUEST)
            return
        voice_idx = int(payload.get("voiceIndex", 0) or 0) % len(FLITE_VOICES)
        voice = FLITE_VOICES[voice_idx]
        try:
            pitch = max(0.72, min(1.45, float(payload.get("pitch", 1.0) or 1.0)))
        except Exception:
            pitch = 1.0

        tmp_dir = tempfile.mkdtemp(prefix="cartoon_tts_")
        txt_path = os.path.join(tmp_dir, "line.txt")
        wav_path = os.path.join(tmp_dir, "voice.wav")
        try:
            with open(txt_path, "w", encoding="utf-8") as f:
                f.write(text)
            # Pitch-shift via asetrate + atempo + boost volume so speech is loud & crisp
            rate_shifted = int(round(16000 * pitch))
            inv_tempo = max(0.65, min(1.45, 1.0 / pitch))
            af = f"asetrate={rate_shifted},aresample=48000,atempo={inv_tempo:.3f},volume=3.2"
            cmd = [
                FFMPEG_BIN, "-y",
                "-f", "lavfi",
                "-i", f"flite=textfile={txt_path}:voice={voice}",
                "-af", af,
                "-ac", "1",
                wav_path,
            ]
            proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20, check=False)
            if proc.returncode != 0 or not os.path.exists(wav_path):
                err_tail = proc.stderr.decode("utf-8", errors="replace")[-400:]
                self._send_json({"error": f"tts failed: {err_tail}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
                return
            with open(wav_path, "rb") as f:
                wav_bytes = f.read()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "audio/wav")
            self.send_header("Content-Length", str(len(wav_bytes)))
            self.end_headers()
            self.wfile.write(wav_bytes)
        except Exception as exc:
            self._send_json({"error": f"TTS error: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
        finally:
            shutil.rmtree(tmp_dir, ignore_errors=True)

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

        # Optional deterministic server-side TTS voice track cues: base64 JSON [{start, text, voiceIndex, pitch}]
        voice_cues = []
        raw_cues_hdr = self.headers.get("X-Scene-Audio", "")
        if raw_cues_hdr:
            try:
                parsed = json.loads(base64.b64decode(raw_cues_hdr).decode("utf-8"))
                if isinstance(parsed, list):
                    voice_cues = parsed[:80]
            except Exception:
                voice_cues = []

        try:
            with open(in_path, "wb") as f:
                f.write(raw_bytes)

            # Synthesize each dialogue line as a crisp WAV via flite so 100% of character voices are guaranteed in MP4
            cue_inputs = []
            for idx, cue in enumerate(voice_cues):
                txt = sanitize_tts_text(str(cue.get("text", "")))
                if not txt:
                    continue
                v_idx = int(cue.get("voiceIndex", 0) or 0) % len(FLITE_VOICES)
                voice = FLITE_VOICES[v_idx]
                try:
                    pitch = max(0.72, min(1.45, float(cue.get("pitch", 1.0) or 1.0)))
                except Exception:
                    pitch = 1.0
                try:
                    start_ms = max(0, int(round(float(cue.get("start", 0) or 0) * 1000)))
                except Exception:
                    start_ms = 0
                txt_p = os.path.join(tmp_dir, f"cue_{idx}.txt")
                wav_p = os.path.join(tmp_dir, f"cue_{idx}.wav")
                with open(txt_p, "w", encoding="utf-8") as tf:
                    tf.write(txt)
                rate_shifted = int(round(16000 * pitch))
                inv_tempo = max(0.65, min(1.45, 1.0 / pitch))
                af = f"asetrate={rate_shifted},aresample=48000,atempo={inv_tempo:.3f},volume=3.0"
                p_tts = subprocess.run(
                    [FFMPEG_BIN, "-y", "-f", "lavfi", "-i", f"flite=textfile={txt_p}:voice={voice}", "-af", af, "-ac", "2", wav_p],
                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20, check=False,
                )
                if p_tts.returncode == 0 and os.path.exists(wav_p):
                    cue_inputs.append((wav_p, start_ms))

            # Probe if input has an audio stream
            probe_a = subprocess.run(
                [FFMPEG_BIN.replace("ffmpeg", "ffprobe"), "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", in_path],
                stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=False,
            )
            has_in_audio = bool(probe_a.stdout.strip())

            cmd = [FFMPEG_BIN, "-y", "-i", in_path]
            for wav_p, _ in cue_inputs:
                cmd.extend(["-i", wav_p])

            if cue_inputs:
                fc_parts = []
                mix_labels = []
                if has_in_audio:
                    fc_parts.append("[0:a]aresample=48000,volume=0.45[bg]")
                    mix_labels.append("[bg]")
                for i, (_, start_ms) in enumerate(cue_inputs):
                    lbl = f"[v{i}]"
                    fc_parts.append(f"[{i+1}:a]adelay={start_ms}|{start_ms},volume=1.15{lbl}")
                    mix_labels.append(lbl)
                fc_parts.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]")
                cmd.extend([
                    "-filter_complex", ";".join(fc_parts),
                    "-map", "0:v:0",
                    "-map", "[aout]",
                ])
            else:
                cmd.extend(["-map", "0:v:0", "-map", "0:a?"])
                if has_in_audio:
                    cmd.extend(["-af", "volume=1.8,alimiter=limit=0.95"])

            cmd.extend([
                "-c:v", "libx264",
                "-profile:v", "baseline",
                "-level", "3.1",
                "-preset", "veryfast",
                "-crf", "18",
                "-pix_fmt", "yuv420p",
                "-vsync", "cfr",
                "-r", "30",
                "-movflags", "+faststart",
                "-c:a", "aac",
                "-ar", "48000",
                "-ac", "2",
                "-b:a", "160k",
                "-shortest",
                out_path,
            ])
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
