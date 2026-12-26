"""Thirds-Chain Workshop browser qualification (route discovery, links, figures, answers, a11y, JS-off, print).
    ~/queen-city-redline/.venv-crawl4ai/bin/python tests/browser/thirds_chain_browser.py http://127.0.0.1:3392 OUT_DIR
Writes OUT_DIR/thirds-chain-browser.json and screenshots. Exit 1 on any failed check."""
import json, sys, urllib.request, urllib.error
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1].rstrip('/')
OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
B = '/curriculum/thirds-chain-workshop'
SECTIONS = ['two-operations', 'four-triads', 'seventh-chords', 'closed-chain', 'sliding-windows', 'extensions',
            'tps-placement', 'pentatonic', 'spelling-and-limits', 'practice-lab']
OV_IDS = ['the-idea', 'foundations', 'mechanism', 'one-chain-many-readings', 'why-it-works', 'benefits',
          'musical-example', 'amf-framework', 'how-to-learn']
ROUTES = [B] + [f'{B}/{s}' for s in SECTIONS] + [f'{B}/{p}' for p in ('answer-key', 'reference', 'provenance', 'read-all')]
checks, fails = [], []


def check(name, ok, detail=''):
    checks.append({'check': name, 'ok': bool(ok), 'detail': detail})
    if not ok: fails.append(name)


def status(path):
    try:
        with urllib.request.urlopen(BASE_URL + path) as r: return r.status
    except urllib.error.HTTPError as e: return e.code


for p in ROUTES: check(f'route 200 {p}', status(p) == 200)
for p in (f'{B}/section-11', f'{B}/lesson-01', f'{B}/two-operation'): check(f'unknown route 404 {p}', status(p) == 404)

