"""Browser acceptance for Piano Rediscovery PR-01-L01 (desktop 1280, phones 390/320).

    python tests/browser/piano_rediscovery_browser.py <base-url> <out-dir>

Checks routes, 404s, engraved scores (live and no-JS), listening controls and sustained-note highlighting, no
auto-play, the video (MP4/captions/poster/transcript), downloads, workbook pages, internal links, print, layout
overflow, console/network errors and privacy; saves screenshots. Exit status 1 on any failure.
"""
import json, sys, urllib.error, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

base, out = sys.argv[1].rstrip('/'), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
B = '/curriculum/piano-rediscovery'
HUB, LEARN, PRACTICE, WB = B, f'{B}/track-01/sprint-01/learn/lesson-01', f'{B}/track-01/sprint-01/practice/lesson-01', f'{B}/track-01/sprint-01/practice/lesson-01/workbook'
ROUTES = [HUB, LEARN, PRACTICE, WB]
WIDTHS = [1280, 390, 320]
SECTIONS = ['invitation', 'reading-and-creating', 'pulse-and-ostinato', 'three-notes', 'independence', 'home-explore-return',
            'bridge-to-beethoven', 'practice-1', 'video', 'sources']
SCORES = ['e01', 'e02', 'e03', 'e04', 'e05', 'ref01']
results, fails = [], []


def check(name, ok, detail=''):
    results.append({'check': name, 'ok': bool(ok), 'detail': detail})
    if not ok:
        fails.append(name); print('FAIL', name, detail)


def status(path):
    try:
        with urllib.request.urlopen(base + path) as r:
            return r.status, r.headers.get('content-type', ''), len(r.read())
    except urllib.error.HTTPError as e:
        return e.code, '', 0


for missing in [f'{B}/nope', f'{B}/track-01/sprint-01/learn/lesson-02', f'{B}/track-01/sprint-01/practice/lesson-02']:
    check(f"404 {missing}", status(missing)[0] == 404)
