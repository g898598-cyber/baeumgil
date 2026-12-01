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

CSS = """<style>
.sol{max-width:760px;margin:0 auto;color:#17203A;font-family:Pretendard,'Apple SD Gothic Neo',sans-serif}
.sol .uh{font-size:17px;margin:22px 0 2px}
.sol .uk{color:#4B5674;font-size:13px;margin:0 0 4px}
.sol .ic{background:#fff;border:1px solid #E3E8F4;border-radius:14px;margin:8px 0;overflow:hidden}
.sol .ih{padding:9px 12px;display:flex;align-items:center;gap:8px}
.sol .no{width:24px;height:24px;border-radius:50%;color:#fff;font-size:12px;font-weight:900;display:inline-block;text-align:center;line-height:24px}
.sol .ih b{font-size:15px;color:#1B2440}
.sol .row{display:flex;gap:6px;padding:9px 12px 4px;flex-wrap:wrap}
.sol .b{flex:1;min-width:150px;background:#FAFBFE;border:1px solid #E8EDF8;border-radius:9px;padding:7px 9px}
.sol .lb{font-size:10px;font-weight:800}
.sol .tx{font-size:12.5px;line-height:1.6;color:#2A3350}
.sol .kw span{font-size:10px;font-weight:800;background:#fff;border-radius:99px;padding:1px 7px;margin:0 3px 3px 0;display:inline-block}
.sol .eg{margin:0 12px}
.sol .eg .b{background:#F4F9FF;border-color:#D8E6FB;color:#1E3A66;font-size:12px;line-height:1.6}
.sol .tip{margin:5px 12px 10px;font-size:11px;color:#6B520E;background:#FFFBEE;border-left:3px solid #F2C94C;padding:5px 8px}
.sol .go{color:#2B5CE6;font-weight:800;font-size:12.5px}
.sol .c1 .ih{background:#EAF2FF}.sol .c1 .no{background:#3B6FE8}.sol .c1 .lb,.sol .c1 .kw span{color:#3B6FE8}.sol .c1 .kw span{border:1px solid #3B6FE8}
.sol .c2 .ih{background:#E6F7F0}.sol .c2 .no{background:#12A07F}.sol .c2 .lb,.sol .c2 .kw span{color:#12A07F}.sol .c2 .kw span{border:1px solid #12A07F}
.sol .c3 .ih{background:#FFF1E6}.sol .c3 .no{background:#D9642A}.sol .c3 .lb,.sol .c3 .kw span{color:#D9642A}.sol .c3 .kw span{border:1px solid #D9642A}
.sol .c4 .ih{background:#F3ECFF}.sol .c4 .no{background:#8A5CE8}.sol .c4 .lb,.sol .c4 .kw span{color:#8A5CE8}.sol .c4 .kw span{border:1px solid #8A5CE8}
.sol .c5 .ih{background:#FFECF2}.sol .c5 .no{background:#D34D7A}.sol .c5 .lb,.sol .c5 .kw span{color:#D34D7A}.sol .c5 .kw span{border:1px solid #D34D7A}
.sol mark{background:linear-gradient(transparent 45%,#FFE27A 45%);font-weight:800}
</style>"""
STOP = set("그리고 또는 때문에 그래서 하지만 것을 것이 수 있다 한다 합니다 입니다 하는 되는 위해 대한 있는 없는 처럼 보다 때 및 등 이 가 은 는 을 를 의 에 와 과 로 으로 한 된".split())

def keywords(text, extra):
    out = []
    for w in (extra + " " + text).replace(",", " ").replace(".", " ").split():
        w = "".join(ch for ch in w if ch.isalnum())
        if len(w) > 1 and w not in STOP and w not in out:
            out.append(w)
    return out[:4]

def unit_html(g, si, sem, ui, u):
    uid = "%s-%d-%d-%d" % (g["id"], si, sem - 1, ui)
    link = APP + "#/v/unit/" + uid + "/note"
    cards = []
    for i, c in enumerate(u["c"]):
        name, desc, ex = c[0], c[1] or c[0], c[2] or ""
        kws = keywords(desc, name)
        role = E(desc)
        for k in kws[:2]:
            role = role.replace(E(k), '<mark>%s</mark>' % E(k), 1)
        tip = "이 단원의 중심 개념이에요. 뜻과 예를 함께 외우세요." if i == 0 else "뜻만 외우면 문제에서 헷갈립니다. 예를 하나 꼭 붙여 두세요."
        cards.append(
            '<section class="ic c%d"><div class="ih"><span class="no">%d</span><b>%s</b></div>'
            '<div class="row"><div class="b"><div class="lb">▍뜻</div><div class="tx">%s</div></div>'
            '<div class="b"><div class="lb">▍핵심 낱말</div><div class="kw">%s</div></div></div>'
            '%s<div class="tip">★ %s</div></section>'
            % (i % 5 + 1, i + 1, E(name), role,
               "".join('<span>%s</span>' % E(k) for k in kws),
               ('<div class="eg"><div class="b"><b>▍예</b> %s</div></div>' % E(ex)) if ex else "", tip))
    return ('<h3 class="uh">%d. %s</h3><p class="uk">%s</p>%s'
            '<p style="margin:2px 0 16px"><a class="go" href="%s">▶ 앱에서 이 단원 개념정리·교재·문제 20×3 보기</a></p>'
            % (ui + 1, E(u["t"]), E(u["k"]), "".join(cards), link))

def grade_html(g):
    n_units = sum(len(s["sems"][0]) + len(s["sems"][1]) for s in g["subs"])
    out = []
    out.append(CSS)
    out.append(
        '<div class="sol">'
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
        title = "%s 전 과목 개념정리 인포그래픽 한 장 (%d단원)" % (g["full"], sum(len(s["sems"][0]) + len(s["sems"][1]) for s in g["subs"]))
        labels = ["개념정리", "교재", {"kids": "유치", "elem": "초등", "mid": "중등", "high": "고등"}[g["course"]]]
        posts.append({"gid": g["id"], "title": title, "labels": labels, "file": fn, "size": len(body)})
    # 목차 글
    idx = ['<div style="font-family:Pretendard,sans-serif;max-width:760px;margin:0 auto;color:#17203A">'
           '<p style="font-size:15px;line-height:1.8">삼둥올백의 <b>전 학년 · 전 과목 · 전 단원</b> 교재와 개념정리를 모은 목차입니다. '
           '학년을 누르면 그 학년의 모든 단원(1·2학기)이 <b>인포그래픽 개념정리 카드</b>로 한 글에 나옵니다.</p><ul style="font-size:15px;line-height:2">']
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
