# -*- coding: utf-8 -*-
"""삼둥올백 국어·사회·과학 문제은행 — 자료 표기 도우미.

단원 하나는 이렇게 적습니다.

    U("sci-e6-1", "e6", "빛과 렌즈", "빛이 나아가는 길과 렌즈가 만드는 상",
      "초6 · 과학 1단원", "볼록 렌즈|오목 렌즈|실제 상",
      "볼록 렌즈는 빛을 모아 상하좌우가 바뀐 실제 상을 만들고, 오목 렌즈는 빛을 퍼뜨려 바로 선 허상을 만든다.",
      ("compare", ["볼록 렌즈#빛을 모은다#상하좌우가 바뀐 실제 상",
                   "오목 렌즈#빛을 퍼뜨린다#바로 선 허상"]),
      facts=[F("볼록 렌즈", "가운데가 가장자리보다 두꺼워 빛을 모으는 렌즈",
               "평행한 빛을 한 점에 모은다|상하좌우가 바뀐 실제 상을 만든다",
               "돋보기로 글자를 크게 보는 것", "빛을 퍼뜨려 상을 작게 만든다"), ...],
      deep=[D("볼록 렌즈로 만든 상이 오목 렌즈로 만든 상과 다른 점은?",
              "상하좌우가 바뀐 실제 상이다|항상 바로 선 허상이다|물체보다 항상 작다|거울에 비친 상과 같다",
              "볼록 렌즈는 빛을 모아 상하좌우가 바뀐 실제 상을 만들고, 오목 렌즈는 바로 선 허상을 만듭니다."), ...])
"""


def S(s):
    """'|'로 나눈 짧은 목록."""
    return [x.strip() for x in str(s).split("|") if x.strip()]


def H(s):
    """'#'로 나눈 도해 칸."""
    return [x.strip() for x in str(s).split("#")]


def F(t, d, k, ex, w):
    """핵심 개념 하나 — 이름, 뜻, 꼭 외울 두 문장, 예, 자주 하는 틀린 생각."""
    ks = S(k)
    if len(ks) < 2:
        raise ValueError("개념 '%s': 핵심 문장이 2개 필요합니다." % t)
    return {"t": t, "d": d, "k": ks, "ex": ex, "w": w}


def D(q, ch, sol):
    """손으로 쓴 심화 문항. 첫 번째 보기가 정답(생성할 때 섞습니다)."""
    cs = S(ch)
    if len(cs) != 4:
        raise ValueError("심화 문항 보기는 4개여야 합니다: %s" % q[:20])
    return {"q": q, "ch": cs, "a": 0, "sol": sol}


def U(id, g, t, sub, kick, keys, tip, chart, facts, deep):
    for f in facts:
        for key in ("t", "d", "ex", "w"):
            if not f.get(key):
                raise ValueError("단원 %s: 개념 '%s'의 %s 칸이 비었습니다." % (id, f.get("t"), key))
    if len(deep) < 4:
        raise ValueError("단원 %s: 심화 문항이 4개 이상 필요합니다." % id)
    return {
        "id": id, "g": g, "t": t, "sub": sub, "kick": kick,
        "keys": S(keys), "tip": tip,
        "chart": {"type": chart[0], "rows": [H(x) for x in chart[1]]},
        "facts": facts, "deep": deep,
    }


def P(id, g, t, kind, struct, paras, vocab, q):
    """국어 독해 예문. paras: (기능, 문단) · vocab: (단어, 뜻) · q: {chk/type/deep: [D...]}"""
    if not q.get("chk") or not q.get("type") or not q.get("deep"):
        raise ValueError("지문 %s: 세 단계 문제가 모두 필요합니다." % id)
    return {
        "id": id, "g": g, "t": t, "kind": kind, "struct": struct,
        "paras": [{"f": a, "s": b} for a, b in paras],
        "vocab": [{"w": a, "m": b} for a, b in vocab],
        "q": q,
    }
