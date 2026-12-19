# -*- coding: utf-8 -*-
"""삼둥올백 국어·사회·과학 문제은행 전수 검증.

  cd tools/kss && python3 verify.py
"""
import json
import re
import sys

PATH = "assets/js/v11/ksbank.js"
CJK = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]")
def _h(*hs):
    """16진수로 적어 둔 낱말을 되살린다. 공개 저장소에 아이들 이름을 글자 그대로 남기지 않기 위함이다."""
    return [bytes.fromhex(h).decode("utf-8") for h in hs]

FORBIDDEN = _h(
    "ec84a4ec9ca8", "eab980ec84a4", "eab980ec9ca8", "eab980eab2b0",
    "ec84a420ed9599ec839d", "ec9ca820ed9599ec839d", "eab2b020ed9599ec839d",
    "ec9ab0eba6ac20ec84a4", "ec9ab0eba6ac20ec9ca8", "ec9ab0eba6ac20eab2b0",
)
# ‘시설이·운율이·환율이·연결이’ 같은 보통 낱말은 이름이 아니므로 앞에 글자가 붙은 경우는 빼고 본다.
NAME_RE = re.compile(r"(?<![가-힣])(" + "|".join(_h("ec84a4", "ec9ca8", "eab2b0")) + r")(이|아|야|네|이는)(?![가-힣])")
GRADES = ["elem", "e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"]
CHART_TYPES = {"compare", "flow", "cycle", "tree", "layers", "timeline", "table"}


def load():
    s = open("../../" + PATH, encoding="utf-8").read()
    s = s[s.index("window.KSBANK=") + len("window.KSBANK="):].strip().rstrip(";")
    return json.loads(s)


