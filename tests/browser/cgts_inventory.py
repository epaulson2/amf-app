"""CGTS Sprint 01 — rendered source-vs-page inventory and internal link/anchor check (no browser needed).

Run against a built standalone server:  python3 -I tests/browser/cgts_inventory.py http://127.0.0.1:3391
Compares every chapter page and the full manual with the vendored guide: headings, deeper readings (summaries),
tables, code blocks and every line of source text (markdown stripped). Then crawls every CGTS page and checks that
each internal link returns 200 and each #fragment exists on its target page. Prints a JSON report; exit 1 on failure.
"""
import html, json, re, sys, urllib.request, urllib.error
from html.parser import HTMLParser
from pathlib import Path

BASE = sys.argv[1].rstrip('/')
ROOT = Path(__file__).resolve().parents[2]
GUIDE = (ROOT / 'lib/cgts/source/sprint-01-teaching-guide.md').read_text()
SYL = (ROOT / 'lib/cgts/source/sprint-01-establish.md').read_text()
CH = '/curriculum/classical-guitar-trance'
SP = CH + '/track-01/phase-01/sprint-01'
ROUTES = [CH, CH + '/how-to-study', CH + '/journey', CH + '/track-01', CH + '/track-01/phase-01', SP, SP + '/week-1', SP + '/week-2'] + \
         [f'{SP}/chapter-0{i}' for i in range(1, 9)] + [SP + '/reference', SP + '/read-all']


def get(path):
    try:
        with urllib.request.urlopen(BASE + path) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.links, self.text, self.tags = set(), [], [], {}
        self.h1 = 0
        self.skip = 0
        self.plain = ''
        self.raw = ''

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.add(a['id'])
        if tag == 'a' and a.get('href'):
            self.links.append(a['href'])
        if tag in ('script', 'style', 'title'):
            self.skip += 1
        self.tags[tag] = self.tags.get(tag, 0) + 1
        if tag == 'h1':
            self.h1 += 1

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'title'):
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)


def parse(body):
    p = Page()
    p.feed(body)
    p.plain = norm(''.join(p.text))
    p.raw = body
    return p


