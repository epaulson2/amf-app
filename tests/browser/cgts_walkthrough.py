"""CGTS Sprint 01 — sequential learner walkthrough (CGTS-01D acceptance).

  ~/queen-city-redline/.venv-crawl4ai/bin/python tests/browser/cgts_walkthrough.py http://127.0.0.1:3391 OUT_DIR

Starts on the channel page, goes to Sprint 01, clicks "Start Day 1" and follows the Next link through all 14 days.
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
}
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
    page.click('.cg-actions >> text=Start Day 1')
    for n in range(1, 15):
        url = f'{BASE}{SP}/day-{n:02d}'
        page.wait_for_url(url, timeout=15000)
        page.wait_for_load_state('networkidle')
        h1 = page.inner_text('h1')
        visible = page.inner_text('#cg-content')
        # Main lesson only: drop the optional readings, the in-page contents box and the prerequisite line (which
        # legitimately names earlier identifiers), then read what a learner sees.
        main = page.evaluate("""() => {
          const c = document.querySelector('#cg-content').cloneNode(true)
          c.querySelectorAll('details, nav, .cg-lessonhead__recall, .cg-prevnext').forEach(e => e.remove())
          document.body.appendChild(c); const t = c.innerText; c.remove(); return t
        }""")
        report.setdefault('main_chars', {})[n] = len(main)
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
        report['path'].append({'day': n, 'url': page.url.replace(BASE, ''), 'h1': h1, 'sidebar_current': current, 'next': nxt.get_attribute('href')})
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
    report['pageerrors'] = errors
    br.close()

ok = (not report['violations'] and not report['old_path_hits'] and not report['pageerrors'] and len(report['path']) == 14
      and all(p['url'] == f'{SP}/day-{p["day"]:02d}' for p in report['path']) and report['after_day14'].startswith(SP)
      and not report['mobile']['overflow'])
(OUT / 'walkthrough.json').write_text(json.dumps(report, indent=1))
print(json.dumps({k: report[k] for k in ('first_use', 'violations', 'old_path_hits', 'after_day14', 'mobile', 'pageerrors')}, indent=1))
print('path:', [(p['day'], p['h1'][:40], p['sidebar_current']) for p in report['path']])
sys.exit(0 if ok else 1)