def main():
    B = load()
    errs, warns = [], []
    grades = [g["id"] for g in B["grades"]]

    # ---------------- 단원·개념장
    for uid, u in B["units"].items():
        if u["g"] not in grades:
            errs.append("단원 %s: 알 수 없는 학년 %s" % (uid, u["g"]))
        if u["chart"]["type"] not in CHART_TYPES:
            errs.append("단원 %s: 도해 종류 %s" % (uid, u["chart"]["type"]))
        if len(u["chart"]["rows"]) < 2:
            errs.append("단원 %s: 도해 칸이 부족" % uid)
        for row in u["chart"]["rows"]:
            if not row or not any(x.strip() for x in row):
                errs.append("단원 %s: 도해 빈 줄" % uid)
        if len(u["facts"]) < 8:
            errs.append("단원 %s: 개념이 %d개(8개 이상 필요)" % (uid, len(u["facts"])))
        if not u["tip"] or len(u["tip"]) < 20:
            errs.append("단원 %s: 헷갈리는 1%%가 부족" % uid)
        if len(u["deep"]) < 4:
            errs.append("단원 %s: 심화 문항 부족" % uid)
        terms = [f["t"] for f in u["facts"]]
        if len(set(terms)) != len(terms):
            errs.append("단원 %s: 개념 이름 중복" % uid)
        for f in u["facts"]:
            for k in ("t", "d", "ex", "w"):
                if not str(f.get(k, "")).strip():
                    errs.append("단원 %s: 개념 '%s' %s 비었음" % (uid, f.get("t"), k))
            if len(f["k"]) < 2:
                errs.append("단원 %s: '%s' 핵심 문장 부족" % (uid, f["t"]))
            if f["w"] == f["d"]:
                errs.append("단원 %s: '%s' 틀린 생각이 뜻과 같음" % (uid, f["t"]))

    # ---------------- 세트
    total = 0
    for key, st in B["sets"].items():
        sub, gid, kind = key.split(":")
        if gid not in grades:
            errs.append("세트 %s: 알 수 없는 학년" % key)
        n = st["n"]
        total += n
        if n != len(st["items"]):
            errs.append("세트 %s: n(%d) != 문항(%d)" % (key, n, len(st["items"])))
        if not (15 <= n <= 20):
            errs.append("세트 %s: 문항이 %d개(15~20개 필요)" % (key, n))
        seen = set()
        for it in st["items"]:
            q, ch, a = it["q"], it["ch"], it["a"]
            if not q or not q.strip():
                errs.append("세트 %s: 빈 문제" % key)
            sig = (q, tuple(ch))
            if sig in seen:
                errs.append("세트 %s: 문제·보기 완전 중복 %s" % (key, q[:40]))
            seen.add(sig)
            if not (4 <= len(ch) <= 5):
                errs.append("세트 %s: 보기 %d개 (%s)" % (key, len(ch), q[:30]))
            if len(set(ch)) != len(ch):
                errs.append("세트 %s: 보기 중복 (%s)" % (key, q[:40]))
            if not (0 <= a < len(ch)):
                errs.append("세트 %s: 정답 위치 오류 (%s)" % (key, q[:40]))
            if not it.get("sol") or len(it["sol"]) < 10:
                errs.append("세트 %s: 해설 부족 (%s)" % (key, q[:40]))
            if not it.get("sk") or not it.get("con") or not it.get("u"):
                errs.append("세트 %s: 유형 표시 없음 (%s)" % (key, q[:40]))
            if it["u"] not in B["units"]:
                errs.append("세트 %s: 없는 단원 %s" % (key, it["u"]))
            for c in ch:
                if not str(c).strip():
                    errs.append("세트 %s: 빈 보기" % key)
                if "\n" in str(c):
                    errs.append("세트 %s: 보기에 줄바꿈 (%s)" % (key, q[:30]))
                if "|" in str(c) or "#" in str(c):
                    errs.append("세트 %s: 보기에 구분 기호 (%s)" % (key, q[:30]))
        # 학년별로 두 단원이 모두 나오는지
        us = set(it["u"] for it in st["items"])
        units_of_grade = [x for x in B["units"].values() if x["g"] == gid and x["id"].split("-")[0] == sub]
        if len(us) < min(2, len(units_of_grade)):
            warns.append("세트 %s: 단원이 %d개만 포함" % (key, len(us)))

    # ---------------- 학년·과목 빠짐 확인
    for sub in ("kor", "soc", "sci"):
        for g in grades:
            for kind in ("chk", "type", "deep"):
                if "%s:%s:%s" % (sub, g, kind) not in B["sets"]:
                    errs.append("세트 빠짐: %s/%s/%s" % (sub, g, kind))
            if not [u for u in B["units"].values() if u["g"] == g and u["id"].split("-")[0] == sub]:
                errs.append("단원 빠짐: %s/%s" % (sub, g))
    for g in grades:
        if not [p for p in B["passages"].values() if p["g"] == g]:
            errs.append("국어 지문 빠짐: %s" % g)

    # ---------------- 국어 지문
    for pid, p in B["passages"].items():
        if p["g"] not in grades:
            errs.append("지문 %s: 알 수 없는 학년" % pid)
        if len(p["paras"]) < 3:
            errs.append("지문 %s: 문단이 부족" % pid)
        if len(p["vocab"]) < 3:
            errs.append("지문 %s: 핵심 어휘 부족" % pid)
        for v in p["vocab"]:
            if not v["w"] or not v["m"]:
                errs.append("지문 %s: 어휘 빈칸" % pid)
        for kind in ("chk", "type", "deep"):
            qs = p["q"].get(kind) or []
            if len(qs) < 2:
                errs.append("지문 %s/%s: 문항 부족" % (pid, kind))
            for q in qs:
                if len(q["ch"]) != 4:
                    errs.append("지문 %s/%s: 보기 4개 아님" % (pid, kind))
                if len(set(q["ch"])) != len(q["ch"]):
                    errs.append("지문 %s/%s: 보기 중복" % (pid, kind))
                if not (0 <= q["a"] < 4):
                    errs.append("지문 %s/%s: 정답 위치 오류" % (pid, kind))
                if not q.get("sol"):
                    errs.append("지문 %s/%s: 해설 없음" % (pid, kind))
        if not p.get("struct"):
            errs.append("지문 %s: 구조 분석 없음" % pid)

    # ---------------- 금지어·한자
    text = json.dumps(B, ensure_ascii=False)
    for bad in FORBIDDEN:
        if bad in text:
            errs.append("아이들 본명으로 보이는 표현: %s" % bad)
    for m in NAME_RE.finditer(text):
        errs.append("아이들 이름으로 보이는 낱말: %s" % m.group(0))
    for m in CJK.findall(text):
        errs.append("한자 발견: %s" % m)
        break
    for bad in ("지피티", "GPT", "ChatGPT", "문항수", "N개 과정", "프롬프트"):
        if bad in text:
            errs.append("내부 제작 지침 표현: %s" % bad)

    # ---------------- 통계
    per = {}
    for key, st in B["sets"].items():
        per[st["subject"]] = per.get(st["subject"], 0) + st["n"]
    print("문항 %d · 세트 %d · 단원 %d · 개념 %d · 지문 %d" % (
        total, len(B["sets"]), len(B["units"]),
        sum(len(u["facts"]) for u in B["units"].values()), len(B["passages"])))
    print("과목별:", ", ".join("%s %d" % (k, v) for k, v in sorted(per.items())))
    if warns:
        print("\n[확인 권장] %d건" % len(warns))
        for w in warns[:10]:
            print(" -", w)
    if errs:
        print("\n[오류] %d건" % len(errs))
        for e in errs[:60]:
            print(" -", e)
        sys.exit(1)
    print("\n검증 통과: 오류 0건")


if __name__ == "__main__":
    main()
