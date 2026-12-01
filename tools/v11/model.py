# -*- coding: utf-8 -*-
"""삼둥올백 v11 교육과정 데이터 모델 — 학년 > 과목 > 학기 > 단원 > 개념"""

def C(s):
    """'개념명|설명|예시' → [name, desc, example]"""
    p = [x.strip() for x in s.split("|")]
    while len(p) < 3:
        p.append("")
    return p[:3]

def U(t, k, cs, m=None, tip=""):
    return {"t": t, "k": k, "c": [C(c) if isinstance(c, str) else c for c in cs], "m": m, "tip": tip}

def S(n, ic, col, bg, tip, sems):
    return {"n": n, "ic": ic, "col": col, "bg": bg, "tip": tip, "sems": sems}

def G(id, course, name, full, subs):
    return {"id": id, "course": course, "name": name, "full": full, "subs": subs}
