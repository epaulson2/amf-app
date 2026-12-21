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
DAILY = (ROOT / 'lib/cgts/source/sprint-01-daily-lessons.md').read_text()
ORIENTATION = (ROOT / 'lib/cgts/source/sprint-01-overviews.md').read_text()
PROV = json.loads((ROOT / 'lib/cgts/source/PROVENANCE.json').read_text())
PUBLISHED = sorted(int(f['file'][9:11]) for f in PROV['files'] if re.match(r'^learning-\d\d\.md$', f['file']))
LESSONS = {n: (ROOT / f'lib/cgts/source/learning-{n:02d}.md').read_text() for n in PUBLISHED}
LMETA = {n: json.loads((ROOT / f'lib/cgts/source/learning-{n:02d}.meta.json').read_text()) for n in PUBLISHED}


def pandoc_to_md(md):
    """The Learning lesson's Pandoc extras as the site renders them: {#id} dropped, ::: station lines dropped,
    one-line HTML reading paragraphs as text."""
    out = []
    for l in md.split('\n'):
        if l.startswith(':::'):
            continue
        l = re.sub(r'\s*\{#[a-z0-9-]+\}$', '', l)
        m = re.match(r'^<p>(.*)</p>$', l.strip())
        if m:
            l = html.unescape(m.group(1).replace('<em>', '*').replace('</em>', '*'))
        if l.startswith('<summary>'):
            l = html.unescape(l)
        out.append(l)
    return '\n'.join(out)
