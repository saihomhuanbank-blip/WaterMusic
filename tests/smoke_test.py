#!/usr/bin/env python3
"""Small local smoke test for the WaterMusic HTTP health endpoint."""
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix="watermusic-test-") as temp:
    temp_path = Path(temp)
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    env = os.environ.copy()
    env.update({
        "WATERMUSIC_HOST": "127.0.0.1",
        "WATERMUSIC_PORT": str(port),
        "WATERMUSIC_PUBLIC_URL": f"http://127.0.0.1:{port}",
        "WATERMUSIC_ROOMS_FILE": str(temp_path / "rooms.json"),
        "XDG_STATE_HOME": str(temp_path / "state"),
    })
    proc = subprocess.Popen([sys.executable, str(root / "server.py")], cwd=root, env=env)
    try:
        deadline = time.monotonic() + 20
        last_error = None
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                raise RuntimeError(f"server exited early with code {proc.returncode}")
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/wm/health", timeout=2) as response:
                    assert response.status == 200
                    assert b'"ok": true' in response.read()
                    break
            except Exception as exc:  # retry while the server starts
                last_error = exc
                time.sleep(0.25)
        else:
            raise RuntimeError(f"health endpoint did not become ready: {last_error}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=5)
print("WaterMusic smoke test passed.")
