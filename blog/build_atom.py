# -*- coding: utf-8 -*-
"""삼둥올백 블로그 — Blogger 가져오기(.atom) 파일 생성

사용:
  python3 blog/build_atom.py test   → downloads/blogger_import_test.atom (1편)
  python3 blog/build_atom.py full   → downloads/blogger_import_samdungolbaek.atom (전체)
"""
import os
import sys
import hashlib
from xml.sax.saxutils import escape

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from posts_part1 import POSTS_1
from posts_part2 import POSTS_2

BLOG_ID = "1146411455797847281"
AUTHOR = "전상숙"

# 날짜 보정 (현재 2026-12-02 06:20 KST 기준 — 미래 시각은 예약 발행이 되므로 과거로)
DATE_FIX = {
    "2026-12-02T07:00:00+09:00": "2026-12-02T05:40:00+09:00",
    "2026-12-02T07:40:00+09:00": "2026-12-02T06:00:00+09:00",
}


def post_id(title, i):
    h = int(hashlib.md5((title + str(i)).encode("utf-8")).hexdigest(), 16)
    return str(h)[:19]


def entry(p, i):
    date = DATE_FIX.get(p["date"], p["date"])
    cats = "\n".join(
        '    <category scheme=\'http://www.blogger.com/atom/ns#\' term=\'%s\'/>' % escape(l)
        for l in p["labels"]
    )
    return """  <entry>
    <id>tag:blogger.com,1999:blog-{bid}.post-{pid}</id>
    <published>{date}</published>
    <updated>{date}</updated>
    <category scheme='http://schemas.google.com/g/2005#kind' term='http://schemas.google.com/blogger/2008/kind#post'/>
{cats}
    <title type='text'>{title}</title>
    <content type='html'>{body}</content>
    <author><name>{author}</name></author>
  </entry>""".format(
        bid=BLOG_ID, pid=post_id(p["title"], i), date=date, cats=cats,
        title=escape(p["title"]), body=escape(p["body"].strip()), author=AUTHOR,
    )


def build(posts, path):
    latest = max(DATE_FIX.get(p["date"], p["date"]) for p in posts)
    head = """<?xml version='1.0' encoding='UTF-8'?>
<feed xmlns='http://www.w3.org/2005/Atom' xmlns:thr='http://purl.org/syndication/thread/1.0' xmlns:georss='http://www.georss.org/georss'>
  <id>tag:blogger.com,1999:blog-{bid}</id>
  <updated>{latest}</updated>
  <title type='text'>삼둥올백 · 무료 공부 길잡이</title>
  <generator version='7.00' uri='http://www.blogger.com'>Blogger</generator>""".format(bid=BLOG_ID, latest=latest)
    body = "\n".join(entry(p, i) for i, p in enumerate(posts))
    xml = head + "\n" + body + "\n</feed>\n"
    with open(path, "w", encoding="utf-8") as f:
        f.write(xml)
    print("wrote", path, len(xml), "chars,", len(posts), "posts")
    labels = {}
    for p in posts:
        for l in p["labels"]:
            labels[l] = labels.get(l, 0) + 1
    print("labels:", ", ".join("%s %d" % (k, v) for k, v in labels.items()))
    chars = [len(p["body"]) for p in posts]
    print("본문 길이(문자) 최소 %d / 최대 %d / 합계 %d" % (min(chars), max(chars), sum(chars)))


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "full"
    out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "downloads")
    out_dir = os.path.abspath(out_dir)
    os.makedirs(out_dir, exist_ok=True)
    if mode == "test":
        test = [p for p in (POSTS_1 + POSTS_2) if "분수의 나눗셈" in p["title"]][:1]
        build(test, os.path.join(out_dir, "blogger_import_test.atom"))  # 분수의 나눗셈 1편
    elif mode == "rest":
        posts = [p for p in (POSTS_1 + POSTS_2) if "분수의 나눗셈" not in p["title"]]
        posts.sort(key=lambda p: DATE_FIX.get(p["date"], p["date"]))
        build(posts, os.path.join(out_dir, "blogger_import_samdungolbaek.atom"))
    else:
        posts = POSTS_1 + POSTS_2
        posts.sort(key=lambda p: DATE_FIX.get(p["date"], p["date"]))
        build(posts, os.path.join(out_dir, "blogger_import_samdungolbaek.atom"))
