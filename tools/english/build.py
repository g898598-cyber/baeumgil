# -*- coding: utf-8 -*-
"""삼둥올백 영어 문제은행 생성기 → apps/baeumgil/assets/js/v11/engbank.js

  cd tools/english && python3 build.py
"""
import json
import os
import random
import re

import eng_to_ipa as ipa

import gram
import themes
import notes_elem
import notes_mid
import notes_high
import read_elem
import read_e6
import read_m1
import read_m2
import read_m3
import read_high
import words_elem
import words_mid
import words_high

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "js", "v11", "engbank.js")

GRADES = [
    {"id": "pre", "n": "초등 기초", "stage": "elem", "tag": "문법 통합", "sub": "초1~4 한 번에"},
    {"id": "e5", "n": "초5", "stage": "elem", "tag": "초등 5학년", "sub": "문법·독해·단어"},
    {"id": "e6", "n": "초6", "stage": "elem", "tag": "초등 6학년", "sub": "문법·독해·단어"},
    {"id": "m1", "n": "중1", "stage": "mid", "tag": "중학 1학년", "sub": "문법·독해·단어"},
    {"id": "m2", "n": "중2", "stage": "mid", "tag": "중학 2학년", "sub": "문법·독해·단어"},
    {"id": "m3", "n": "중3", "stage": "mid", "tag": "중학 3학년", "sub": "문법·독해·단어"},
    {"id": "h1", "n": "고1", "stage": "high", "tag": "고등 1학년", "sub": "어법·독해·단어"},
    {"id": "h2", "n": "고2", "stage": "high", "tag": "고등 2학년", "sub": "어법·독해·단어"},
    {"id": "h3", "n": "고3", "stage": "high", "tag": "고등 3학년", "sub": "어법·독해·단어"},
    {"id": "su", "n": "수능영어", "stage": "su", "tag": "수능 대비", "sub": "어법·빈칸·주제·순서"},
]

KINDS = [
    {"k": "chk", "n": "개념체크", "d": "기본 개념을 확인하는 문항"},
    {"k": "type", "n": "유형", "d": "실제 문제 유형으로 연습하는 문항"},
    {"k": "deep", "n": "심화", "d": "생각이 필요한 심화 문항"},
]


def j(val):
    return json.dumps(val, ensure_ascii=False, separators=(",", ":"))


def ipa_of(word):
    try:
        s = ipa.convert(word)
    except Exception:
        return ""
    if "*" in s:
        s = s.split("*")[0]
    s = s.replace("_", " ").strip()
    return "/" + s + "/" if s else ""


def build_notes():
    out = {}
    for mod in (notes_elem, notes_mid, notes_high):
        for n in mod.NOTES:
            out[n["id"]] = n
    return out


def build_passages():
    out = {}
    for mod in (read_elem, read_e6, read_m1, read_m2, read_m3, read_high):
        for p in mod.PASSAGES:
            out[p["id"]] = p
    return out


def build_words():
    out = {}
    for gid, lst in words_elem.WORDS.items():
        out[gid] = lst
    for gid, lst in words_mid.WORDS.items():
        out[gid] = lst
    for gid, lst in words_high.WORDS.items():
        out[gid] = lst
    res = {}
    for gid, lst in out.items():
        arr = []
        for w, ko, ex, exko in lst:
            arr.append({"w": w, "ipa": ipa_of(w), "ko": ko, "ex": ex, "exk": exko})
        res[gid] = arr
    return res


def vocab_pool(passages):
    pool = []
    for p in passages:
        for w, ko in p["vocab"]:
            pool.append((p["g"], w, ko))
    return pool


ALL_PASSAGES = {}


def auto_items(p, level, passages, rng):
    """지문에서 계산으로 만드는 문항 (정답이 자료에서 바로 나온다)."""
    out = []
    voc = p["vocab"]
    if level == "chk":
        w, ko = voc[rng.randrange(len(voc))]
        wrongs = []
        others = [k for ww, k in voc if k != ko]
        rng.shuffle(others)
        for k in others:
            if k != ko and k not in wrongs:
                wrongs.append(k)
            if len(wrongs) == 3:
                break
        ch = [ko] + wrongs
        rng.shuffle(ch)
        out.append({"q": "밑줄 친 ‘%s’의 뜻으로 알맞은 것은?" % w, "ch": ch, "a": ch.index(ko),
                    "sol": "%s는 ‘%s’라는 뜻입니다." % (w, ko), "sk": "vocab", "pid": p["id"]})
    elif level == "type":
        pairs = [(w, ln) for w, _ in voc for ln in p["lines"] if re.search(r"\b%s\b" % re.escape(w), ln, re.I)]
        if not pairs:
            return out
        word, ln = rng.choice(pairs)
        blanked = re.sub(r"\b%s\b" % re.escape(word), "________", ln, count=1, flags=re.I)
        pool = sorted({w for q in passages for w, _ in q["vocab"]})
        wrongs = []
        rng.shuffle(pool)
        for w in pool:
            if w.lower() != word.lower() and w not in wrongs:
                wrongs.append(w)
            if len(wrongs) == 3:
                break
        ch = [word] + wrongs
        rng.shuffle(ch)
        out.append({"q": "빈칸에 들어갈 말로 알맞은 것은?\n" + blanked, "ch": ch, "a": ch.index(word),
                    "sol": "글의 흐름상 ‘%s’가 들어가야 합니다." % word, "sk": "blank", "pid": p["id"]})
    else:
        others = [q["tko"] for q in ALL_PASSAGES.values() if q["id"] != p["id"]]
        rng.shuffle(others)
        ch = [p["tko"]] + others[:3]
        rng.shuffle(ch)
        out.append({"q": "이 글의 제목으로 가장 알맞은 것은?", "ch": ch, "a": ch.index(p["tko"]),
                    "sol": "글 전체의 내용을 가장 잘 담은 제목은 ‘%s’입니다." % p["tko"], "sk": "title", "pid": p["id"]})
    return out