for path, ctype in [('/piano-rediscovery/pr-01-l01/PR-01-L01-video.mp4', 'video/mp4'), ('/piano-rediscovery/pr-01-l01/PR-01-L01-video.en.vtt', 'text/vtt'),
                    ('/piano-rediscovery/pr-01-l01/PR-01-L01-practice-workbook.pdf', 'application/pdf'), ('/piano-rediscovery/pr-01-l01/PR-01-L01-video-poster.png', 'image/png')]:
    st, ct, n = status(path)
    check(f'asset {path.rsplit("/", 1)[1]}', st == 200 and ct.startswith(ctype) and n > 1000, f'{st} {ct} {n}')

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    links = set()
    for w in WIDTHS:
        ctx = b.new_context(viewport={'width': w, 'height': 900})
        for r in ROUTES:
            pg = ctx.new_page()
            errs, bad = [], []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('response', lambda resp: bad.append(f'{resp.status} {resp.url}') if resp.status >= 400 else None)
            resp = pg.goto(base + r, wait_until='networkidle')
            pg.wait_for_timeout(500)
            tag = f'{ {HUB: "hub", LEARN: "learn", PRACTICE: "practice", WB: "workbook"}[r] }@{w}'
            check(f'200 {tag}', resp.status == 200)
            check(f'one h1 {tag}', pg.locator('h1').count() == 1 if r != WB else pg.locator('h1').count() == 2)
            ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            check(f'no page overflow {tag}', ov <= 1 or r == WB, f'{ov}px')  # the print view is a fixed 8.5in sheet
            check(f'no console/page errors {tag}', not errs, '; '.join(errs)[:300])
            check(f'no failed requests {tag}', not bad, '; '.join(bad)[:300])
            check(f'images loaded {tag}', pg.evaluate("[...document.images].filter(i => i.loading !== 'lazy' || i.complete).every(i => !i.complete || i.naturalWidth > 0)"))
            text = pg.inner_text('body')
            check(f'privacy {tag}', 'Marilyn' not in text and 'marilyn' not in pg.content().lower())
            for h in pg.eval_on_selector_all('a[href^="/"]', 'as => as.map(a => a.getAttribute("href"))'):
                links.add(h.split('#')[0])
            if r in (LEARN, PRACTICE):
                pre = '' if r == LEARN else 'p-'
                ids = SCORES if r == LEARN else ['e01', 'e02', 'e03', 'e04', 'e05']
                pg.wait_for_function("[...document.querySelectorAll('.pr-player')].every(p => p.dataset.live === 'true')", timeout=10000)
                for s in ids:
                    fig = f'#{pre}score-{s}'
                    m = pg.evaluate(f"""(() => {{ const f = document.querySelector('{fig}'); const svg = f.querySelector('.pr-live svg');
                        const reg = f.querySelector('.pr-score__media'); const vb = svg.viewBox.baseVal;
                        return {{ staves: svg.querySelectorAll('.abcjs-staff').length, w: svg.getBoundingClientRect().width, regw: reg.clientWidth,
                                  scale: svg.getBoundingClientRect().width / vb.width, sw: reg.scrollWidth, buttons: f.querySelectorAll('.pr-controls button').length,
                                  lines: svg.querySelectorAll('.abcjs-l1').length > 0 }} }})()""")
                    check(f'{s} engraved grand staff {tag}', m['staves'] >= 2, json.dumps(m))
                    check(f'{s} fits without cropping {tag}', m['sw'] <= m['regw'] + 1 and m['w'] <= m['regw'] + 1, json.dumps(m))
                    check(f'{s} readable size (>= staff spacing 7.7px) {tag}', m['scale'] >= 0.99, f"scale {m['scale']:.2f}")
                    check(f'{s} controls {tag}', m['buttons'] >= 2)
                    if s == 'e05' and w <= 390:
                        check(f'e05 wraps into systems on phones {tag}', m['lines'])
                if r == LEARN:
                    for sid in SECTIONS:
                        check(f'section #{sid} {tag}', pg.locator(f'#{sid}').count() == 1)
                    for e in ['e01', 'e02', 'e03', 'e04', 'e05']:
                        check(f'exercise anchor #{e} {tag}', pg.locator(f'#{e}').count() == 1)
                    v = pg.locator('video.pr-video__player')
                    check(f'video no autoplay, preload none {tag}', v.get_attribute('autoplay') is None and v.get_attribute('preload') == 'none')
                    check(f'video captions track {tag}', pg.locator('video track[kind=captions][srclang=en]').count() == 1)
                    check(f'video paused {tag}', pg.evaluate("document.querySelector('video').paused"))
                    check(f'transcript items {tag}', pg.locator('.pr-transcript li').count() == 17)
                    check(f'private passage map not linked {tag}', pg.locator('a[href*="passage-map"]').count() == 0 and 'not published on this site' in text)
                    check(f'source links {tag}', pg.locator('a[href^="https://commons.wikimedia.org/wiki/File:Sonata_quasi_una_fantasia.pdf"]').count() >= 1)
                else:
                    check(f'practice sections {tag}', all(pg.locator(f'#{x}').count() == 1 for x in ['steps', 'p-e01', 'p-e05', 'choice-1', 'choice-2', 'reflect', 'print']))
                check(f'nothing playing on load {tag}', pg.locator('.pr-controls button[aria-pressed=true]').count() == 0 and pg.locator('.pr-on').count() == 0)
            if r == WB:
                check(f'workbook pages {tag}', pg.locator('.wb-page').count() == 2)
                check(f'workbook scores {tag}', pg.locator('.wb-score svg').count() >= 4)
                marks = pg.locator('.wb-page--explore .wb-mark').all_inner_texts()
                check(f'workbook E05 Home/Explore/Return labels {tag}', marks == ['Home A', 'Explore B1', 'Return A', 'Explore B2', 'Return A'], str(marks))
                check(f'workbook two choice invitations {tag}', pg.locator('.wb-choice').count() == 2)
            if w in (1280, 390) or r == LEARN:
                pg.screenshot(path=str(out / f'{tag.replace("@", "-")}-top.png'))
            pg.close()
        ctx.close()

    # Playback: sustained-note highlighting, position readout, stop, keyboard, one example at a time
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    pg = ctx.new_page()
    pg.goto(base + LEARN, wait_until='networkidle')
    pg.wait_for_function("[...document.querySelectorAll('.pr-player')].every(p => p.dataset.live === 'true')")
    fig = pg.locator('#score-e05')
    fig.scroll_into_view_if_needed()
    btn = fig.locator('.pr-controls button', has_text='Play the whole loop')
    btn.focus(); pg.keyboard.press('Enter')
    pg.wait_for_function("document.querySelector('#score-e05 .pr-pos').textContent.includes('Bar 1 of 5 · beat 2')", timeout=8000)
    rh_lit = pg.evaluate("document.querySelectorAll('#score-e05 .pr-on.abcjs-v0, #score-e05 .abcjs-v0 .pr-on').length")
    check('half note stays lit on its second beat (E05 bar 1 beat 2)', rh_lit >= 1, str(rh_lit))
    check('play pressed state', btn.get_attribute('aria-pressed') == 'true')
    pg.wait_for_function("document.querySelector('#score-e05 .pr-pos').textContent.includes('Bar 2 of 5 · beat 3')", timeout=8000)
    lit = pg.evaluate("[...document.querySelectorAll('#score-e05 .pr-on')].length")
    check('notes highlighted during playback (bar 2)', lit >= 2, str(lit))
    fig.scroll_into_view_if_needed(); pg.wait_for_timeout(100)
    fig.screenshot(path=str(out / 'e05-playing-bar2-1280.png'))
    # starting another example stops this one
    pg.locator('#score-e01 .pr-controls button', has_text='Play Model A').click()
    pg.wait_for_timeout(300)
    check('one example at a time', btn.get_attribute('aria-pressed') == 'false' and 'another example' in pg.inner_text('#score-e05 .pr-status'))
    pg.locator('#score-e01 .pr-controls button.pr-stop').click()
    pg.wait_for_timeout(200)
    check('stop clears highlight', pg.locator('.pr-on').count() == 0)
    # REF01 triplets highlight, then finish
    pg.locator('#score-ref01 .pr-controls button', has_text='Play measure 1').click()
    pg.wait_for_timeout(1200)
    check('REF01 highlights during playback', pg.locator('#score-ref01 .pr-on').count() >= 2)
    pg.locator('#score-ref01').screenshot(path=str(out / 'ref01-playing-1280.png'))
    pg.wait_for_function("document.querySelector('#score-ref01 .pr-status').textContent.startsWith('Finished')", timeout=8000)
    check('REF01 finishes and clears', pg.locator('#score-ref01 .pr-on').count() == 0)
    # print: controls and video hidden, scores visible
    pg.emulate_media(media='print')
    check('print hides controls and video', pg.evaluate("getComputedStyle(document.querySelector('.pr-controls')).display === 'none' && getComputedStyle(document.querySelector('.pr-video')).display === 'none'"))
    check('print shows scores', pg.evaluate("getComputedStyle(document.querySelector('#score-e05')).display !== 'none'"))
    pg.pdf(path=str(out / 'learn-print.pdf'), format='Letter')
    ctx.close()


    # Anchor navigation clears the sticky site header at phone widths (the score is fully readable after a jump)
    for w in (390, 320):
        ctx = b.new_context(viewport={'width': w, 'height': 844})
        pg = ctx.new_page(); pg.goto(base + LEARN + '#score-e05', wait_until='networkidle'); pg.wait_for_timeout(600)
        pg.evaluate("location.hash = ''; location.hash = '#score-e05'"); pg.wait_for_timeout(400)
        r = pg.evaluate("""(() => { const nav = [...document.querySelectorAll('body > nav')].find(n => ['sticky', 'fixed'].includes(getComputedStyle(n).position));
            const nb = nav ? nav.getBoundingClientRect().bottom : 0; const f = document.querySelector('#score-e05').getBoundingClientRect();
            const svg = document.querySelector('#score-e05 .pr-live svg').getBoundingClientRect(); return { nb, fig: f.top, svg: svg.top } })()""")
        check(f'anchor #score-e05 clears sticky header @{w}', r['fig'] >= r['nb'] and r['svg'] > r['nb'], json.dumps(r))
        pg.screenshot(path=str(out / f'anchor-score-e05-{w}.png'))
        ctx.close()

    # Film: actual playback, seek, replay and captions in the browser (muted for automation; no autoplay on load)
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    pg = ctx.new_page(); pg.goto(base + LEARN, wait_until='networkidle')
    vtt = urllib.request.urlopen(base + '/piano-rediscovery/pr-01-l01/PR-01-L01-video.en.vtt').read().decode()
    cues = [c for c in vtt.split('\n\n')[1:] if '-->' in c]
    def secs(x):
        h, m, s_ = x.split(':'); return int(h) * 3600 + int(m) * 60 + float(s_)
    first = cues[0].split('\n'); t0, t1 = [secs(x.split(' ')[0]) for x in first[1].split(' --> ')]
    film = pg.evaluate("""async ([probe]) => {
        const v = document.querySelector('video.pr-video__player'); v.muted = true;
        const tr = v.textTracks[0]; tr.mode = 'showing';
        await v.play(); await new Promise(r => setTimeout(r, 1200));
        const advanced = v.currentTime; v.pause();
        const seekTo = async t => { v.currentTime = t; await new Promise(r => v.addEventListener('seeked', r, { once: true })) };
        await seekTo(probe); await new Promise(r => setTimeout(r, 300));
        const active = tr.activeCues ? [...tr.activeCues].map(c => c.text) : [];
        await seekTo(v.duration / 2); const mid = v.currentTime;
        await seekTo(Math.max(0, v.duration - 0.4)); await v.play();
        await new Promise(r => { if (v.ended) r(); else v.addEventListener('ended', r, { once: true }) });
        const ended = v.ended; await seekTo(0); await v.play(); await new Promise(r => setTimeout(r, 600)); const replay = v.currentTime; v.pause();
        return { advanced, active, mid, duration: v.duration, ended, replay, cues: tr.cues ? tr.cues.length : -1, w: v.videoWidth, h: v.videoHeight, err: v.error && v.error.code } }""", [(t0 + t1) / 2])
    check('film plays (currentTime advances)', film['advanced'] > 0.5, json.dumps(film)[:300])
    vs = [x for x in json.loads(Path('lib/piano-rediscovery/media.json').read_text())['video']['streams'] if x['type'] == 'video'][0]
    check(f"film decodes at {vs['width']}x{vs['height']} without media error", film['w'] == vs['width'] and film['h'] == vs['height'] and film['err'] is None, f"{film['w']}x{film['h']} err={film['err']}")
    check('film seek mid-way', abs(film['mid'] - film['duration'] / 2) < 0.6)
    check('film reaches end and replays', film['ended'] and film['replay'] > 0.2)
    check('captions loaded (all VTT cues)', film['cues'] == len(cues), f"{film['cues']} vs {len(cues)}")
    check('caption shown at its time matches the VTT dialogue', film['active'] and film['active'][0].replace('\n', ' ') == ' '.join(first[2:]).strip(), str(film['active'])[:200])
    ctx.close()

    # Phone screenshots of the scores
    for w in (390, 320):
        ctx = b.new_context(viewport={'width': w, 'height': 900})
        pg = ctx.new_page(); pg.goto(base + LEARN, wait_until='networkidle')
        pg.wait_for_function("[...document.querySelectorAll('.pr-player')].every(p => p.dataset.live === 'true')")
        # Element captures scroll the figure to the very top, under the sticky site header; un-stick the header for
        # these evidence captures only (real anchor scrolling is checked above with anchor-score-e05-*.png).
        pg.add_style_tag(content='body > nav { position: static !important; }')
        for s in ['e01', 'e05', 'ref01']:
            pg.locator(f'#score-{s}').scroll_into_view_if_needed(); pg.locator(f'#score-{s}').screenshot(path=str(out / f'learn-{s}-{w}.png'))
        pg.goto(base + PRACTICE, wait_until='networkidle'); pg.wait_for_timeout(500)
        pg.add_style_tag(content='body > nav { position: static !important; }')
        pg.locator('#p-e05').screenshot(path=str(out / f'practice-e05-{w}.png'))
        ctx.close()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    pg = ctx.new_page(); pg.goto(base + LEARN, wait_until='networkidle'); pg.wait_for_timeout(500)
    for s in ['e01', 'e05']:
        pg.locator(f'#score-{s}').scroll_into_view_if_needed(); pg.locator(f'#score-{s}').screenshot(path=str(out / f'learn-{s}-1280.png'))
    pg.locator('#video').scroll_into_view_if_needed(); pg.locator('#video').screenshot(path=str(out / 'learn-video-1280.png'))
    ctx.close()

    # JavaScript off: complete text and static engravings
    ctx = b.new_context(viewport={'width': 390, 'height': 900}, java_script_enabled=False)
    pg = ctx.new_page(); pg.goto(base + LEARN, wait_until='networkidle'); pg.wait_for_timeout(500)
    for sid in SECTIONS:
        check(f'no-JS section #{sid}', pg.locator(f'#{sid}').count() == 1)
    imgs = pg.evaluate("[...document.querySelectorAll('img.pr-static')].map(i => [i.alt.length, i.getAttribute('src')])")
    check('no-JS static engravings with text alternatives', len(imgs) == 6 and all(a > 60 for a, _ in imgs), str(imgs)[:200])
    pg.locator('#score-e05').scroll_into_view_if_needed(); pg.locator('#score-e05').screenshot(path=str(out / 'learn-e05-390-nojs.png'))
    ctx.close()
    b.close()

# Catalog and internal links
cur = urllib.request.urlopen(base + '/curriculum').read().decode()
check('catalog tile links the track', 'href="/curriculum/piano-rediscovery"' in cur)
for h in sorted(links):
    check(f'link {h}', status(h)[0] == 200)
(out / 'piano-rediscovery-browser.json').write_text(json.dumps({'checks': len(results), 'failures': fails, 'results': results}, indent=1))
print(f'{len(results)} checks, {len(fails)} failures')
sys.exit(1 if fails else 0)
