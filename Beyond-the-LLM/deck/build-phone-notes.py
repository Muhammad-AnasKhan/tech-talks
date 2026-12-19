#!/usr/bin/env python3
"""Build phone-notes.html: a one-page speaker view for a phone.

Merges every slide of index.html (preview + presenter notes) with speaker-notes.md
(word-for-word script, timed cues, setup and checklist). Re-run after editing either file:

    python3 deck/build-phone-notes.py
"""
import html, json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
deck = (HERE / "index.html").read_text()
notes_md = (HERE.parent / "speaker-notes.md").read_text()


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"\*(.+?)\*", r"<i>\1</i>", t)
    return t


def blocks(md):
    """Small Markdown-to-HTML for paragraphs, lists, checklists and code fences."""
    out, para, fence, code = [], [], False, []
    def flush():
        if para:
            out.append("<p>" + "<br>".join(inline(x) for x in para) + "</p>")
            para.clear()
    for line in md.splitlines():
        if line.startswith("```"):
            if fence:
                out.append("<pre>" + html.escape("\n".join(code)) + "</pre>"); code = []
            else:
                flush()
            fence = not fence
            continue
        if fence:
            code.append(line); continue
        s = line.strip()
        if not s or s == "---" or s.startswith("#"):
            flush(); continue
        m = re.match(r"- \[ \] (.*)", s)
        if m:
            flush(); out.append(f'<label class="chk"><input type="checkbox"> <span>{inline(m.group(1))}</span></label>'); continue
        if s.startswith("- "):
            flush(); out.append(f"<p class=\"li\">{inline(s[2:])}</p>"); continue
        para.append(s)
    flush()
    return "\n".join(out)


def section(md, heading):
    m = re.search(rf"^## {re.escape(heading)}.*?$(.*?)(?=^## |\Z)", md, re.S | re.M)
    return m.group(1) if m else ""


# ── Slides from the deck ──
body = deck[deck.index('<div class="deck"'):deck.index("<script>")]
sections = re.findall(r"<section[^>]*>.*?</section>", body, re.S)
slides = []
for n, sec in enumerate(sections, 1):
    plain = lambda pat: (lambda m: re.sub(r"\s+", " ", html.unescape(re.sub("<[^>]+>", " ", m.group(1)))).strip() if m else "")(re.search(pat, sec, re.S))
    title = plain(r"<h[12][^>]*>(.*?)</h[12]>") or plain(r'class="quote[^"]*step[^"]*"[^>]*>(.*?)</p>') or plain(r'class="quote[^"]*"[^>]*>(.*?)</p>')
    kicker = plain(r'class="kicker">(.*?)</div>')
    notes = re.search(r'<aside class="notes">(.*?)</aside>', sec, re.S)
    slides.append({
        "n": n,
        "title": title or kicker,
        "kicker": kicker,
        "optional": "data-optional" in sec.split(">", 1)[0],
        "divider": 'class="divider"' in sec.split(">", 1)[0],
        "steps": len(re.findall(r'class="[^"]*\bstep\b', sec)),
        "notes": notes.group(1).strip() if notes else "",
        "time": "", "cue": "", "script": "",
    })

# ── Timed cues table ──
for row in re.finditer(r"^\| (\d+)(?:–(\d+))?[^|]*\| ([^|]*)\| (.*) \|$", notes_md, re.M):
    a, b = int(row.group(1)), int(row.group(2) or row.group(1))
    for n in range(a, b + 1):
        if 1 <= n <= len(slides):
            slides[n - 1]["cue"] = inline(row.group(4))
            if n == a:
                slides[n - 1]["time"] = row.group(3).strip()

# ── Word-for-word script, split on **[Slide N…]** markers ──
for part in ("The first two minutes", "The last minute"):
    text = section(notes_md, part)
    for m in re.finditer(r"^\*\*\[Slide (\d+)(.*?)\]\*\*(.*?)(?=^\*\*\[Slide |\Z)", text, re.S | re.M):
        n = int(m.group(1))
        direction = m.group(2).lstrip(", ").strip()           # e.g. "title. Don't introduce yourself."
        direction = direction.split(". ", 1)[1] if ". " in direction else ("" if " " not in direction else direction)
        html_ = (f'<p class="dir">{inline(direction)}</p>' if direction else "") + blocks(m.group(3))
        slides[n - 1]["script"] = html_

setup_html = blocks(notes_md.split("## The first two minutes")[0].split("\n", 1)[1])
check_html = blocks(section(notes_md, "Before Saturday"))

css = deck[deck.index("<style>") + 7:deck.index("</style>")]
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def scope(css):
    """Prefix every deck rule with .mini so the deck styles only touch the previews."""
    out = []
    for rule in css.split("}"):
        if "{" not in rule:
            continue
        sel, decl = rule.split("{", 1)
        sel = sel.strip()
        if sel.startswith(":root"):
            out.append(f"{sel}{{{decl}}}"); continue
        if sel.startswith(("html", "*")):
            continue
        out.append(",".join(".mini " + s.strip() for s in sel.split(",")) + "{" + decl + "}")
    return "\n".join(out)


template = (HERE / "phone-notes.template.html").read_text()
page = (template
        .replace("/*DECK_CSS*/", scope(css))
        .replace("<!--SLIDES-->", "\n".join(sections))
        .replace("/*DATA*/null", json.dumps(slides, ensure_ascii=False).replace("</", "<\\/"))
        .replace("<!--SETUP-->", setup_html)
        .replace("<!--CHECKLIST-->", check_html))
(HERE / "phone-notes.html").write_text(page)
print(f"phone-notes.html: {len(slides)} slides, "
      f"{sum(1 for s in slides if s['cue'])} with cues, {sum(1 for s in slides if s['script'])} with script")
