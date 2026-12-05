# -*- coding: utf-8 -*-
"""삼둥올백 국어·사회·과학 — 단원 자료에서 3단계 문제 세트를 만듭니다.

문제는 모두 자료(개념·뜻·핵심 문장·예·틀린 생각)에서 바로 만들어지므로
정답과 해설이 자료와 어긋날 수 없습니다. 심화 문항은 손으로 쓴 것을 그대로 씁니다.
"""
import random

CIR = ["①", "②", "③", "④", "⑤"]


def _shuffle(ch, seed):
    ch = list(ch)
    random.Random(seed).shuffle(ch)
    return ch


def _batchim(s):
    """마지막 글자에 받침이 있는지."""
    t = str(s).strip().strip("’'\"”")
    if not t:
        return False
    c = t[-1]
    if "가" <= c <= "힣":
        return (ord(c) - 0xAC00) % 28 != 0
    return False


def josa(word, yes, no):
    return yes if _batchim(word) else no


def _mk(q, ch, ans, sol, u, f, seed):
    """보기를 섞고 정답 위치를 다시 계산합니다."""
    if len(set(ch)) != len(ch):
        raise ValueError("보기 중복: %s / %s" % (q[:30], ch))
    sol = str(sol).strip()
    if not sol.endswith((".", "?", "!")):
        sol += "."
    right = ch[ans]
    ch2 = _shuffle(ch, seed)
    return {"q": q, "ch": ch2, "a": ch2.index(right), "sol": sol,
            "sk": u["t"], "con": f["t"], "u": u["id"]}


def _others(pool, f, n=3, step=1):
    """같은 학년의 다른 개념 이름을 고릅니다(결정적)."""
    idx = pool.index(f)
    out = []
    k = idx + step
    guard = 0
    while len(out) < n and guard < len(pool) * 3:
        cand = pool[k % len(pool)]
        k += step
        guard += 1
        if cand["t"] == f["t"] or cand in out:
            continue
        out.append(cand)
    return out


def formA(u, f, pool, seed):
    """뜻 → 개념."""
    ch = [f["t"]] + [o["t"] for o in _others(pool, f)]
    return _mk("다음 설명에 해당하는 개념은?\n" + f["d"], ch, 0,
               "‘%s’입니다. %s" % (f["t"], f["k"][0]), u, f, seed)


def formD(u, f, pool, seed):
    """예 → 개념."""
    ch = [f["t"]] + [o["t"] for o in _others(pool, f, step=2)]
    return _mk("다음에 해당하는 개념은?\n%s" % f["ex"], ch, 0,
               "‘%s’의 예입니다. %s" % (f["t"], f["k"][0]), u, f, seed)


def formC(u, f, pool, seed):
    """옳지 않은 설명 찾기 — 틀린 생각을 정답으로 씁니다."""
    ch = [f["k"][0], f["k"][1], "예: " + f["ex"], f["w"]]
    return _mk("‘%s’에 대한 설명으로 옳지 않은 것은?" % f["t"], ch, 3,
               "‘%s’%s %s입니다. %s. 따라서 ‘%s’%s 옳지 않습니다."
               % (f["t"], josa(f["t"], "은", "는"), f["d"], f["k"][0],
                  f["w"], josa(f["w"], "이", "가")), u, f, seed)


def formD2(u, f, pool, seed):
    """개념 → 예."""
    ch = [f["ex"]] + [o["ex"] for o in _others(pool, f, step=3)]
    return _mk("‘%s’에 해당하는 것으로 가장 알맞은 것은?" % f["t"], ch, 0,
               "정답은 %s입니다. %s의 예입니다. %s" % (f["ex"], f["t"], f["k"][0]), u, f, seed)