def build_read_sets(passages, seed=11):
    sets = {}
    by_g = {}
    for p in passages.values():
        by_g.setdefault(p["g"], []).append(p)
    for gid, ps in by_g.items():
        ps = sorted(ps, key=lambda x: x["id"])
        for level in ("chk", "type", "deep"):
            rng = random.Random("read-%s-%s" % (gid, level))
            items = []
            for p in ps:
                qs = list(p["q"][level])
                rng.shuffle(qs)
                for q in qs:
                    it = {"q": q["q"], "ch": q["ch"], "a": q["a"], "sol": q["sol"], "sk": q["sk"], "pid": p["id"]}
                    items.append(it)
                for it in auto_items(p, level, ps, rng):
                    items.append(it)
            sets["read:%s:%s" % (gid, level)] = {
                "area": "read", "g": gid, "kind": level, "n": len(items), "items": items,
                "pids": [p["id"] for p in ps],
            }
    return sets


def build_su_sets():
    """수능형: 빈칸 · 주제/요지 · 순서/무관/삽입 (테마 자료에서 계산)."""
    sets = {}
    T = themes.THEMES
    # 빈칸 오답 후보: 같은 품사의 다른 테마 단어
    by_pos = {}
    for t in T:
        for si, w, pos in t["blanks"]:
            by_pos.setdefault(pos, []).append(w)

    def theme_text(t, blank_at=None):
        lines = []
        for i, s in enumerate(t["sent"]):
            if blank_at is not None and i == blank_at[0]:
                s = re.sub(r"\b%s\b" % re.escape(blank_at[1]), "________", s, count=1)
            lines.append(s)
        return " ".join(lines)

    # 빈칸
    for level in ("chk", "type", "deep"):
        rng = random.Random("su-blank-%s" % level)
        items = []
        pool = [t for t in T]
        rng.shuffle(pool)
        for t in pool[:12]:
            si, w, pos = rng.choice(t["blanks"])
            if not re.search(r"\b%s\b" % re.escape(w), t["sent"][si]):
                si = next((i for i, x in enumerate(t["sent"]) if re.search(r"\b%s\b" % re.escape(w), x)), None)
                if si is None:
                    continue
            text = theme_text(t, (si, w))
            wrongs = [x for x in by_pos[pos] if x != w]
            rng.shuffle(wrongs)
            wrongs = list(dict.fromkeys(wrongs))
            if len(wrongs) < 3:
                extra = [x for k, arr in by_pos.items() if k != pos for x in arr if x != w]
                rng.shuffle(extra)
                for x in extra:
                    if x not in wrongs:
                        wrongs.append(x)
                    if len(wrongs) == 3:
                        break
            wrongs = wrongs[:3]
            ch = [w] + wrongs
            rng.shuffle(ch)
            items.append({"q": "다음 글의 빈칸에 들어갈 말로 가장 적절한 것은?\n\n" + text,
                          "ch": ch, "a": ch.index(w),
                          "sol": "글의 흐름상 ‘%s(%s)’가 들어가야 자연스럽습니다." % (w, t["topic"]),
                          "sk": "blank", "tid": t["id"]})
        sets["blank:su:%s" % level] = {"area": "blank", "g": "su", "kind": level, "n": len(items), "items": items}

    # 주제 / 요지 / 제목
    for level, key in (("chk", "topic"), ("type", "gist"), ("deep", "topic")):
        rng = random.Random("su-%s-%s" % (key, level))
        items = []
        pool = T[:]
        rng.shuffle(pool)
        for t in pool[:12]:
            ans = t["topic"] if key == "topic" else t["gist"]
            field = "topic" if key == "topic" else "gist"
            others = [x[field] for x in T if x["id"] != t["id"] and x[field] != ans]
            rng.shuffle(others)
            wrongs = list(dict.fromkeys(others))[:3]
            ch = [ans] + wrongs
            rng.shuffle(ch)
            q = "다음 글의 주제로 가장 적절한 것은?" if key == "topic" else "다음 글의 요지로 가장 적절한 것은?"
            items.append({"q": q + "\n\n" + theme_text(t), "ch": ch, "a": ch.index(ans),
                          "sol": "글 전체가 ‘%s’를 말하고 있습니다." % ans, "sk": key, "tid": t["id"]})
        sets["topic:su:%s" % level] = {"area": "topic", "g": "su", "kind": level, "n": len(items), "items": items}

    # 순서 배열
    for level in ("chk", "type", "deep"):
        rng = random.Random("su-order-%s" % level)
        items = []
        pool = T[:]
        rng.shuffle(pool)
        for t in pool[:12]:
            idx = list(range(4))
            order = idx[:]  # 정답 순서
            shown = idx[:]
            rng.shuffle(shown)
            labels = "ABCD"
            # shown[i] 번째 문장에 A, B, C, D
            lab_of = {}
            for pos, si in enumerate(shown):
                lab_of[si] = labels[pos]
            body = "\n".join("(%s) %s" % (lab_of[si], t["sent"][si]) for si in shown)
            answer = "-".join("(%s)" % lab_of[si] for si in order)
            opts = [answer]
            guard = 0
            while len(opts) < 4 and guard < 60:
                guard += 1
                p = idx[:]
                rng.shuffle(p)
                o = "-".join("(%s)" % lab_of[si] for si in p)
                if o not in opts:
                    opts.append(o)
            rng.shuffle(opts)
            items.append({"q": "주어진 문장 (A)~(D)를 문맥에 맞게 배열한 것으로 가장 적절한 것은?\n\n" + body,
                          "ch": opts, "a": opts.index(answer),
                          "sol": "지시어와 연결 표현을 따라가면 %s 순서가 자연스럽습니다." % answer,
                          "sk": "order", "tid": t["id"]})
        sets["order:su:%s" % level] = {"area": "order", "g": "su", "kind": level, "n": len(items), "items": items}

    # 무관한 문장 / 삽입
    for level, mode in (("type", "off"), ("deep", "insert")):
        rng = random.Random("su-off-%s" % level)
        items = []
        pool = T[:]
        rng.shuffle(pool)
        for t in pool[:(12 if mode == "off" else 6)]:
            if mode == "off":
                five = list(t["sent"]) + [t["off"]]
                rng.shuffle(five)
                body = "\n".join("%s %s" % ("①②③④⑤"[i], s) for i, s in enumerate(five))
                ans_i = five.index(t["off"])
                ch = ["①②③④⑤"[i] for i in range(5)]
                items.append({"q": "다음 글에서 전체 흐름과 관계없는 문장은?\n\n" + body,
                              "ch": ch, "a": ans_i,
                              "sol": "‘%s’는 글의 주제에서 벗어난 문장입니다." % t["off"], "sk": "irrelevant", "tid": t["id"]})
            else:
                ins = t["insert"]
                mark = "①②③④⑤"
                lines = []
                for i, s2 in enumerate(t["sent"]):
                    lines.append("%s %s" % (mark[i], s2))
                lines.append("%s (글의 끝)" % mark[len(t["sent"])])
                q = ("주어진 문장이 들어가기에 가장 적절한 곳은? (①~⑤는 문장 앞의 자리입니다.)\n\n"
                     "[주어진 문장] %s\n\n" % ins["s"]) + "\n".join(lines)
                ch = ["①", "②", "③", "④", "⑤"]
                items.append({"q": q, "ch": ch, "a": min(ins["pos"], 4),
                              "sol": "‘%s’는 앞뒤 문장의 흐름상 %s에 들어가야 자연스럽습니다." % (ins["s"], ch[min(ins["pos"], 4)]),
                              "sk": "insert", "tid": t["id"]})
        sets["order:su:%s" % level] = sets.get("order:su:%s" % level) or {}
        sets["order:su:%s" % level] = {"area": "order", "g": "su", "kind": level, "n": len(items), "items": items}
    return sets


