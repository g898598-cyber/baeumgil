# -*- coding: utf-8 -*-
"""삼둥올백 영어 문제은행 전수 검증.

  cd tools/english && python3 verify.py

문항 형식·정답 위치·보기 중복·해설 유무·지문 연결·단어 IPA를 모두 검사한다.
"""
import json
import re
import sys

PATH = "assets/js/v11/engbank.js"
CJK = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]")
def _h(*hs):
    """16진수로 적어 둔 낱말을 되살린다. 공개 저장소에 아이들 이름을 글자 그대로 남기지 않기 위함이다."""
    return [bytes.fromhex(h).decode("utf-8") for h in hs]

FORBIDDEN = _h("ec84a4ec9ca8", "eab980ec84a4", "eab980ec9ca8", "eab980eab2b0")


def load():
    s = open("../..//" + PATH, encoding="utf-8").read()
    s = s[s.index("window.ENGBANK=") + len("window.ENGBANK="):]
    s = s.strip().rstrip(";")
    return json.loads(s)


def main():
    B = load()
    errs = []
    warns = []
    grades = {g["id"] for g in B["grades"]}

    # 개념장
    for nid, n in B["notes"].items():
        if n["g"] not in grades:
            errs.append("개념장 %s: 알 수 없는 학년 %s" % (nid, n["g"]))
        if not n.get("rows") or len(n["rows"]) < 8:
            errs.append("개념장 %s: 행이 너무 적음" % nid)
        for r in n["rows"]:
            if len(r) != 4:
                errs.append("개념장 %s: 열 개수 %d" % (nid, len(r)))
            for cell in r:
                if not str(cell).strip():
                    errs.append("개념장 %s: 빈 칸" % nid)
        if CJK.search(json.dumps(n, ensure_ascii=False)):
            errs.append("개념장 %s: 한자 포함" % nid)

    # 지문
    for pid, p in B["passages"].items():
        if p["g"] not in grades:
            errs.append("지문 %s: 알 수 없는 학년" % pid)
        if len(p["lines"]) < 6:
            errs.append("지문 %s: 문장이 너무 적음" % pid)
        if not p.get("ko"):
            errs.append("지문 %s: 해석 없음" % pid)
        for w, ko in p["vocab"]:
            if not re.match(r"^[a-zA-Z][a-zA-Z \-']*$", w):
                errs.append("지문 %s: 이상한 어휘 %s" % (pid, w))
            if not ko:
                errs.append("지문 %s: %s 뜻 없음" % (pid, w))
        for level in ("chk", "type", "deep"):
            qs = p["q"].get(level) or []
            if len(qs) < 2:
                errs.append("지문 %s/%s: 문항 부족" % (pid, level))
            for q in qs:
                if len(q["ch"]) != 4:
                    errs.append("지문 %s/%s: 보기 4개 아님 (%d)" % (pid, level, len(q["ch"])))
                if len(set(q["ch"])) != len(q["ch"]):
                    errs.append("지문 %s/%s: 보기 중복 %s" % (pid, level, q["q"][:30]))
                if not (0 <= q["a"] < len(q["ch"])):
                    errs.append("지문 %s/%s: 정답 위치 오류" % (pid, level))
                if not q.get("sol"):
                    errs.append("지문 %s/%s: 해설 없음" % (pid, level))
        if CJK.search(json.dumps(p, ensure_ascii=False)):
            errs.append("지문 %s: 한자 포함" % pid)

    # 문제 세트
    total = 0
    for key, st in B["sets"].items():
        area, gid, kind = key.split(":")
        if gid not in grades:
            errs.append("세트 %s: 알 수 없는 학년" % key)
        n = st["n"]
        total += n
        if n != len(st["items"]):
            errs.append("세트 %s: n(%d) != 문항 수(%d)" % (key, n, len(st["items"])))
        if n < 6:
            errs.append("세트 %s: 문항이 너무 적음 (%d)" % (key, n))
        seen = set()
        for it in st["items"]:
            q = it["q"]
            if not q or not q.strip():
                errs.append("세트 %s: 빈 문제" % key)
            sig = (q, tuple(ch for ch in it["ch"]))
            if sig in seen:
                errs.append("세트 %s: 문제·보기 완전 중복 %s" % (key, q[:40]))
            seen.add(sig)
            ch = it["ch"]
            if not (3 <= len(ch) <= 5):
                errs.append("세트 %s: 보기 개수 %d (%s)" % (key, len(ch), q[:30]))
            if len(set(ch)) != len(ch):
                errs.append("세트 %s: 보기 중복 (%s)" % (key, q[:40]))
            if not (0 <= it["a"] < len(ch)):
                errs.append("세트 %s: 정답 위치 오류 (%s)" % (key, q[:40]))
            if not it.get("sol"):
                errs.append("세트 %s: 해설 없음 (%s)" % (key, q[:40]))
            for c in ch:
                if not str(c).strip():
                    errs.append("세트 %s: 빈 보기" % key)
            if it.get("pid") and it["pid"] not in B["passages"]:
                errs.append("세트 %s: 없는 지문 %s" % (key, it["pid"]))
            if area == "read" and not it.get("pid"):
                errs.append("세트 %s: 지문 연결 없음" % key)
            if CJK.search(q):
                errs.append("세트 %s: 문제에 한자 (%s)" % (key, q[:30]))
            if len(q) > 700:
                warns.append("세트 %s: 문제가 김 (%d자)" % (key, len(q)))
            # 빈칸 문항은 빈칸 표시가 있어야 한다
            if "빈칸" in q and "________" not in q and "___" not in q:
                warns.append("세트 %s: 빈칸 표시 없음 (%s)" % (key, q[:40]))

    # 단어
    for gid, arr in B["words"].items():
        if gid not in grades:
            errs.append("단어 %s: 알 수 없는 학년" % gid)
        words = [x["w"] for x in arr]
        if len(set(words)) != len(words):
            dup = [w for w in set(words) if words.count(w) > 1]
            errs.append("단어 %s: 중복 %s" % (gid, dup))
        for x in arr:
            if not x["ipa"]:
                errs.append("단어 %s: %s IPA 없음" % (gid, x["w"]))
            if not x["ko"] or not x["ex"] or not x["exk"]:
                errs.append("단어 %s: %s 예문/뜻 없음" % (gid, x["w"]))
            if CJK.search(x["ko"] + x["exk"]):
                errs.append("단어 %s: %s 한자" % (gid, x["w"]))

    text = json.dumps(B, ensure_ascii=False)
    for bad in FORBIDDEN:
        if bad in text:
            errs.append("아이들 본명 발견: %s" % bad)

    print("문항 %d · 세트 %d · 개념장 %d · 지문 %d · 단어 %d" % (
        total, len(B["sets"]), len(B["notes"]), len(B["passages"]),
        sum(len(v) for v in B["words"].values())))
    if warns:
        print("\n[확인 권장] %d건" % len(warns))
        for w in warns[:20]:
            print(" -", w)
    if errs:
        print("\n[오류] %d건" % len(errs))
        for e in errs[:60]:
            print(" -", e)
        sys.exit(1)
    print("\n검증 통과: 오류 0건")


if __name__ == "__main__":
    main()
