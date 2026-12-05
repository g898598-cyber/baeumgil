# -*- coding: utf-8 -*-
"""삼둥올백 국어·사회·과학 화면 동작 검사 + 인쇄 PDF.

  cd tools/kss && python3 qa_flow.py
"""
import functools
import http.server
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "tools", "kss", "shots")
PORT = 8097
BASE = "http://127.0.0.1:%d/index.html" % PORT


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
    os.makedirs(OUT, exist_ok=True)
    httpd = serve()
    logs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg.on("pageerror", lambda e: logs.append("pageerror: %s" % e))
        pg.on("console", lambda m: logs.append("console.%s: %s" % (m.type, m.text)) if m.type == "error" else None)

        # 1) 홈에서 국어·사회·과학 버튼이 새 화면으로 가는지
        pg.goto(BASE + "#/v/home", wait_until="load")
        pg.wait_for_timeout(600)
        hrefs = pg.eval_on_selector_all(".h2-tile", "els => els.map(e => e.getAttribute('href') + '|' + e.innerText.replace(/\\n/g,' '))")
        print("홈 버튼:", hrefs)

        # 2) 문제 풀기 → 채점 → 해설 표시
        pg.goto(BASE + "#/v/kor/p/m1/chk", wait_until="load")
        pg.wait_for_timeout(700)
        pg.click(".ks-q[data-no='1'] .ks-opt >> nth=0")
        pg.click(".ks-q[data-no='2'] .ks-opt >> nth=1")
        pg.click("[data-act='ks-check']")
        pg.wait_for_timeout(500)
        print("해설 표시:", pg.eval_on_selector_all(".ks-sol", "els => els.length"))

        # 3) 오답정리 → 저장 → 오답 공부방
        pg.click("[data-act='ks-wrong']")
        pg.wait_for_timeout(300)
        pg.click(".ks-chip >> nth=1")
        pg.screenshot(path=os.path.join(OUT, "flow_wrong_modal.png"))
        pg.click("[data-act='ks-wsave']")
        pg.wait_for_timeout(700)
        print("오답 공부방 해시:", pg.evaluate("location.hash"))
        print("오답 기록:", pg.eval_on_selector_all(".ks-rec", "e=>e.length"))
        pg.screenshot(path=os.path.join(OUT, "flow_room.png"), full_page=True)

        # 4) 비슷한 문제 다시 뽑기
        pg.click("[data-act='ks-sim-one']")
        pg.wait_for_timeout(700)
        print("다시 뽑기 해시:", pg.evaluate("location.hash"), "문항:", pg.eval_on_selector_all(".ks-q", "e=>e.length"))
        pg.screenshot(path=os.path.join(OUT, "flow_sim.png"), full_page=True)

        # 5) 인쇄(PDF) — 개념장과 문제지 (인쇄 창은 막고, 인쇄 화면 그대로 PDF로 남긴다)
        pg.evaluate("window.print = function(){};")
        for name, url, act, ds in (
            ("print_sheet", "#/v/sci/u/sci-e6-1", "ks-print-sheet", {"uid": "sci-e6-1"}),
            ("print_paper", "#/v/soc/p/m2/type", "ks-print-paper", {"s": "soc", "g": "m2", "k": "type"}),
        ):
            pg.goto(BASE + url, wait_until="load")
            pg.wait_for_timeout(600)
            pg.evaluate("window.print = function(){};")
            pg.evaluate("(a) => window.OLH[a.act]({dataset: a.ds})", {"act": act, "ds": ds})
            pg.wait_for_timeout(250)
            pg.emulate_media(media="print")
            pg.pdf(path=os.path.join(OUT, "%s.pdf" % name), format="A4", print_background=True)
            pg.emulate_media(media="screen")
            print("pdf", name, pg.eval_on_selector_all("#ksPrint *", "e=>e.length"),
                  "class:", pg.evaluate("document.body.className"))
            pg.evaluate("document.getElementById('ksPrint').innerHTML=''; document.body.classList.remove('ks-printing')")

        # 6) 마이페이지에 오답 공부방이 보이는지
        pg.goto(BASE + "#/v/me", wait_until="load")
        pg.wait_for_timeout(600)
        print("마이페이지 오답 링크:", pg.eval_on_selector_all("a[href$='/room']", "els => els.map(e=>e.innerText.replace(/\\n/g,' '))"))
        pg.screenshot(path=os.path.join(OUT, "flow_me.png"), full_page=True)
        b.close()
    httpd.shutdown()
    print("\n[브라우저 오류]", logs if logs else "없음")


if __name__ == "__main__":
    main()