def build_gram_sets():
    sets = {}
    for g in GRADES:
        for k in ("chk", "type", "deep"):
            s = gram.make_set(g["id"], k, 20)
            sets["gram:%s:%s" % (g["id"], k)] = {"area": "gram", "g": g["id"], "kind": k, "n": s["n"], "items": s["items"]}
    return sets


def main():
    global ALL_PASSAGES
    notes = build_notes()
    passages = build_passages()
    ALL_PASSAGES = passages
    words = build_words()
    sets = {}
    sets.update(build_gram_sets())
    sets.update(build_read_sets(passages))
    sets.update(build_su_sets())

    bank = {
        "v": "2026-12-05",
        "grades": GRADES,
        "kinds": KINDS,
        "notes": notes,
        "sets": sets,
        "passages": passages,
        "words": words,
    }
    js = "/* 삼둥올백 영어 문제은행 · 개념장 — tools/english/build.py 로 생성 (2026-12-05) */\nwindow.ENGBANK=" + j(bank) + ";\n"
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    n_items = sum(s["n"] for s in sets.values())
    print("생성:", OUT)
    print("개념장 %d · 지문 %d · 문제세트 %d · 문항 %d · 단어 %d" % (
        len(notes), len(passages), len(sets), n_items, sum(len(v) for v in words.values())))


if __name__ == "__main__":
    main()
