"""CGTS Sprint 01 — sequential learner walkthrough (CGTS-01D acceptance).

  ~/queen-city-redline/.venv-crawl4ai/bin/python tests/browser/cgts_walkthrough.py http://127.0.0.1:3391 OUT_DIR

Starts on the channel page, goes to Sprint 01, opens Practice 1 from the Practice entry and follows the Practice-only
Next link through all 14 sessions (CGTS-01F: Practice · Lesson N = the former Day N). Then checks the independent
Learning path (Learning · Lesson 1 ⇄ Practice 1 and back), direct URLs, the former /day-NN addresses, keyboard use of
the Learning/Practice switch and the week-grouped lists at 320 px.
On each day it reads only the *visible* lesson text (optional readings stay closed) and checks that course
identifiers are not used before the day that teaches them, that no early piece assignment appears, and that the
old textbook-plus-practice primary path is gone. Screenshots of each day at 1440 and the mobile contents at 390.
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE, OUT = sys.argv[1].rstrip('/'), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
CH = '/curriculum/classical-guitar-trance'
SP = CH + '/track-01/phase-01/sprint-01'
# identifier: (pattern, first day it may appear in visible main text)
FIRST = {
    'B0': (r'\bB0\b', 1), 'M/R0': (r'M/R0', 2), 'R0': (r'\bR0\b', 2), 'M-home': (r'M-home', 4), 'R1': (r'\bR1\b', 5),
    'son clave': (r'clave', 5), 'R2/R3': (r'\bR[23]\b', 9), 'B1': (r'\bB1\b', 10), 'M-middle': (r'M-middle', 11),
    'Em/Cmaj7': (r'Cmaj7', 11), 'stop map': (r'stop-placement map|stop map', 9),
    # Daily manual v3.1 (Dec 18): rhythm literacy and the Em↔C comparison, each defined before use.
    'Lap Map': (r'Lap Map', 1), 'ta ka': (r'\bta ka\b', 1), 'ta ki ta': (r'ta ki ta', 2), 'half note': (r'half note', 2),
    'dotted value': (r'\bdotted\b', 5), 'tie': (r'\bties?\b|\btied\b', 5), 'm8M/M4m': (r'm8M|M4m', 4), 'C/G': (r'\bC/G\b', 4),
}
# Core notation illustrations: day → figure ids expected in the main lesson, in this order.
NOTATION = {1: ['CGN-01'], 2: ['CGN-02'], 5: ['CGN-03'], 6: ['CGN-04'], 9: ['CGN-05'], 12: ['CGN-06']}
ROOT = Path(__file__).resolve().parents[2]
PROV = json.loads((ROOT / 'lib/cgts/source/PROVENANCE.json').read_text())
PUBLISHED = sorted(int(f['file'][9:11]) for f in PROV['files'] if re.match(r'^learning-\d\d\.md$', f['file']))
LMETA = {n: json.loads((ROOT / f'lib/cgts/source/learning-{n:02d}.meta.json').read_text()) for n in PUBLISHED}
TITLES = {}
# Identifier → first Learning lesson that may name it (sequencing audit v3.1, CGTS-01G §3).
LEARN_FIRST = [(r'half notes?\b', 2, re.I), (r'\bM/R0\b', 2, 0), (r'\bR0\b', 2, 0), (r'ta ki ta', 2, re.I), (r'\bM-home\b', 4, 0), (r'\bm8M\b|\bM4m\b', 4, 0),
               (r'\bR1\b', 5, 0), (r'\bdotted\b', 5, re.I), (r'\bties?\b|\btied\b', 5, re.I), (r'\bclave\b', 5, re.I), (r'\bR2\b|\bR3\b', 9, 0),
               (r'stop(-placement)? map', 9, re.I), (r'\bB1\b', 10, 0), (r'\bM-middle\b', 11, 0), (r'\bCmaj7\b', 11, 0)]
OLD_PATH = [r'Start Chapter 1', r'Week 1 practice path', r'Reading focus', r'Play — exact exercises', r'Two suggested practice weeks']

report = {'path': [], 'first_use': {}, 'violations': [], 'old_path_hits': [], 'mobile': {}}
with sync_playwright() as pw:
    br = pw.chromium.launch()
    page = br.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE + CH, wait_until='networkidle')
    page.click('text=Start with Track 01')
    page.wait_for_url(BASE + CH + '/track-01')
    page.goto(BASE + SP, wait_until='networkidle')
    sprint_text = page.inner_text('#cg-content')
    report['old_path_hits'] += [p for p in OLD_PATH if re.search(p, sprint_text)]
    page.click('.cg-entry >> text=Practice 1 —')
    for n in range(1, 15):
        url = f'{BASE}{SP}/practice/lesson-{n:02d}'
        page.wait_for_url(url, timeout=15000)
        page.wait_for_load_state('networkidle')
        h1 = page.inner_text('h1')
        visible = page.inner_text('#cg-content')
        # Main lesson only: drop the optional readings, the in-page contents box and the prerequisite line (which
        # legitimately names earlier identifiers), then read what a learner sees.
        main = page.evaluate("""() => {
          const c = document.querySelector('#cg-content').cloneNode(true)
          c.querySelectorAll('details, nav, .cg-lessonhead__recall, .cg-prevnext, .cg-pair').forEach(e => e.remove())
          document.body.appendChild(c); const t = c.innerText; c.remove(); return t
        }""")
        report.setdefault('main_chars', {})[n] = len(main)
        # Inline images in reading order: id, inside an optional reading?, loaded?, before the guitar heading?
        imgs = page.evaluate("""async () => {
          const out = []
          const g = [...document.querySelectorAll('#cg-content h2, #cg-content h3, #cg-content h4')].find(h => h.textContent.trim() === 'At the guitar')
          for (const f of document.querySelectorAll('#cg-content .cg-inline-fig')) {
            const i = f.querySelector('img'); i.loading = 'eager'; f.scrollIntoView()
            if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 5000) })
            out.push({ id: f.id, optional: !!f.closest('details'), loaded: i.naturalWidth > 0,
                       beforeGuitar: !!g && !!(f.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING), alt: i.alt.length })
          }
          return out
        }""")
        report.setdefault('images', {})[n] = imgs
        cgn = [x['id'].replace('fig-', '') for x in imgs if 'CGN' in x['id']]
        if cgn != NOTATION.get(n, []):
            report['violations'].append(f'Day {n}: notation sequence {cgn} != {NOTATION.get(n, [])}')
        for x in imgs:
            if not x['loaded'] or x['alt'] < 20: report['violations'].append(f'Day {n}: image {x["id"]} not loaded or no alt')
            if 'CGN' in x['id'] and (x['optional'] or not x['beforeGuitar']):
                report['violations'].append(f'Day {n}: {x["id"]} optional or after the guitar application')
        for ident, (rx, day) in FIRST.items():
            if re.search(rx, main) and ident not in report['first_use']:
                report['first_use'][ident] = n
                if n < day:
                    report['violations'].append(f'{ident} visible on Day {n}, taught Day {day}')
        if n < 7 and re.search(r'^\s*Bars?\s+Bass\s+Melody', main, flags=re.M):
            report['violations'].append(f'route table visible on Day {n}')
        report['old_path_hits'] += [f'day {n}: {p}' for p in OLD_PATH if re.search(p, visible)]
        current = page.locator('.cg-frame__side a[aria-current="page"]').all_inner_texts()
        nxt = page.locator('a[rel="next"]').first
        report['path'].append({'day': n, 'url': page.url.replace(BASE, ''), 'h1': h1, 'sidebar_current': current, 'next': nxt.get_attribute('href'),
                               'stream_current': page.locator('.cg-stream a[aria-current="page"] .cg-stream__k').all_inner_texts()})
        page.screenshot(path=str(OUT / f'walk_day{n:02d}_1440.png'))
        nxt.click()
    page.wait_for_url(re.compile(re.escape(BASE + SP) + r'(#readiness)?$'), timeout=15000)
    report['after_day14'] = page.url.replace(BASE, '')
    # Mobile contents on a day page: native disclosure grouped by week, current day marked.
    m = br.new_page(viewport={'width': 390, 'height': 844})
    m.goto(f'{BASE}{SP}/day-09', wait_until='networkidle')
    m.click('.cg-frame__mobile-toc > summary')
    report['mobile'] = {
        'groups': m.locator('.cg-frame__mobile-toc .cg-toc__group').all_inner_texts(),
        'current': m.locator('.cg-frame__mobile-toc a[aria-current="page"]').all_inner_texts(),
        'overflow': m.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth'),
    }
    m.screenshot(path=str(OUT / 'walk_mobile_contents_day09_390.png'))

    # ---- Learning path (independent): Sprint → Learning · Lesson 1 → Practice 1 → back -----------------------------
    L = {'steps': []}
    page.goto(BASE + SP, wait_until='networkidle')
    page.click('.cg-entry >> text=Lesson 1 —'); page.wait_for_url(BASE + SP + '/learn/lesson-01'); L['steps'].append('sprint→learning 1')
    L['h1'] = page.inner_text('h1')
    L['sidebar_current'] = page.locator('.cg-frame__side a[aria-current="page"]').all_inner_texts()
    L['stream_current'] = page.locator('.cg-stream a[aria-current="page"] .cg-stream__k').all_inner_texts()
    L['text_chars'] = len(page.inner_text('#cg-content'))
    L['sections'] = page.locator('#cg-content h2').all_inner_texts()
    for sel in ['.cg-lfig img', '.cg-listen']:
        L[sel] = page.locator(sel).count()
    imgs_ok = page.evaluate("""async () => { const r = []; for (const i of document.querySelectorAll('#cg-content img')) { i.loading='eager'; i.scrollIntoView();
        if (!i.complete) await new Promise(x => { i.onload = i.onerror = x; setTimeout(x, 5000) }); r.push(i.naturalWidth > 0) } return r }""")
    L['images_loaded'] = f'{sum(imgs_ok)}/{len(imgs_ok)}'
    page.screenshot(path=str(OUT / 'learning01_top_1440.png'))
    page.click('.cg-pair >> text=Go to Practice 1'); page.wait_for_url(BASE + SP + '/practice/lesson-01'); L['steps'].append('learning 1→practice 1')
    page.go_back(); page.wait_for_url(BASE + SP + '/learn/lesson-01'); L['steps'].append('back→learning 1')
    page.go_forward(); page.wait_for_url(BASE + SP + '/practice/lesson-01'); L['steps'].append('forward→practice 1')
    page.click('.cg-pair >> text=Learning · Lesson 1 — The sound of a musical anchor'); page.wait_for_url(BASE + SP + '/learn/lesson-01'); L['steps'].append('practice 1→learning 1')
    page.click('.cg-pair__links >> text=At the guitar (B0)'); page.wait_for_url(BASE + SP + '/practice/lesson-01#at-the-guitar'); L['steps'].append('concept→exercise anchor')
    L['anchor_target_visible'] = page.evaluate("(() => { const r = document.getElementById('at-the-guitar').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight })()")
    page.click('.cg-pair__links >> text=Ploger’s Lap Map'); page.wait_for_url(BASE + SP + '/learn/lesson-01#lap-map'); L['steps'].append('exercise→concept anchor')
    # Learning index: Lesson 1 only clickable; 2–14 honestly unpublished; no link to an unpublished Learning page.
    page.goto(BASE + SP + '/learn', wait_until='networkidle')
    L['index_learning_links'] = page.locator('#cg-content a[href*="/learn/lesson-"]').evaluate_all('els => [...new Set(els.map(e => e.getAttribute("href").split("#")[0]))]')  # recall-card links (#recall-…) point into the same pages
    L['index_pending'] = page.locator('.cg-daylist--pending').count()
    # Practice directly, without Learning: index → Practice 3 → Next → back; then reopen Learning 1 by URL.
    page.goto(BASE + SP + '/practice', wait_until='networkidle')
    page.click('#cg-content >> text=Practice 3 —'); page.wait_for_url(BASE + SP + '/practice/lesson-03')
    page.click('a[rel="next"]'); page.wait_for_url(BASE + SP + '/practice/lesson-04')
    page.go_back(); page.wait_for_url(BASE + SP + '/practice/lesson-03'); L['steps'].append('practice index→3→4→back')
    L['practice3_learning_state'] = page.inner_text('.cg-pair')
    page.goto(BASE + SP + '/learn/lesson-01', wait_until='networkidle'); L['steps'].append('direct learning 1')
    # Keyboard: Tab to the stream switch and activate Practice with Enter.
    page.focus('.cg-stream a:not([aria-current])'); page.keyboard.press('Enter'); page.wait_for_url(BASE + SP + '/practice/lesson-01')
    L['keyboard_switch'] = True
    # Learning-only progression: Learning index → Lesson 1 → Next … through every published lesson.
    page.goto(BASE + SP + '/learn', wait_until='networkidle')
    page.click('#cg-content .cg-actions >> text=Read Lesson 1')
    seq = []
    for n in PUBLISHED:
        page.wait_for_url(f'{BASE}{SP}/learn/lesson-{n:02d}', timeout=15000); page.wait_for_load_state('networkidle')
        txt = page.inner_text('#cg-content')
        loaded = page.evaluate("""async () => { const r = []; for (const i of document.querySelectorAll('#cg-content img')) { i.loading='eager'; i.scrollIntoView();
            if (!i.complete) await new Promise(x => { i.onload = i.onerror = x; setTimeout(x, 5000) }); r.push(i.naturalWidth > 0) } return r }""")
        early = [rx for rx, first, fl in LEARN_FIRST if n < first and re.search(rx, txt, fl)]
        rec = {'n': n, 'h1': page.inner_text('h1'), 'stream': page.locator('.cg-stream a[aria-current="page"] .cg-stream__k').all_inner_texts(),
               'sidebar': page.locator('.cg-frame__side a[aria-current="page"]').all_inner_texts(), 'images': f'{sum(loaded)}/{len(loaded)}',
               'figures': page.locator('.cg-lfig').count(), 'figures_meta': len(LMETA[n]['figures']), 'stations': page.locator('.cg-listen').count(),
               'stations_meta': len(LMETA[n]['stations']), 'practice_pair': page.locator(f'.cg-pair a[href$="/practice/lesson-{n:02d}"]').count() > 0,
               'early_identifiers': early, 'chars': len(txt)}
        seq.append(rec)
        if early: report['violations'].append(f'Learning {n}: {early} named before taught')
        nxt = page.locator('a[rel="next"]')
        if n != PUBLISHED[-1]:
            nxt.first.click()
    L['learning_sequence'] = seq
    L['pageerrors'] = list(errors)
    report['learning'] = L
    # Former /day-NN addresses: same session, figures and anchors still resolve.
    legacy = []
    for n in range(1, 15):
        r = page.goto(f'{BASE}{SP}/day-{n:02d}#fig-CGN-01' if n == 1 else f'{BASE}{SP}/day-{n:02d}', wait_until='domcontentloaded')
        legacy.append({'n': n, 'status': r.status, 'h1': page.inner_text('h1'), 'canonical': page.evaluate("document.querySelector('link[rel=canonical]')?.getAttribute('href') || ''")})
    report['legacy'] = legacy
    # 320 px: both week-grouped stream lists in the compact contents, current lesson marked.
    m3 = br.new_page(viewport={'width': 320, 'height': 640})
    m3.goto(f'{BASE}{SP}/learn/lesson-01', wait_until='networkidle')
    m3.click('.cg-frame__mobile-toc > summary')
    report['mobile320'] = {
        'streams': m3.locator('.cg-frame__mobile-toc .cg-toc__stream').all_inner_texts(),
        'current': m3.locator('.cg-frame__mobile-toc a[aria-current="page"]').all_inner_texts(),
        'pending': m3.locator('.cg-frame__mobile-toc .cg-toc__pending').all_inner_texts(),
        'practice_links': m3.locator('.cg-frame__mobile-toc a[href*="/practice/lesson-"]').count(),
        'overflow': m3.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth'),
    }
    m3.screenshot(path=str(OUT / 'mobile320_learning_contents.png'))
    m3.locator('.cg-frame__mobile-toc > summary').click()
    m3.screenshot(path=str(OUT / 'mobile320_learning01_top.png'))
    report['pageerrors'] = errors
    br.close()

L = report['learning']
ok = (not report['violations'] and not report['old_path_hits'] and not report['pageerrors'] and len(report['path']) == 14
      and all(p['url'] == f'{SP}/practice/lesson-{p["day"]:02d}' and p['stream_current'] == ['Practice'] for p in report['path'])
      and report['after_day14'].startswith(SP) and not report['mobile']['overflow']
      and L['h1'] == 'Learning · Lesson 1 — The sound of a musical anchor' and L['stream_current'] == ['Learning']
      and L['.cg-lfig img'] == 11 and L['.cg-listen'] == 3 and L['images_loaded'] == '11/11' and L['anchor_target_visible']
      and L['index_learning_links'] == [f'{SP}/learn/lesson-{n:02d}' for n in PUBLISHED] and L['index_pending'] == 14 - len(PUBLISHED)
      and (3 in PUBLISHED or 'not yet published' in L['practice3_learning_state'])
      and len(L['learning_sequence']) == len(PUBLISHED)
      and all(r['h1'].startswith(f'Learning · Lesson {r["n"]} — ') and r['stream'] == ['Learning'] and r['figures'] == r['figures_meta']
              and r['stations'] == r['stations_meta'] and r['practice_pair'] and r['images'].split('/')[0] == r['images'].split('/')[1] for r in L['learning_sequence'])
      and all(x['status'] == 200 and x['h1'].startswith(f'Practice · Lesson {x["n"]} — ') and x['canonical'].endswith(f'/practice/lesson-{x["n"]:02d}') for x in report['legacy'])
      and report['mobile320']['streams'] and not report['mobile320']['overflow'] and report['mobile320']['practice_links'] == 14
      and any('Lesson 1' in c for c in report['mobile320']['current']))
(OUT / 'walkthrough.json').write_text(json.dumps(report, indent=1))
print(json.dumps({k: report[k] for k in ('first_use', 'violations', 'old_path_hits', 'after_day14', 'mobile', 'pageerrors', 'learning', 'mobile320')}, indent=1))
print('legacy:', [(x['n'], x['status'], x['canonical'][-17:]) for x in report['legacy']])
print('path:', [(p['day'], p['h1'][:40], p['sidebar_current']) for p in report['path']])
sys.exit(0 if ok else 1)
