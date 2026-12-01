# -*- coding: utf-8 -*-
"""삼둥올백 v11 — Blogger 가져오기(.atom) 생성
   work/olbaek-v11/blog/posts.json + *.html → downloads/blogger_import_v11.atom
"""
import os, json, hashlib, datetime
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))
BLOG = os.path.normpath(os.path.join(HERE, "..", "..", "..", "..", "work", "olbaek-v11", "blog"))
OUT = "/workspace/downloads/blogger_import_v11_info.atom"
BLOG_ID = "1146411455797847281"
AUTHOR = "전상숙"

posts = json.load(open(os.path.join(BLOG, "posts.json"), encoding="utf-8"))
# 목차 글을 맨 앞에
posts = [p for p in posts if p["gid"] != "index"]
base = datetime.datetime(2026, 12, 2, 8, 45, tzinfo=datetime.timezone(datetime.timedelta(hours=9)))

def pid(title):
    return str(int(hashlib.md5(title.encode("utf-8")).hexdigest(), 16))[:19]

entries = []
for i, p in enumerate(posts):
    body = open(p["file"], encoding="utf-8").read()
    dt = (base + datetime.timedelta(minutes=4 * i)).isoformat()
    cats = "\n".join(
        "    <category scheme='http://www.blogger.com/atom/ns#' term='%s'/>" % escape(l)
        for l in p["labels"])
    entries.append("""  <entry>
    <id>tag:blogger.com,1999:blog-%s.post-%s</id>
    <published>%s</published>
    <updated>%s</updated>
    <category scheme='http://schemas.google.com/g/2005#kind' term='http://schemas.google.com/blogger/2008/kind#post'/>
%s
    <title type='text'>%s</title>
    <content type='html'>%s</content>
    <author><name>%s</name></author>
  </entry>""" % (BLOG_ID, pid(p["title"]), dt, dt, cats, escape(p["title"]), escape(body), AUTHOR))

atom = """<?xml version='1.0' encoding='UTF-8'?>
<feed xmlns='http://www.w3.org/2005/Atom' xmlns:app='http://www.w3.org/2007/app' xmlns:gd='http://schemas.google.com/g/2005'>
  <id>tag:blogger.com,1999:blog-%s</id>
  <title type='text'>삼둥올백 - 무료 공부 길잡이</title>
  <updated>%s</updated>
  <author><name>%s</name></author>
  <generator version='1.0'>삼둥올백 v11</generator>
%s
</feed>
""" % (BLOG_ID, base.isoformat(), AUTHOR, "\n".join(entries))

open(OUT, "w", encoding="utf-8").write(atom)
print("wrote", OUT, len(atom), "bytes", len(entries), "entries")
for p in posts:
    print(" ", p["gid"], p["title"][:60])
