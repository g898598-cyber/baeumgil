# -*- coding: utf-8 -*-
"""오답정리 모달 배치 확인용."""
import functools
import http.server
import json
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = 8095


def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 390, "height": 844})
        pg.goto("http://127.0.0.1:%d/index.html#/v/kor/p/m1/chk" % PORT, wait_until="load")
        pg.wait_for_timeout(700)
        pg.click("[data-act='ks-wrong']")
        pg.wait_for_timeout(300)
        print(pg.evaluate("""() => {
          const m = document.querySelector('.ks-modal');
          const body = document.querySelector('.ks-modal-body');
          const f = document.querySelector('.ks-modal-f');
          const r = e => e ? [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().bottom), Math.round(e.getBoundingClientRect().height)] : null;
          return {modal:r(m), body:r(body), foot:r(f), footHTML: f ? f.innerText : 'none', bodyScroll: body ? [body.scrollHeight, body.clientHeight] : null};
        }"""))
        b.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
