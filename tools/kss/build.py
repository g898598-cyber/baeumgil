# -*- coding: utf-8 -*-
"""삼둥올백 국어·사회·과학 문제은행 생성기 → assets/js/v11/ksbank.js

  cd tools/kss && python3 build.py
"""
import json
import os

import gen
import kor_a
import kor_b
import kor_c
import soc_a
import soc_b
import soc_c
import sci_a
import sci_b
import sci_c

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "js", "v11", "ksbank.js")

GRADES = [
    {"id": "elem", "n": "초등 기초", "sub": "초1~4 한 번에"},
    {"id": "e5", "n": "초5", "sub": "초등 5학년"},
    {"id": "e6", "n": "초6", "sub": "초등 6학년"},
    {"id": "m1", "n": "중1", "sub": "중학 1학년"},
    {"id": "m2", "n": "중2", "sub": "중학 2학년"},
    {"id": "m3", "n": "중3", "sub": "중학 3학년"},
    {"id": "h1", "n": "고1", "sub": "고등 1학년"},
    {"id": "h2", "n": "고2", "sub": "고등 2학년"},
    {"id": "h3", "n": "고3", "sub": "고등 3학년"},
]

KINDS = [
    {"k": "chk", "n": "1단계 개념체크", "d": "개념을 정확히 알고 있는지 확인"},
    {"k": "type", "n": "2단계 유형", "d": "학교 시험에 나오는 유형으로 연습"},
    {"k": "deep", "n": "3단계 심화", "d": "비교하고 적용하는 생각이 필요한 문항"},
]

SUBJECTS = [
    {"id": "kor", "n": "국어", "ic": "📖", "d": "개념장 · 독해 예문 · 3단계 문제"},
    {"id": "soc", "n": "사회", "ic": "🌏", "d": "개념장 · 3단계 문제"},
    {"id": "sci", "n": "과학", "ic": "🔬", "d": "개념장 · 3단계 문제"},
]


def j(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def main():
    units = {}
    passages = {}
    for mod in (kor_a, kor_b, kor_c):
        for u in mod.UNITS:
            units[u["id"]] = u
        for p in getattr(mod, "PASSAGES", []):
            passages[p["id"]] = p
    units_list = list(units.values())
    paths = {"kor": [], "soc": [], "sci": []}
    for u in units_list:
        paths[u["id"].split("-")[0]].append(u)
    for mod in (soc_a, soc_b, soc_c):
        for u in mod.UNITS:
            units[u["id"]] = u
            paths["soc"].append(u)
    for mod in (sci_a, sci_b, sci_c):
        for u in mod.UNITS:
            units[u["id"]] = u
            paths["sci"].append(u)

    sets = {}
    for subject, us in paths.items():
        sets.update(gen.build_sets(subject, us))

    bank = {
        "v": "2026-12-05",
        "grades": GRADES,
        "kinds": KINDS,
        "subjects": SUBJECTS,
        "units": units,
        "sets": sets,
        "passages": passages,
    }
    js = ("/* 삼둥올백 국어·사회·과학 문제은행 · 개념장 · 독해 예문 — tools/kss/build.py 로 생성 (2026-12-05) */\n"
          "window.KSBANK=" + j(bank) + ";\n")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    total = sum(s["n"] for s in sets.values())
    print("생성:", OUT)
    print("단원 %d · 개념 %d · 세트 %d · 문항 %d · 지문 %d" % (
        len(units), sum(len(u["facts"]) for u in units.values()), len(sets), total, len(passages)))


if __name__ == "__main__":
    main()
