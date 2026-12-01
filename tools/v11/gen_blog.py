# -*- coding: utf-8 -*-
"""삼둥올백 v11 — 블로그 발행용 HTML 생성 (학년별 전 과목·전 단원)
   산출물: work/olbaek-v11/blog/{gid}.html + index.html + posts.json
"""
import os, sys, json, html, importlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
MODULES = ["content_kids", "content_elem12", "content_elem34", "content_elem56",
           "content_mid12", "content_mid3_high1", "content_high23"]
GRADES = []
for m in MODULES:
    mod = importlib.import_module(m)
    GRADES += getattr(mod, "GRADES", []) or [getattr(mod, "GRADE")]

APP = "https://g898598-cyber.github.io/baeumgil/"
OUT = os.path.join(HERE, "..", "..", "..", "..", "work", "olbaek-v11", "blog")
OUT = os.path.normpath(OUT)
os.makedirs(OUT, exist_ok=True)
E = html.escape

def unit_html(g, si, sem, ui, u):
    uid = "%s-%d-%d-%d" % (g["id"], si, sem - 1, ui)
    link = APP + "#/v/unit/" + uid
    cs = u["c"]
    lis = "".join(
        '<li style="margin:3px 0"><b>%s</b> — %s%s</li>' % (
            E(c[0]), E(c[1] or c[0]),
            (' <span style="color:#5B6B8C">(예: %s)</span>' % E(c[2])) if c[2] else "")
        for c in cs)
    return (
        '<h4 style="font-size:16px;margin:16px 0 4px">%d. %s</h4>'
        '<p style="margin:0 0 4px;color:#4B5674;font-size:14px">%s</p>'
        '<ul style="margin:4px 0 6px;padding-left:20px;font-size:14px;line-height:1.65">%s</ul>'
        '<p style="margin:0 0 14px"><a href="%s" style="color:#2B5CE6;font-weight:700;font-size:13px">▶ 앱에서 이 단원 교재 · 개념정리 · 문제 20×3 풀기</a></p>'
        % (ui + 1, E(u["t"]), E(u["k"]), lis, link)
    )

def grade_html(g):
    n_units = sum(len(s["sems"][0]) + len(s["sems"][1]) for s in g["subs"])
    out = []
    out.append(
        '<div style="font-family:Pretendard,\'Apple SD Gothic Neo\',sans-serif;max-width:760px;margin:0 auto;color:#17203A">'
        '<p style="font-size:15px;line-height:1.8">%s 과정 <b>전 과목 · 1·2학기 · %d개 단원</b>을 한 글에 정리했습니다. '
        '단원마다 <b>교재 1장 · 개념정리 1장 · 문제 20×3(기본·유형·심화)</b>이 앱에 들어 있고, '
        '아래 링크를 누르면 그 단원으로 바로 갑니다. 출력해서 붙여도 되게 핵심만 담았습니다.</p>'
        '<p style="background:#EEF3FF;border-radius:10px;padding:10px 12px;font-size:13px;color:#2B4A8C">'
        '📱 <a href="%s" style="color:#2B5CE6;font-weight:800">삼둥올백 앱 열기</a> · 단원을 고르면 교재·개념정리·문제가 나옵니다.</p>'
        % (E(g["full"]), n_units, APP))
    for sem in (1, 2):
        out.append('<h2 style="margin:26px 0 6px;font-size:21px;border-bottom:3px solid #2B5CE6;padding-bottom:6px">%d학기</h2>' % sem)
        for si, s in enumerate(g["subs"]):
            units = s["sems"][sem - 1]
            out.append('<h3 style="margin:20px 0 2px;font-size:18px;color:%s">%s <span style="font-size:12px;color:#7A849E">%d단원</span></h3>'
                       % (s["col"], E(s["n"]), len(units)))
            out.append('<p style="margin:0 0 6px;font-size:12.5px;color:#7A849E">%s</p>' % E(s["tip"]))
            for ui, u in enumerate(units):
                out.append(unit_html(g, si, sem, ui, u))
    out.append(
        '<hr style="margin:28px 0 14px;border:0;border-top:1px solid #E3E8F4">'
        '<p style="font-size:13px;color:#4B5674;line-height:1.8">'
        '<b>삼둥올백</b>은 유치부터 고등까지 무료로 쓰는 학습 앱입니다. '
        '단원마다 교재·개념정리·문제 60문항이 준비되어 있고, 학습게임과 랭킹, 교육 뉴스와 대회 소식도 함께 볼 수 있어요.<br>'
        '<a href="%s" style="color:#2B5CE6;font-weight:800">앱 열기</a> · '
        '<a href="%s#/v/game" style="color:#2B5CE6;font-weight:800">학습게임</a> · '
        '<a href="%s#/v/library" style="color:#2B5CE6;font-weight:800">도서관 책</a></p>'
        '</div>' % (APP, APP, APP))
    return "".join(out)

def main():
    posts = []
    for g in GRADES:
        body = grade_html(g)
        fn = os.path.join(OUT, g["id"] + ".html")
        open(fn, "w", encoding="utf-8").write(body)
        title = "%s 전 과목 단원 교재·개념정리 총정리 (%d개 단원)" % (g["full"], sum(len(s["sems"][0]) + len(s["sems"][1]) for s in g["subs"]))
        labels = ["개념정리", "교재", {"kids": "유치", "elem": "초등", "mid": "중등", "high": "고등"}[g["course"]]]
        posts.append({"gid": g["id"], "title": title, "labels": labels, "file": fn, "size": len(body)})
    # 목차 글
    idx = ['<div style="font-family:Pretendard,sans-serif;max-width:760px;margin:0 auto;color:#17203A">'
           '<p style="font-size:15px;line-height:1.8">삼둥올백의 <b>전 학년 · 전 과목 · 전 단원</b> 교재와 개념정리를 모은 목차입니다. '
           '학년을 누르면 그 학년의 모든 단원(1·2학기)이 한 글에 나옵니다.</p><ul style="font-size:15px;line-height:2">']
    for p in posts:
        idx.append('<li><a href="%s" style="color:#2B5CE6">%s</a></li>' % (APP, E(p["title"])))
    idx.append('</ul><p style="font-size:13px;color:#7A849E">※ 모든 단원은 앱에서 교재 1장 · 개념정리 1장 · 문제 20×3(기본·유형·심화)로 열립니다.</p></div>')
    open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write("".join(idx))
    posts.append({"gid": "index", "title": "삼둥올백 전 학년 단원 지도 — 유치부터 고3까지 교재·개념정리 목차",
                  "labels": ["개념정리", "교재"], "file": os.path.join(OUT, "index.html"), "size": 0})
    json.dump(posts, open(os.path.join(OUT, "posts.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote", len(posts), "posts to", OUT)
    for p in posts:
        print(" ", p["gid"], p["size"], p["title"][:50])

if __name__ == "__main__":
    main()
