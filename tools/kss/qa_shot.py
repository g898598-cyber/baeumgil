# -*- coding: utf-8 -*-
"""삼둥올백 화면 눈 검수용 스크린샷 (390×844).

  cd tools/kss && python3 qa_shot.py [이름...]
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "tools", "kss", "shots")
PORT = 8099

PAGES = [
    ("home", "#/v/home"),
    ("game", "#/v/game"),
    ("eng", "#/v/eng"),
    ("math", "#/v/math"),
    ("kor", "#/v/kor"),
    ("kor_sheet", "#/v/kor/u/kor-m2-1"),
    ("kor_pass", "#/v/kor/pass/kor-m2-p1"),
    ("kor_paper", "#/v/kor/p/kor" if False else "#/v/kor/p/m1/chk"),
    ("soc", "#/v/soc"),
    ("soc_sheet", "#/v/soc/u/soc-m2-1"),
    ("soc_paper", "#/v/soc/p/m2/type"),
    ("ans", "#/v/soc/a/m2/type"),
    ("sci", "#/v/sci"),
    ("sci_sheet", "#/v/sci/u/sci-e6-1"),
    ("sci_paper", "#/v/sci/p/e6/deep"),
    ("kor_room", "#/v/kor/room"),
]


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    want = set(sys.argv[1:])
    os.makedirs(OUT, exist_ok=True)
    httpd = serve()
    logs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg.on("console", lambda m: logs.append("console.%s: %s" % (m.type, m.text)) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: logs.append("pageerror: %s" % e))
        for name, h in PAGES:
            if want and name not in want:
                continue
            pg.goto("http://127.0.0.1:%d/index.html%s" % (PORT, h), wait_until="load")
            pg.wait_for_timeout(700)
            pg.screenshot(path=os.path.join(OUT, "%s_top.png" % name))
            pg.screenshot(path=os.path.join(OUT, "%s_full.png" % name), full_page=True)
            pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            pg.wait_for_timeout(250)
            pg.screenshot(path=os.path.join(OUT, "%s_bottom.png" % name))
            print("shot", name)
        b.close()
    httpd.shutdown()
    if logs:
        print("\n[브라우저 로그]")
        for l in logs[:40]:
            print(" -", l)
    else:
        print("\n브라우저 오류 없음")


if __name__ == "__main__":
    main()
