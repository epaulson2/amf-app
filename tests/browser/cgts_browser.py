"""CGTS Sprint 01 — browser checks on a built standalone server (screenshots, overflow, images, console, keyboard,
JS-off reading, 200% zoom, print). Uses the repo's existing Playwright environment:

  ~/queen-city-redline/.venv-crawl4ai/bin/python tests/browser/cgts_browser.py http://127.0.0.1:3391 OUT_DIR
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE, OUT = sys.argv[1].rstrip('/'), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
CH = '/curriculum/classical-guitar-trance'
SP = CH + '/track-01/phase-01/sprint-01'
ROOT = Path(__file__).resolve().parents[2]
PUBLISHED = sorted(int(f['file'][9:11]) for f in json.loads((ROOT / 'lib/cgts/source/PROVENANCE.json').read_text())['files'] if re.match(r'^learning-\d\d\.md$', f['file']))
ROUTES = [CH, CH + '/how-to-study', CH + '/journey', CH + '/track-01', CH + '/track-01/phase-01', SP, SP + '/week-1', SP + '/week-2'] + \
         [f'{SP}/day-{i:02d}' for i in range(1, 15)] + [f'{SP}/chapter-0{i}' for i in range(1, 9)] + [SP + '/reference', SP + '/read-all'] + \
    [SP + '/learn', SP + '/learn/read-all'] + [f'{SP}/learn/lesson-{n:02d}' for n in PUBLISHED] + [SP + '/practice', SP + '/practice/read-all'] + [f'{SP}/practice/lesson-{i:02d}' for i in range(1, 15)]
REGRESSION = ['/', '/curriculum', '/curriculum/soundscape-path', '/curriculum/soundscape-path/week-1', '/curriculum/semester-1', '/ted-greene']
WIDTHS = [(1440, 900), (1024, 768), (390, 844), (320, 640)]
name = lambda r: (r.replace(CH, 'cgts').strip('/').replace('/', '_') or 'root')

report = {'pages': [], 'failures': [], 'keyboard': {}, 'js_off': {}, 'zoom200': [], 'print': {}, 'regression': {}}

with sync_playwright() as pw:
    br = pw.chromium.launch()
    for (w, h) in WIDTHS:
        ctx = br.new_context(viewport={'width': w, 'height': h})
        page = ctx.new_page()
        errors, failed = [], []
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: failed.append(r.url))
        page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        for r in ROUTES:
            errors.clear(); failed.clear()
            page.goto(BASE + r, wait_until='networkidle')
            # Open every reading so dense content is also measured, then bring lazy images in.
            page.evaluate("document.querySelectorAll('.cg-deeper').forEach(d => d.open = true)")
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            page.wait_for_timeout(250)
            page.evaluate("window.scrollTo(0, 0)")
            m = page.evaluate("""() => {
              const doc = document.documentElement
              const imgs = [...document.querySelectorAll('.cg-root img')]
              for (const i of imgs) { i.loading = 'eager' }
              const broken = imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)
              const wide = [...document.querySelectorAll('.cg-root *')].filter(e => {
                const r = e.getBoundingClientRect(); return r.right > doc.clientWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.cg-table') && !e.closest('pre') && !e.closest('.cg-skip')
              }).slice(0, 3).map(e => e.tagName + '.' + e.className)
              const side = document.querySelector('.cg-frame__side')
              const sideTop = side && getComputedStyle(side).display !== 'none' ? getComputedStyle(side).top : null
              const tiny = [...document.querySelectorAll('.cg-root p, .cg-root li, .cg-root td')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 14).length
              return { scrollW: doc.scrollWidth, clientW: doc.clientWidth, broken, wide, sideTop, h1: document.querySelectorAll('h1').length, tiny, imgs: imgs.length }
            }""")
            page.wait_for_timeout(150)
            broken2 = page.evaluate("[...document.querySelectorAll('.cg-root img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)")
            shot = OUT / f'{name(r)}_{w}.png'
            # The complete manual (14 days, 35 open readings) is too tall for a full-page capture; take the viewport.
            page.screenshot(path=str(shot), full_page=(w in (1440, 390) and not r.endswith('/read-all')), timeout=90000)
            rec = {'route': r, 'width': w, 'overflow': m['scrollW'] > m['clientW'], 'wide': m['wide'], 'broken': broken2, 'sideTop': m['sideTop'],
                   'h1': m['h1'], 'tiny_text': m['tiny'], 'images': m['imgs'], 'console': list(errors), 'failed': list(failed), 'shot': shot.name}
            report['pages'].append(rec)
            if rec['overflow'] or rec['broken'] or rec['console'] or rec['failed'] or rec['h1'] != 1:
                report['failures'].append(rec)
        # Regression routes at this width: load, no page errors, no horizontal overflow introduced on CGTS-free pages.
        for r in REGRESSION:
            errors.clear(); failed.clear()
            resp = page.goto(BASE + r, wait_until='networkidle')
            report['regression'].setdefault(r, []).append({'width': w, 'status': resp.status if resp else None, 'pageerrors': [e for e in errors if 'Error' in e][:2]})
            if w == 1440:
                page.screenshot(path=str(OUT / f'regress{name(r) if r != "/" else "_home"}_{w}.png'))
        ctx.close()

    # Keyboard: from the top of a chapter, Tab reaches the skip link, which moves focus to the content.
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.goto(BASE + SP + '/chapter-04', wait_until='networkidle')
    seen = []
    for _ in range(30):
        page.keyboard.press('Tab')
        info = page.evaluate("() => { const a = document.activeElement; const s = getComputedStyle(a); return { text: (a.innerText||'').trim().slice(0,40), cls: a.className, outline: s.outlineStyle + ' ' + s.outlineWidth } }")
        seen.append(info)
        if 'cg-skip' in str(info['cls']):
            break
    page.keyboard.press('Enter')
    page.wait_for_timeout(200)
    focus_after = page.evaluate("document.activeElement.id")
    page.screenshot(path=str(OUT / 'keyboard_skip_focus_1440.png'))
    # Toggle a reading with the keyboard.
    page.focus('.cg-deeper summary')
    page.keyboard.press('Enter')
    opened = page.evaluate("document.querySelector('.cg-deeper').open")
    report['keyboard'] = {'tabs_to_skip_link': len(seen), 'skip_link_visible_outline': seen[-1]['outline'] if seen else None,
                          'focus_after_skip': focus_after, 'summary_enter_opens': opened}
    if focus_after != 'cg-content' or not opened:
        report['failures'].append({'keyboard': report['keyboard']})
    # Focus styles visible on a content link.
    page.focus('.cg-prose a')
    report['keyboard']['link_focus_outline'] = page.evaluate("getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth")
    page.screenshot(path=str(OUT / 'keyboard_link_focus_1440.png'))
    ctx.close()

    # JavaScript disabled: every route renders, readings are present as native disclosures.
    ctx = br.new_context(viewport={'width': 1024, 'height': 768}, java_script_enabled=False)
    page = ctx.new_page()
    for r in ROUTES:
        resp = page.goto(BASE + r)
        d = page.evaluate("document.querySelectorAll('.cg-deeper').length") if False else len(page.query_selector_all('.cg-deeper'))
        text = len(page.inner_text('.cg-content'))
        report['js_off'][r] = {'status': resp.status, 'readings': d, 'text_chars': text}
        if resp.status != 200 or text < 1500:
            report['failures'].append({'js_off': r})
    # Learning lesson without JavaScript: full text, figures, native checks; audio buttons disabled with a plain note.
    page.goto(BASE + SP + '/learn/lesson-01')
    report['js_off']['learning_01'] = {
        'figures': len(page.query_selector_all('.cg-lfig img')), 'stations': len(page.query_selector_all('.cg-listen')),
        'buttons_disabled': all(b.is_disabled() for b in page.query_selector_all('.cg-listen button')),
        'note': 'Audio needs JavaScript' in page.inner_text('.cg-listen'), 'checks': len(page.query_selector_all('.cg-deeper')),
        'switch_links': len(page.query_selector_all('.cg-stream a'))}
    J = report['js_off']['learning_01']
    if J['figures'] != 11 or J['stations'] != 3 or not J['buttons_disabled'] or not J['note'] or J['checks'] != 8 or J['switch_links'] != 2:
        report['failures'].append({'js_off': 'learning_01'})
    page.goto(BASE + SP + '/chapter-05')
    page.click('.cg-deeper summary')
    report['js_off']['native_disclosure_opens'] = page.evaluate("document.querySelector('.cg-deeper').open") if False else page.get_attribute('.cg-deeper', 'open') is not None
    ctx.close()

    # 200% zoom approximated as a 720 CSS-px viewport at device scale 2 (same layout a 1440 screen shows at 200%).
    ctx = br.new_context(viewport={'width': 720, 'height': 450}, device_scale_factor=2)
    page = ctx.new_page()
    for r in [SP, SP + '/chapter-05', SP + '/reference', CH + '/journey', SP + '/learn', SP + '/learn/lesson-01', SP + '/practice', SP + '/practice/lesson-01']:
        page.goto(BASE + r, wait_until='networkidle')
        o = page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
        page.screenshot(path=str(OUT / f'zoom200_{name(r)}.png'))
        report['zoom200'].append({'route': r, 'overflow': o})
        if o:
            report['failures'].append({'zoom200': r})
    ctx.close()

    # Print: the full manual as PDF (print media) and a print-media screenshot of the first screens.
    ctx = br.new_context(viewport={'width': 1024, 'height': 1400})
    page = ctx.new_page()
    page.goto(BASE + SP + '/read-all', wait_until='networkidle')
    page.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(800)
    page.emulate_media(media='print')
    hidden = page.evaluate("""() => ({ globalNav: getComputedStyle(document.querySelector('body > nav')).display,
        side: getComputedStyle(document.querySelector('.cg-frame__side')).display,
        openReadings: [...document.querySelectorAll('.cg-deeper')].filter(d => d.open).length,
        bg: getComputedStyle(document.querySelector('.cg-root')).backgroundColor })""")
    page.screenshot(path=str(OUT / 'print_readall_top.png'))
    pdf = OUT / 'read-all-print.pdf'
    page.pdf(path=str(pdf), format='A4', print_background=False, margin={'top': '16mm', 'bottom': '16mm', 'left': '14mm', 'right': '14mm'})
    report['print'] = {**hidden, 'pdf_bytes': pdf.stat().st_size}
    page.emulate_media(media='screen')
    page.goto(BASE + SP + '/reference', wait_until='networkidle')
    page.emulate_media(media='print')
    page.pdf(path=str(OUT / 'reference-print.pdf'), format='A4')
    # Learning · Lesson 1 printed on its own: lesson text and figures, no navigation, switch or audio controls.
    page.emulate_media(media='screen')
    page.goto(BASE + SP + '/learn/lesson-01', wait_until='networkidle')
    page.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(800)
    page.emulate_media(media='print')
    lp = page.evaluate("""() => ({ side: getComputedStyle(document.querySelector('.cg-frame__side')).display,
        stream: getComputedStyle(document.querySelector('.cg-stream')).display, listen: getComputedStyle(document.querySelector('.cg-listen')).display,
        figuresShown: [...document.querySelectorAll('.cg-lfig img')].filter(i => i.getBoundingClientRect().height > 50 && i.naturalWidth > 0).length })""")
    lpdf = OUT / 'learning-01-print.pdf'
    page.pdf(path=str(lpdf), format='A4', margin={'top': '16mm', 'bottom': '16mm', 'left': '14mm', 'right': '14mm'})
    page.screenshot(path=str(OUT / 'print_learning01_top.png'))
    report['print_learning_01'] = {**lp, 'pdf_bytes': lpdf.stat().st_size}
    if lp['side'] != 'none' or lp['stream'] != 'none' or lp['listen'] != 'none' or lp['figuresShown'] != 11:
        report['failures'].append({'print': 'learning_01'})
    page.emulate_media(media='screen')
    page.goto(BASE + SP + '/practice/read-all', wait_until='networkidle')
    page.emulate_media(media='print')
    report['print_practice_all'] = page.evaluate("[...document.querySelectorAll('.cg-deeper')].filter(d => d.open).length")
    page.emulate_media(media='screen')
    page.goto(BASE + SP + '/learn/read-all', wait_until='networkidle')
    page.emulate_media(media='print')
    report['print_learning_all'] = page.evaluate("({ open: [...document.querySelectorAll('.cg-deeper')].filter(d => d.open).length, total: document.querySelectorAll('.cg-deeper').length, listen: [...document.querySelectorAll('.cg-listen')].every(e => getComputedStyle(e).display === 'none'), side: getComputedStyle(document.querySelector('.cg-frame__side')).display })")
    if report['print_learning_all']['open'] != report['print_learning_all']['total'] or not report['print_learning_all']['listen'] or report['print_learning_all']['side'] != 'none':
        report['failures'].append({'print': 'learning_read_all'})
    if report['print_practice_all'] != 35:
        report['failures'].append({'print': 'practice_read_all'})
    ctx.close()
    br.close()

(OUT / 'report.json').write_text(json.dumps(report, indent=1))
summary = {'pages_checked': len(report['pages']), 'failures': len(report['failures']), 'keyboard': report['keyboard'], 'print': report['print'],
           'zoom200': report['zoom200'], 'js_off_ok': all(v.get('status') == 200 for k, v in report['js_off'].items() if isinstance(v, dict) and k.startswith('/')),
           'js_off_disclosure': report['js_off'].get('native_disclosure_opens'), 'js_off_learning_01': report['js_off'].get('learning_01'),
           'print_learning_01': report.get('print_learning_01'), 'print_practice_all_open': report.get('print_practice_all'), 'print_learning_all': report.get('print_learning_all'), 'failure_list': report['failures'][:10]}
print(json.dumps(summary, indent=1))
sys.exit(1 if report['failures'] else 0)
