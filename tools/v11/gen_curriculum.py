# -*- coding: utf-8 -*-
"""삼둥올백 v11 교육과정 → assets/js/v11/curriculum.js 생성"""
import json, os, sys, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

MODULES = ["content_kids", "content_elem12", "content_elem34", "content_elem56",
           "content_mid12", "content_mid3_high1", "content_high23"]

GRADES = []
for name in MODULES:
    m = importlib.import_module(name)
    if hasattr(m, "GRADES"):
        GRADES += m.GRADES
    elif hasattr(m, "GRADE"):
        GRADES.append(m.GRADE)

def unit_obj(g, si, sem_i, ui, u):
    return {
        "id": "%s-%d-%d-%d" % (g["id"], si, sem_i, ui),
        "t": u["t"], "k": u["k"],
        "c": u["c"], "m": u["m"] or None, "tip": u.get("tip", ""),
        "gid": g["id"], "gn": g["full"], "sname": g["subs"][si]["n"],
        "sem": sem_i + 1, "no": ui + 1, "course": g["course"],
    }

out = []
for g in GRADES:
    subs = []
    for si, s in enumerate(g["subs"]):
        sems = []
        for sem_i, sem in enumerate(s["sems"]):
            sems.append([unit_obj(g, si, sem_i, ui, u) for ui, u in enumerate(sem)])
        subs.append({"n": s["n"], "ic": s["ic"], "col": s["col"], "bg": s["bg"], "tip": s["tip"], "sems": sems})
    out.append({"id": g["id"], "c": g["course"], "n": g["name"], "full": g["full"], "subs": subs})

# 반별(count) 카운트
units = sum(len(sem) for g in out for s in g["subs"] for sem in s["sems"])
js = "/* 삼둥올백 v11 교육과정 — %s 생성. 학년·과목·학기·단원·개념 */\nwindow.OLC=%s;\nwindow.OLC_META={grades:%d,subjects:%d,units:%d,concepts:%d};\n" % (
    "2026-12-02", json.dumps({"v": "2026-12-02", "grades": out}, ensure_ascii=False, separators=(",", ":")),
    len(out), sum(len(g["subs"]) for g in out), units,
    sum(len(u["c"]) for g in out for s in g["subs"] for sem in s["sems"] for u in sem))

dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "js", "v11", "curriculum.js")
dest = os.path.normpath(dest)
os.makedirs(os.path.dirname(dest), exist_ok=True)
open(dest, "w", encoding="utf-8").write(js)
print("wrote", dest, len(js), "bytes")
print("grades", len(out), "units", units)
for g in out:
    print(" ", g["id"], g["n"], sum(len(x) for s in g["subs"] for x in s["sems"]))