def norm(s):
    s = html.unescape(s).replace(' ', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def strip_md(line):
    line = re.sub(r'^#+ ', '', line)
    line = re.sub(r'^<summary>(.*)</summary>$', r'\1', line)
    # Private research-record links render as text plus an explicit note; every other link keeps its text.
    if line.startswith('!['):
        return ''  # Markdown images are checked separately as <img> elements
    line = re.sub(r'\[([^\]]+)\]\(([^)]*visual-library/[^)]*\.md)\)', r'\1 (CGTS visual-library record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*(?:research/|master-research-plan)[^)]*)\)', r'\1 (CGTS research record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)', r'\1 (external site)', line)  # visually-hidden suffix
    line = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', line)
    line = line.replace('**', '').replace('`', '')
    line = re.sub(r'(?<![\w*])\*([^*]+)\*(?!\w)', r'\1', line)
    line = re.sub(r'^[-*] ', '', line)
    return norm(line)


def chapters():
    parts = re.split(r'^## (\d)\. (.+)$', GUIDE.split('## Source notes and scope')[0], flags=re.M)
    return [(int(parts[i]), parts[i + 1], parts[i + 2]) for i in range(1, len(parts), 3)]


def source_units(body):
    """Every non-empty source line (table rows split into cells), markdown-stripped."""
    out = []
    fence = False
    for raw in body.split('\n'):
        l = raw.strip()
        if l.startswith('```'):
            fence = not fence
            continue
        if not l or l in ('<details>', '</details>') or re.match(r'^\|[-| ]+\|$', l):
            continue
        if l.startswith('|') and not fence:
            out += [strip_md(c) for c in l.strip('|').split('|') if c.strip()]
        elif fence:
            out.append(norm(l))
        else:
            out.append(strip_md(l))
    return [u for u in out if u]


report = {'routes': {}, 'chapters': [], 'read_all': {}, 'links': {}, 'failures': []}
pages = {}
for r in ROUTES:
    st, body = get(r)
    report['routes'][r] = st
    if st != 200:
        report['failures'].append(f'{r} -> {st}')
        continue
    pages[r] = parse(body)
    if pages[r].h1 != 1:
        report['failures'].append(f'{r}: {pages[r].h1} h1 elements')

# ---- Chapter inventory ----------------------------------------------------------------------------------------
total_details = 0
for n, title, body in chapters():
    p = pages[f'{SP}/chapter-0{n}']
    src_details = len(re.findall(r'^<details>$', body, flags=re.M))
    src_tables = len(re.findall(r'^\|[-| ]+\|$', body, flags=re.M))
    src_h3 = re.findall(r'^### (.+)$', body, flags=re.M)
    units = source_units(body)
    missing = [u for u in units if u not in p.plain]
    imgs_src = re.findall(r'!\[[^\]]*\]\([^)]*/(CGX-[^)/]+\.svg)\)', body)
    imgs_page = [s for s in imgs_src if f'/cgts/sprint-01-enrichment/{s}' in p.raw]
    workshops = re.findall(r'<summary>(Workshop [A-G]) ', body)
    rec = {'chapter': n, 'workshops': workshops, 'workshop_images_src': imgs_src, 'workshop_images_page': len(imgs_page), 'title': title, 'details_src': src_details, 'details_page': p.tags.get('details', 0) - 1,
           'summaries_page': p.tags.get('summary', 0) - 1, 'tables_src_guide': src_tables, 'tables_page': p.tags.get('table', 0),
           'headings_src': len(src_h3), 'headings_missing': [h for h in src_h3 if norm(h) not in p.plain],
           'text_units': len(units), 'text_missing': missing[:5], 'text_missing_count': len(missing),
           'figures_page': p.tags.get('figure', 0), 'img': p.tags.get('img', 0), 'svg': p.tags.get('svg', 0)}
    # one extra <details> on every sprint page is the compact contents disclosure
    total_details += rec['details_page']
    report['chapters'].append(rec)
    if rec['details_page'] != src_details or rec['headings_missing'] or missing or rec['tables_page'] < src_tables or len(imgs_page) != len(imgs_src):
        report['failures'].append(f'chapter {n} inventory mismatch')

# ---- Full manual: every chapter's units, all readings open -----------------------------------------------------
ra_status, ra_body = get(SP + '/read-all')
ra = pages[SP + '/read-all']
all_units = [u for _, _, b in chapters() for u in source_units(b)]
ra_missing = [u for u in all_units if u not in ra.plain]
open_details = len(re.findall(r'<details[^>]*\bopen\b', ra_body))
report['read_all'] = {'details': ra.tags.get('details', 0) - 1, 'details_open': open_details, 'workshop_images': len(set(re.findall(r'/cgts/sprint-01-enrichment/(CGX-[^"]+\.svg)', ra_body))), 'text_units': len(all_units),
                      'text_missing_count': len(ra_missing), 'figures': ra.tags.get('figure', 0)}
if report['read_all']['details'] != 35 or open_details < 35 or ra_missing:
    report['failures'].append('read-all inventory mismatch')
notes = source_units(GUIDE.split('## Source notes and scope')[1])
ref = pages[SP + '/reference']
for label, pg in (('reference', ref), ('read-all', ra)):
    miss = [u for u in notes if u not in pg.plain]
    if miss:
        report['failures'].append(f'source notes missing on {label}: {miss[:2]}')

# ---- Syllabus completeness on the reference page ---------------------------------------------------------------
syl_units = source_units('\n'.join(SYL.split('\n')[1:]))
syl_missing = [u for u in syl_units if u not in ref.plain]
report['syllabus_on_reference'] = {'units': len(syl_units), 'missing': syl_missing[:5], 'pre_blocks': ref.tags.get('pre', 0)}
if syl_missing:
    report['failures'].append('syllabus text missing on reference')

# ---- Links and anchors -----------------------------------------------------------------------------------------
checked, ext = {}, set()
for r, p in pages.items():
    for href in p.links:
        if href.startswith('http'):
            ext.add(href)
            continue
        if href.startswith('#'):
            if href[1:] not in p.ids:
                report['failures'].append(f'{r}: dead fragment {href}')
            continue
        path, _, frag = href.partition('#')
        if path not in checked:
            st, b = get(path)
            checked[path] = (st, parse(b).ids if st == 200 else set())
        st, ids = checked[path]
        if st != 200:
            report['failures'].append(f'{r}: link {href} -> {st}')
        elif frag and frag not in ids:
            report['failures'].append(f'{r}: missing anchor {href}')
report['links'] = {'internal_paths_checked': len(checked), 'external': sorted(ext)}
report['totals'] = {'routes_200': sum(1 for v in report['routes'].values() if v == 200), 'chapters': len(report['chapters']),
                    'deeper_readings_on_chapter_pages': total_details}
print(json.dumps(report, indent=1, ensure_ascii=False))
sys.exit(1 if report['failures'] else 0)