with sync_playwright() as pw:
    br = pw.chromium.launch()
    errs, bad_req = [], []
    internal = set()
    fig_total, answers_total = set(), 0
    for w in (1280, 390, 320):
        pg = br.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1 if w > 400 else 2)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('requestfailed', lambda r: bad_req.append(r.url))
        pg.on('response', lambda r: bad_req.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        for p in ROUTES:
            pg.goto(BASE_URL + p, wait_until='networkidle')
            check(f'@{w} {p}: one h1', pg.locator('h1').count() == 1)
            ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            check(f'@{w} {p}: no page-level horizontal overflow', ov <= 0, str(ov))
            broken = pg.evaluate("[...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)")
            # lazy images: scroll through and recheck
            pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(250)
            for f in pg.locator('figure.tcw-fig img').all():
                f.scroll_into_view_if_needed()
            pg.wait_for_timeout(200)
            broken = pg.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)")
            check(f'@{w} {p}: all images loaded', not broken, ','.join(broken))
            figs = pg.locator('figure.tcw-fig')
            for k in range(figs.count()):
                f = figs.nth(k)
                media = f.locator('.cg-lfig__media')
                img = f.locator('img')
                fid = f.get_attribute('id')
                if w == 1280 and '/read-all' not in p: fig_total.add(img.get_attribute('src'))
                alt = img.get_attribute('alt') or ''
                cap = f.locator('figcaption').inner_text()
                check(f'@{w} {p} {fid}: alt text and caption', len(alt) > 40 and cap.startswith('Figure '), cap[:40])
                check(f'@{w} {p} {fid}: keyboard-focusable media region', media.get_attribute('tabindex') == '0' and media.get_attribute('role') == 'region')
                iw = img.evaluate('i => i.getBoundingClientRect().width')
                sw, cw = media.evaluate('m => [m.scrollWidth, m.clientWidth]')
                if w == 1280:
                    check(f'@{w} {p} {fid}: whole figure visible without scrolling', sw <= cw + 2, f'{sw}/{cw}')
                else:
                    check(f'@{w} {p} {fid}: legible width >= 700px (labels >= 12px)', iw >= 699, str(iw))
                    check(f'@{w} {p} {fid}: swipe cue shown when it overflows', sw <= cw + 2 or f.locator('.cg-lfig__hint').is_visible())
            if w == 1280:
                for a in pg.locator('a[href]').all():
                    h = a.get_attribute('href')
                    if h.startswith('/') : internal.add(h)
                if p.endswith(tuple(SECTIONS[:9])):
                    det = pg.locator('details.tcw-answer')
                    answers_total += det.count()
                    check(f'{p}: exactly one answer panel, closed by default', det.count() == 1 and not det.evaluate('d => d.open'))
                    # The panel follows the exercise's Check paragraph.
                    prev = det.evaluate("d => d.previousElementSibling && d.previousElementSibling.textContent.trim().slice(0, 6)")
                    check(f'{p}: answer panel follows the Check paragraph', prev == 'Check:', str(prev))
        pg.close()

    check('14 distinct figures (overview Figure 0 + 13 in the ten sections)', len(fig_total) == 14, str(len(fig_total)))
    check('9 answer panels across sections 1-9', answers_total == 9, str(answers_total))
    # Internal links (including cross-links into /systems and /pedagogy) resolve; fragments exist on their pages.
    pg = br.new_page(viewport={'width': 1280, 'height': 900})
    frag_fail = []
    for h in sorted(internal):
        path, _, frag = h.partition('#')
        st = status(path or B)
        check(f'internal link {h} -> 200', st == 200, str(st))
        if frag and path.startswith(B):
            pg.goto(BASE_URL + path, wait_until='domcontentloaded')
            if pg.locator(f'[id="{frag}"]').count() != 1: frag_fail.append(h)
    check('all in-workshop fragment targets exist', not frag_fail, ','.join(frag_fail))
    check('internal link set covers TPS/PCS/SHAPE cross-references', {'/systems/tps-guitar', '/systems/tps-piano', '/systems/pcs', '/systems/shape'} <= internal)

    # Keyboard: open an answer from its summary with Enter; deep link to an answer-key entry.
    pg.goto(BASE_URL + f'{B}/four-triads', wait_until='networkidle')
    s = pg.locator('details.tcw-answer summary'); s.focus(); pg.keyboard.press('Enter')
    check('answer opens with the keyboard (Enter on summary)', pg.locator('details.tcw-answer').evaluate('d => d.open'))
    check('opened answer shows theory and musical checks', 'G B♭ D♭' in pg.locator('details.tcw-answer').inner_text())
    pg.goto(BASE_URL + f'{B}/answer-key#answer-e5', wait_until='networkidle'); pg.wait_for_timeout(300)
    top = pg.locator('#answer-e5').evaluate('e => e.getBoundingClientRect().top')
    check('answer-key deep link lands on E5', 0 <= top < 200, str(top))
    back = pg.locator('#answer-e5 ~ p a', has_text='Back to exercise E5').first.get_attribute('href')
    check('answer-key entry links back to its exercise', back.startswith(f'{B}/sliding-windows#'), back)
    pg.goto(BASE_URL + f'{B}/read-all', wait_until='networkidle')
    check('read-all: all 9 answers open, 14 figures', pg.locator('details.tcw-answer[open]').count() == 9 and pg.locator('figure.tcw-fig').count() == 14)
    h2s = pg.locator('#cg-content h2').evaluate_all('es => es.map(e => e.id)')
    check('read-all: overview chapter is the first chapter, before section 1', h2s[:2] == ['overview', 's1'], str(h2s[:3]))
    check('read-all: overview has its nine subsections and Figure 0', all(pg.locator(f'#ov-{i}').count() == 1 for i in OV_IDS) and pg.locator('#ov-figure-0').count() == 1)
    ids = pg.evaluate("(() => { const a=[...document.querySelectorAll('[id]')].map(e=>e.id); return a.length - new Set(a).size })()")
    check('read-all: no duplicate ids', ids == 0, str(ids))
    # Overview chapter: structure, early local contents, deep links, readable measure, figure, benefits, tables.
    for w in (1280, 390, 320):
        pg2 = br.new_page(viewport={'width': w, 'height': 900})
        pg2.goto(BASE_URL + B, wait_until='networkidle')
        h3 = pg2.locator('section.tcw-chapter h3').evaluate_all('es => es.map(e => e.id)')
        check(f'@{w} overview: nine h3 subsections in order under the chapter h2', h3 == OV_IDS, str(h3))
        check(f'@{w} overview: chapter h2 present', pg2.locator('section.tcw-chapter > h2#overview').count() == 1)
        loc = pg2.locator('nav.tcw-local')
        links = loc.locator('ol a').evaluate_all('es => es.map(e => e.getAttribute("href"))')
        check(f'@{w} overview: local contents lists all nine subsections', links == [f'#{i}' for i in OV_IDS], str(links))
        top = loc.evaluate('e => e.getBoundingClientRect().top + window.scrollY')
        chap = pg2.locator('#overview').evaluate('e => e.getBoundingClientRect().top + window.scrollY')
        check(f'@{w} overview: local contents comes before the chapter text', top < chap, f'{top}/{chap}')
        check(f'@{w} overview: section navigation reachable early (local contents within 2.5 screens)', top < 900 * 2.5, str(top))
        check(f'@{w} overview: "Go to the ten sections" link precedes the chapter', pg2.locator('.cg-actions a[href="#sections"]').count() == 1)
        figs = pg2.locator('section.tcw-chapter figure.tcw-fig')
        check(f'@{w} overview: Figure 0 is in "one chain, many readings"', figs.count() == 1 and figs.first.get_attribute('id') == 'figure-0'
              and pg2.evaluate("document.querySelector('#figure-0').compareDocumentPosition(document.querySelector('#one-chain-many-readings')) & Node.DOCUMENT_POSITION_PRECEDING") != 0
              and pg2.evaluate("document.querySelector('#figure-0').compareDocumentPosition(document.querySelector('#why-it-works')) & Node.DOCUMENT_POSITION_FOLLOWING") != 0)
        cards = pg2.locator('ul.tcw-cards > li')
        check(f'@{w} overview: seven benefit cards under "What the system makes easier"', cards.count() == 7 and cards.first.inner_text().startswith('1. Reconstruct'))
        tbl = pg2.locator('section.tcw-chapter .cg-table')
        check(f'@{w} overview: three tables, each in a focusable scroll region', tbl.count() == 3 and all(t.get_attribute('tabindex') == '0' for t in tbl.all()))
        if w < 560:
            tov = [t.evaluate('e => e.scrollWidth - e.clientWidth') for t in tbl.all()]
            lab = pg2.locator('section.tcw-chapter table.tcw-stack td').evaluate_all('es => es.length > 0 && es.every(e => e.dataset.label)')
            nst = pg2.locator('section.tcw-chapter table.tcw-stack').count()
            check(f'@{w} overview: no table cut off; the two text-heavy tables stack as labelled rows', max(tov) <= 1 and lab and nst == 2, f'{tov} stacked={nst}')
        fs = pg2.locator('section.tcw-chapter p').first.evaluate('e => parseFloat(getComputedStyle(e).fontSize)')
        mw = max(pg2.locator('section.tcw-chapter > p').evaluate_all('es => es.map(e => e.getBoundingClientRect().width)') or [0])
        check(f'@{w} overview: readable body text (>=16px, measure <= 760px)', fs >= 16 and mw <= 760, f'{fs}px/{mw}px')
        dets = pg2.locator('section.tcw-chapter details').count()
        check(f'@{w} overview: no conceptual text hidden in collapsed panels', dets == 0, str(dets))
        pg2.close()
    pg.goto(BASE_URL + f'{B}#benefits', wait_until='networkidle'); pg.wait_for_timeout(300)
    t = pg.locator('#benefits').evaluate('e => e.getBoundingClientRect().top')
    check('overview deep link #benefits lands on the subsection', 0 <= t < 200, str(t))
    side = pg.locator('.cg-frame__side .cg-toc__sections a').evaluate_all('es => es.map(e => e.getAttribute("href"))')
    check('overview sidebar "On this page" lists the nine subsections', side[:9] == [f'#{i}' for i in OV_IDS], str(side[:3]))
    # Skip link and focus.
    pg.goto(BASE_URL + B, wait_until='networkidle')
    tabs = 0
    for tabs in range(1, 25):
        pg.keyboard.press('Tab')
        if pg.evaluate("document.activeElement.className") == 'cg-skip': break
    check('skip link reachable by Tab after the site header (as in CGTS)', pg.evaluate("document.activeElement.className") == 'cg-skip', f'{tabs} tabs')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
    check('skip link moves focus to content', pg.evaluate("document.activeElement.id") == 'cg-content')
    # Print emulation: navigation hidden, figures not forced wide.
    pg.emulate_media(media='print'); pg.goto(BASE_URL + f'{B}/read-all', wait_until='networkidle')
    check('print: sidebar and masthead navigation hidden', pg.locator('.cg-frame__side').evaluate('e => getComputedStyle(e).display') == 'none')
    pg.pdf(path=str(OUT / 'read-all-print.pdf'))
    check('print: read-all includes the overview chapter', pg.locator('#overview').count() == 1)
    pg.goto(BASE_URL + B, wait_until='networkidle')
    check('print: overview prints its chapter with screen-only contents hidden',
          pg.locator('nav.tcw-local').evaluate('e => getComputedStyle(e).display') == 'none' and pg.locator('#figure-0').is_visible())
    pg.pdf(path=str(OUT / 'overview-print.pdf'))
    pg.close()

    # JS off: every route still renders its content and figures.
    ctx = br.new_context(java_script_enabled=False, viewport={'width': 390, 'height': 900})
    pg = ctx.new_page()
    for p in ROUTES:
        pg.goto(BASE_URL + p, wait_until='domcontentloaded')
        n = len(pg.locator('#cg-content').inner_text())
        check(f'JS off {p}: content rendered', n > 800, str(n))
    pg.goto(BASE_URL + f'{B}/seventh-chords', wait_until='domcontentloaded')
    pg.locator('details.tcw-answer summary').click()
    check('JS off: native answer disclosure still opens', pg.locator('details.tcw-answer').evaluate('d => d.open'))
    pg.goto(BASE_URL + B, wait_until='domcontentloaded')
    n = len(pg.locator('section.tcw-chapter').inner_text())
    check('JS off: whole overview chapter rendered', n > 15000 and pg.locator('#figure-0 img').count() == 1, str(n))
    ctx.close()

    # Zoom 200%: no page overflow at a 640 CSS-px layout (1280 at 2x).
    pg = br.new_page(viewport={'width': 640, 'height': 900}, device_scale_factor=2)
    for p in (B, f'{B}/closed-chain', f'{B}/answer-key'):
        pg.goto(BASE_URL + p, wait_until='networkidle')
        check(f'200% zoom {p}: no page overflow', pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') <= 0)
    pg.close()

    # Cross-links from existing site pages into the workshop.
    pg = br.new_page(viewport={'width': 1280, 'height': 900})
    for p in ('/curriculum', '/systems', '/systems/tps-guitar', '/systems/tps-piano', '/systems/pcs', '/systems/shape'):
        pg.goto(BASE_URL + p, wait_until='networkidle')
        check(f'{p} links to the workshop', pg.locator(f'a[href="{B}"]').count() >= 1)
    for p in ('/systems/pdc', '/systems/rxp'):
        pg.goto(BASE_URL + p, wait_until='networkidle')
        check(f'{p} unchanged (no companion link)', pg.locator(f'a[href="{B}"]').count() == 0)

    # Screenshots (evidence).
    shots = [(1280, B, 'overview'), (1280, f'{B}/closed-chain', 'section-04'), (1280, f'{B}/tps-placement', 'section-07'),
             (1280, f'{B}/answer-key', 'answer-key'), (390, B, 'overview'), (390, f'{B}/four-triads', 'section-02'),
             (390, f'{B}/practice-lab', 'section-10'), (320, f'{B}/sliding-windows', 'section-05')]
    for w, p, name in shots:
        pg2 = br.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1 if w > 400 else 2)
        pg2.goto(BASE_URL + p, wait_until='networkidle')
        pg2.screenshot(path=str(OUT / f'{name}-{w}.png'))
        if p.endswith(('four-triads', 'closed-chain', 'tps-placement', 'sliding-windows')):
            f = pg2.locator('figure.tcw-fig').first; f.scroll_into_view_if_needed(); f.screenshot(path=str(OUT / f'{name}-figure-{w}.png'))
            d = pg2.locator('details.tcw-answer')
            if d.count():
                d.locator('summary').click(); d.scroll_into_view_if_needed(); d.screenshot(path=str(OUT / f'{name}-answer-open-{w}.png'))
        pg2.close()
    # Overview chapter evidence: top, middle of the chapter, Figure 0, benefits and the AMF table at each width.
    for w in (1280, 390, 320):
        pg2 = br.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1 if w > 400 else 2)
        pg2.goto(BASE_URL + B, wait_until='networkidle')
        for anchor, name in (('the-idea', 'chapter-start'), ('why-it-works', 'chapter-middle'), ('benefits', 'benefits'), ('amf-framework', 'amf-framework')):
            pg2.evaluate(f"document.getElementById('{anchor}').scrollIntoView()"); pg2.wait_for_timeout(150)
            pg2.screenshot(path=str(OUT / f'overview-{name}-{w}.png'))
        f = pg2.locator('#figure-0'); f.scroll_into_view_if_needed(); pg2.wait_for_timeout(150)
        f.screenshot(path=str(OUT / f'overview-figure-0-{w}.png'))
        pg2.close()
    pg.goto(BASE_URL + '/curriculum', wait_until='networkidle')
    t = pg.locator('a[href="/curriculum/thirds-chain-workshop"]').first; t.scroll_into_view_if_needed()
    pg.screenshot(path=str(OUT / 'curriculum-tile-1280.png'))
    br.close()

check('no page or console errors', not errs, '; '.join(errs[:3]))
check('no failed or 4xx/5xx subresource requests', not bad_req, '; '.join(bad_req[:3]))
(OUT / 'thirds-chain-browser.json').write_text(json.dumps({'checks': checks, 'failures': fails}, indent=1))
print(f'{len(checks)} checks, {len(fails)} failures'); [print('FAIL', f) for f in fails]
sys.exit(1 if fails else 0)