def formI(u, fa, fb, pool, seed):
    """(가)(나) 뜻을 개념에 짝짓기 — 같은 단원의 개념으로 헷갈리게 만든다."""
    same = [f["t"] for f in u["facts"] if f["t"] not in (fa["t"], fb["t"])]
    far = same + [o["t"] for o in pool if o["t"] not in (fa["t"], fb["t"]) and o["t"] not in same]
    if len(far) < 2:
        raise ValueError("짝짓기 문항에 쓸 개념이 부족합니다: %s" % u["id"])
    x, y = far[0], far[1]
    ch = [fa["t"] + " - " + fb["t"], fb["t"] + " - " + fa["t"],
          fa["t"] + " - " + x, y + " - " + fb["t"]]
    if len(set(ch)) != 4:
        ch = [fa["t"] + " - " + fb["t"], fb["t"] + " - " + fa["t"],
              x + " - " + fa["t"], y + " - " + fb["t"]]
    q = "다음 (가), (나)에 해당하는 개념을 바르게 짝지은 것은?\n(가) %s\n(나) %s" % (fa["d"], fb["d"])
    sol = "‘%s’입니다. (가)는 %s — %s, (나)는 %s — %s." % (
        ch[0], fa["t"], fa["k"][0], fb["t"], fb["k"][0])
    return _mk(q, ch, 0, sol, u, fa, seed)


def build_sets(subject, units):
    """subject: 'kor'|'soc'|'sci' · units: 그 과목 단원 목록."""
    grades = []
    for u in units:
        if u["g"] not in grades:
            grades.append(u["g"])
    sets = {}
    for g in grades:
        us = [u for u in units if u["g"] == g]
        pool = []
        for u in us:
            pool.extend(u["facts"])
        for kind in ("chk", "type", "deep"):
            items = []
            if kind == "chk":
                for u in us:
                    for i, f in enumerate(u["facts"]):
                        seed = "%s:%s:chk:%s:%d" % (subject, g, u["id"], i)
                        items.append(formA(u, f, pool, seed) if i % 2 == 0 else formD(u, f, pool, seed))
            elif kind == "type":
                for u in us:
                    for i, f in enumerate(u["facts"]):
                        seed = "%s:%s:type:%s:%d" % (subject, g, u["id"], i)
                        items.append(formC(u, f, pool, seed) if i % 2 == 0 else formD2(u, f, pool, seed))
            else:
                for u in us:
                    for i, d in enumerate(u["deep"]):
                        seed = "%s:%s:deep:%s:d%d" % (subject, g, u["id"], i)
                        items.append(_mk(d["q"], d["ch"], d["a"], d["sol"], u, u["facts"][0], seed))
                    for n in range(4):
                        a, b = u["facts"][n % len(u["facts"])], u["facts"][(n + 4) % len(u["facts"])]
                        if a["t"] == b["t"]:
                            continue
                        seed = "%s:%s:deep:%s:p%d" % (subject, g, u["id"], n)
                        items.append(formI(u, a, b, pool, seed))
            if len(items) < 15:
                raise ValueError("%s/%s/%s 문항이 %d개뿐입니다(15개 이상 필요)." % (subject, g, kind, len(items)))
            sets["%s:%s:%s" % (subject, g, kind)] = {
                "subject": subject, "g": g, "kind": kind, "n": len(items), "items": items,
            }
    return sets


def build_passage_sets(subject, passages):
    """국어 지문 문제를 학년별 세트로 묶습니다."""
    sets = {}
    grades = []
    for p in passages:
        if p["g"] not in grades:
            grades.append(p["g"])
    for g in grades:
        ps = [p for p in passages if p["g"] == g]
        for kind in ("chk", "type", "deep"):
            items = []
            for p in ps:
                for i, d in enumerate(p["q"][kind]):
                    seed = "%s:%s:%s:%s:%d" % (subject, g, p["id"], kind, i)
                    it = _mk(d["q"], d["ch"], d["a"], d["sol"], p, {"t": p["t"]}, seed)
                    it["pid"] = p["id"]
                    items.append(it)
            if not items:
                continue
            sets["%s:%s:%s" % (subject, g, kind)] = {
                "subject": subject, "g": g, "kind": kind, "n": len(items),
                "items": items, "pids": [p["id"] for p in ps],
            }
    return sets