CH = '/curriculum/classical-guitar-trance'
SP = CH + '/track-01/phase-01/sprint-01'
ROUTES = [CH, CH + '/how-to-study', CH + '/journey', CH + '/track-01', CH + '/track-01/phase-01', SP, SP + '/week-1', SP + '/week-2'] + \
         [f'{SP}/day-{i:02d}' for i in range(1, 15)] + [f'{SP}/chapter-0{i}' for i in range(1, 9)] + [SP + '/reference', SP + '/read-all'] + \
    [SP + '/learn', SP + '/learn/read-all'] + [f'{SP}/learn/lesson-{n:02d}' for n in PUBLISHED] + [SP + '/practice', SP + '/practice/read-all'] + [f'{SP}/practice/lesson-{i:02d}' for i in range(1, 15)]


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
        self.dup_ids = []
        self.h1 = 0
        self.skip = 0
        self.plain = ''
        self.raw = ''

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids:
                self.dup_ids.append(a['id'])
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
    line = re.sub(r'^> ', '', line)
    line = re.sub(r'^<summary>(?:Deeper study: )?(.*)</summary>$', r'\1', line)  # 'Deeper study:' renders as the panel kicker (CGTS-01H)
    # Private research-record links render as text plus an explicit note; every other link keeps its text.
    if line.startswith('![') or line.startswith('[[figure:'):
        return ''  # Markdown images and figure markers are checked separately as <img>/<figure> elements
    line = re.sub(r'^\*\*Week [12] · Objective:\*\* ', '', line)  # rendered in the lesson header
    line = re.sub(r'^\*\*Recall / prerequisites:\*\* ', '', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*visual-library/[^)]*\.md)\)', r'\1 (CGTS visual-library record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*(?:research/|master-research-plan)[^)]*)\)', r'\1 (CGTS research record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*framework/[^)]*)\)', r'\1 (CGTS framework record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*sprint-01-sequencing-audit\.md[^)]*)\)', r'\1 (CGTS sequencing audit — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\(([^)]*sprint-01-(?:rhythm-companion|creative-excursions)\.md[^)]*)\)', r'\1 (CGTS optional companion — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\((https://drive\.google\.com/[^)]+)\)', r'\1 (founder-supplied course material — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\((https://github\.com/epaulson2/[^)]+)\)', r'\1 (AMF project record — not published on this site)', line)
    line = re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)', r'\1 (external site)', line)  # visually-hidden suffix
    line = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', line)
    line = line.replace('**', '').replace('`', '')
    line = re.sub(r'(?<![\w*])\*([^*]+)\*(?!\w)', r'\1', line)
    line = re.sub(r'^[-*] ', '', line)
    line = re.sub(r'^\d+\. ', '', line)  # ordered-list numbers render as list markers, not text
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
        if not l or l in ('<details>', '</details>') or re.match(r'^\|[-|: ]+\|$', l):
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
    if pages[r].dup_ids:
        report['failures'].append(f'{r}: duplicate ids {sorted(set(pages[r].dup_ids))[:5]}')
    if '[[' in pages[r].plain:
        report['failures'].append(f'{r}: raw marker text visible')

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

# ---- Daily lessons: every source unit, readings, figures and images on each day page ------------------------------
def daily_days():
    parts = re.split(r'^## Day (\d\d) — (.+)$', DAILY.split('## Source notes and scope')[0], flags=re.M)
    return [(int(parts[i]), parts[i + 1], parts[i + 2]) for i in range(1, len(parts), 3)]

report['days'] = []
for n, title, body in daily_days():
    p = pages[f'{SP}/day-{n:02d}']
    units = source_units(body)
    missing = [u for u in units if u not in p.plain]
    markers = re.findall(r'^\[\[figure:([A-Z0-9-]+)\]\]$', body, flags=re.M)
    imgs = re.findall(r'!\[[^\]]*\]\([^)]*/(sprint-01-(?:enrichment|notation)/CG[XN]-[^)/]+\.svg)\)', body)
    cgn = re.findall(r'/(CGN-\d\d)\.svg\)', body)
    # Core notation images: exactly one <img> each, own fig anchor, shown before the guitar application heading.
    hm = re.search(r'<h[2-4][^>]*>At the guitar</h[2-4]>', p.raw)  # the lesson heading, not the contents-box link
    at_guitar = hm.start() if hm else -1
    cgn_ok = all(p.raw.count(f'/cgts/sprint-01-notation/{c}.svg"') == 2 and f'id="fig-{c}"' in p.raw  # <img src> + full-size link
                 and 0 < p.raw.find(f'id="fig-{c}"') < at_guitar for c in cgn)
    figs_ok = all(f'id="fig-{m}"' in p.raw for m in markers)
    rec = {'day': n, 'title': title, 'readings_src': len(re.findall(r'^<details>$', body, flags=re.M)), 'readings_page': p.tags.get('details', 0) - 1,
           'figures_src': len(markers), 'figures_page': p.tags.get('figure', 0), 'images_src': len(imgs),
           'images_page': sum(1 for i in imgs if f'/cgts/{i}' in p.raw), 'notation': cgn, 'notation_ok': cgn_ok, 'text_units': len(units), 'text_missing': missing[:3],
           'deeper_heading': 'Optional deeper study' in p.plain}
    report['days'].append(rec)
    if rec['readings_page'] != rec['readings_src'] or missing or not figs_ok or not cgn_ok or rec['images_page'] != len(imgs) or (n == 1 and rec['deeper_heading']):
        report['failures'].append(f'day {n} inventory mismatch')

# ---- Full manual: all fourteen days from the daily source, all readings open ----------------------------------------
ra_status, ra_body = get(SP + '/read-all')
ra = pages[SP + '/read-all']
all_units = [u for _, _, b in daily_days() for u in source_units(b)]
ra_missing = [u for u in all_units if u not in ra.plain]
open_details = len(re.findall(r'<details[^>]*\bopen\b', ra_body))
report['read_all'] = {'details': ra.tags.get('details', 0) - 1, 'details_open': open_details, 'workshop_images': len(set(re.findall(r'/cgts/sprint-01-enrichment/(CGX-[^"]+\.svg)', ra_body))),
                      'notation_images': len(set(re.findall(r'/cgts/sprint-01-notation/(CGN-\d\d\.svg)', ra_body))),
                      'notation_anchors': sorted(re.findall(r'id="(d\d+-fig-CGN-\d\d)"', ra_body)), 'text_units': len(all_units),
                      'text_missing_count': len(ra_missing), 'figures': ra.tags.get('figure', 0)}
# Combined manual: the 35 daily readings plus Learning · Lesson 1's 8 checks/deeper study, all open.
report['read_all']['daily_readings'] = len(re.findall(r'<details[^>]*id="d\d+-', ra_body))
report['read_all']['lesson_checks'] = len(re.findall(r'<details[^>]*id="l\d+-', ra_body))
lesson_checks = sum(len(re.findall(r'^<details>$', LESSONS[n], flags=re.M)) for n in PUBLISHED)
if report['read_all']['daily_readings'] != 35 or report['read_all']['lesson_checks'] != lesson_checks or report['read_all']['details'] != 35 + lesson_checks or open_details < 35 + lesson_checks or ra_missing or report['read_all']['notation_anchors'] != ['d1-fig-CGN-01', 'd12-fig-CGN-06', 'd2-fig-CGN-02', 'd5-fig-CGN-03', 'd6-fig-CGN-04', 'd9-fig-CGN-05']:
    report['failures'].append('read-all inventory mismatch')
notes = source_units(GUIDE.split('## Source notes and scope')[1])
ref = pages[SP + '/reference']
daily_notes = source_units(DAILY.split('## Source notes and scope')[1])
if [u for u in daily_notes if u not in ra.plain]:
    report['failures'].append('daily source notes missing on read-all')
for label, pg in (('reference', ref),):
    miss = [u for u in notes if u not in pg.plain]
    if miss:
        report['failures'].append(f'source notes missing on {label}: {miss[:2]}')

# ---- Syllabus completeness on the reference page ---------------------------------------------------------------
syl_units = source_units('\n'.join(SYL.split('\n')[1:]))
syl_missing = [u for u in syl_units if u not in ref.plain]
report['syllabus_on_reference'] = {'units': len(syl_units), 'missing': syl_missing[:5], 'pre_blocks': ref.tags.get('pre', 0)}
if syl_missing:
    report['failures'].append('syllabus text missing on reference')

# ---- Orientation: every canonical section on its overview page and in the complete manual ----------------------
orientation_parts = re.split(r'^## (.+)$', ORIENTATION, flags=re.M)
orientation_sections = {orientation_parts[i]: orientation_parts[i + 1] for i in range(1, len(orientation_parts), 2)}
orientation_routes = {
    'Sprint overview': SP, 'Week 1 overview': SP + '/week-1', 'Week 1 review': SP + '/week-1',
    'Week 2 overview': SP + '/week-2', 'Week 2 review': SP + '/week-2',
}
report['orientation'] = {}
if set(orientation_sections) != set(orientation_routes):
    report['failures'].append('orientation section inventory mismatch')
for section, route in orientation_routes.items():
    units = source_units(orientation_sections.get(section, ''))
    page_missing = [u for u in units if u not in pages[route].plain]
    manual_missing = [u for u in units if u not in ra.plain]
    report['orientation'][section] = {'units': len(units), 'page_missing': page_missing[:3], 'manual_missing': manual_missing[:3]}
    if not units or page_missing or manual_missing:
        report['failures'].append(f'{section}: orientation content missing')
expected_manual_order = ['sprint-overview', 'week-1-overview', 'learning-1', 'day-1', 'day-7', 'week-1-review',
                         'week-2-overview', 'day-8', 'day-14', 'week-2-review', 'source-notes']
positions = [ra.raw.find(f'id="{ident}"') for ident in expected_manual_order]
if -1 in positions or positions != sorted(set(positions)):
    report['failures'].append('manual orientation out of order')

# ---- CGTS-01F: Practice pages = the daily sessions; Learning Lesson 1 complete; streams independent -------------
report['practice'] = []
for n, title, body in daily_days():
    pr, dy = pages[f'{SP}/practice/lesson-{n:02d}'], pages[f'{SP}/day-{n:02d}']
    units = source_units(body)
    miss = [u for u in units if u not in pr.plain]
    rec = {'n': n, 'units': len(units), 'missing': miss[:3], 'h1': f'Practice · Lesson {n} — {title}' in pr.plain,
           'readings': pr.tags.get('details', 0) - 1, 'legacy_same_main': dy.raw.count('cg-deeper') == pr.raw.count('cg-deeper'),
           'learning_link': (f'{SP}/learn/lesson-{n:02d}' in pr.raw) if n in PUBLISHED else ('not yet published' in pr.plain)}
    report['practice'].append(rec)
    if miss or not rec['h1'] or not rec['legacy_same_main'] or not rec['learning_link']:
        report['failures'].append(f'practice {n} mismatch')
pra = pages[SP + '/practice/read-all']
lra = pages[SP + '/learn/read-all']
report['learning'] = {}  # checks exclude the collapsed Practice deep-link list (CGTS-01H F08)
for n in PUBLISHED:
    lp = pages[f'{SP}/learn/lesson-{n:02d}']
    units = source_units(pandoc_to_md(LESSONS[n].split('\n', 3)[3]))
    rec = {'units': len(units), 'missing': [u for u in units if u not in lp.plain][:5],
           'manual_missing': [u for u in units if u not in ra.plain][:5], 'learning_manual_missing': [u for u in units if u not in lra.plain][:5],
           'figures': lp.raw.count('class="cg-lfig"'), 'figures_meta': len(LMETA[n]['figures']),
           'stations': lp.raw.count('class="cg-listen"'), 'stations_meta': len(LMETA[n]['stations']),
           'checks': lp.tags.get('details', 0) - 1 - lp.raw.count('class="cg-pair__more"'), 'checks_src': len(re.findall(r'^<details>$', LESSONS[n], flags=re.M)),
           'practice_link_top': 0 <= lp.raw.find(f'{SP}/practice/lesson-{n:02d}') < lp.raw.find('class="cg-ontoc"')}
    report['learning'][n] = rec
    if rec['missing'] or rec['manual_missing'] or rec['learning_manual_missing'] or rec['figures'] != rec['figures_meta'] \
            or rec['stations'] != rec['stations_meta'] or rec['checks'] != rec['checks_src'] or not rec['practice_link_top']:
        report['failures'].append(f'learning lesson {n} inventory mismatch')
report['learning_views'] = {'practice_read_all_has_no_learning': 'id="learning-1"' not in pra.raw,
                            'practice_read_all_units_missing': len([u for _, _, b in daily_days() for u in source_units(b) if u not in pra.plain]),
                            'learning_read_all_has_no_practice': 'id="day-1"' not in lra.raw,
                            'learning_read_all_lessons': len(re.findall(r'<section[^>]*aria-labelledby="learning-\d+"', lra.raw))}
V = report['learning_views']
if not V['practice_read_all_has_no_learning'] or V['practice_read_all_units_missing'] or not V['learning_read_all_has_no_practice'] or V['learning_read_all_lessons'] != len(PUBLISHED):
    report['failures'].append('continuous view mismatch')
li = pages[SP + '/learn']
report['learning_index'] = {'lesson_links': sorted(set(re.findall(r'href="(' + re.escape(SP) + r'/learn/lesson-\d\d)', li.raw))),
                            'not_yet_published': li.plain.count('Not yet published')}
if report['learning_index']['lesson_links'] != [f'{SP}/learn/lesson-{n:02d}' for n in PUBLISHED] or report['learning_index']['not_yet_published'] != 14 - len(PUBLISHED):
    report['failures'].append('learning index publication state')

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
                    'deeper_readings_on_chapter_pages': total_details, 'days': len(report['days']),
                    'deeper_readings_on_day_pages': sum(d['readings_page'] for d in report['days'])}
for bad in [SP + '/day-15', SP + '/day-00', SP + '/day-1', SP + '/chapter-09', CH + '/track-02', SP + '/learn/lesson-15', SP + '/learn/lesson-00'] + [f'{SP}/learn/lesson-{n:02d}' for n in range(1, 15) if n not in PUBLISHED][:2] + [SP + '/practice/lesson-15', SP + '/practice/lesson-00', SP + '/practice/day-01']:
    st, _ = get(bad)
    report['routes'][bad] = st
    if st != 404:
        report['failures'].append(f'{bad} -> {st} (expected 404)')
print(json.dumps(report, indent=1, ensure_ascii=False))
sys.exit(1 if report['failures'] else 0)
