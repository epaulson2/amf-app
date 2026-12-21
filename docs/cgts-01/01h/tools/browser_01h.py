"""CGTS-01H targeted browser verification (F05 playback behavior, F08 wide figures, F09 reading path, F10 recall cards).
    python browser_01h.py <base url> <out dir>
Writes <out>/browser-01h.json and screenshots. Exit 1 on any failed check."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/')
OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
S = '/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01'
L = lambda n: f'{BASE}{S}/learn/lesson-{n:02d}'
checks, fails = [], []


def check(name, ok, detail=''):
    checks.append({'check': name, 'ok': bool(ok), 'detail': detail})
    if not ok: fails.append(name)


with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    errs = []
    # ---- F09 / F10 on every lesson, desktop
    pg = br.new_page(viewport={'width': 1280, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
    for n in range(1, 15):
        pg.goto(L(n), wait_until='networkidle')
        path = pg.locator('.cg-path').count()
        check(f'L{n} reading path box {"absent (locked Lesson 1)" if n == 1 else "present"}', path == (0 if n == 1 else 1))
        if n > 1:
            txt = pg.locator('.cg-path').inner_text()
            check(f'L{n} path names Practice start and no-mandate sentence', f'Practice {n}' in txt and 'Nothing here has to be finished' in txt, txt[:160])
            for a in pg.locator('.cg-path a[href^="#"]').all():
                h = a.get_attribute('href')[1:]
                check(f'L{n} path link #{h} resolves', pg.locator(f'[id="{h}"]').count() == 1)
        opt_badges = pg.locator('h2 .cg-h__badge').count(); opt_toc = pg.locator('.cg-ontoc__opt').count()
        check(f'L{n} optional badges match contents marks', opt_badges == opt_toc, f'{opt_badges} badges')
        kick = [k.strip() for k in pg.locator('.cg-deeper__kicker').all_text_contents()]
        checks_n = sum(k.startswith('Check') for k in kick); deeper_n = sum(k.startswith('Deeper') for k in kick)
        check(f'L{n} disclosures labelled (checks {checks_n}, deeper {deeper_n})', checks_n + deeper_n == len(kick) and checks_n > 0)
        rc = pg.locator('.cg-recall').count()
        if rc:
            check(f'L{n} recall cards visible ({rc})', all(r.is_visible() for r in pg.locator('.cg-recall').all()))
        many = pg.locator('.cg-pair__more').count()
        if many:
            check(f'L{n} long Practice deep-link list collapsed', not pg.locator('.cg-pair__more').evaluate('d => d.open'))
    # recall index
    pg.goto(f'{BASE}{S}/learn', wait_until='networkidle')
    links = [a.get_attribute('href') for a in pg.locator('.cg-recall-index a').all()]
    check('Learning index lists recall cards', len(links) >= 7, f'{len(links)} cards')
    for h in links:
        pg.goto(BASE + h, wait_until='domcontentloaded')
        check(f'recall link {h.split("/")[-1]} lands on a card', pg.locator(f'[id="{h.split("#")[1]}"].cg-recall').count() == 1)
    pg.close()

    # ---- F08: wide figures on phones (320, 390) and desktop; keyboard reachability; screenshots
    for w in (320, 390):
        pg = br.new_page(viewport={'width': w, 'height': 860}, device_scale_factor=2); pg.on('pageerror', lambda e: errs.append(str(e)))
        for n in range(2, 15):
            pg.goto(L(n), wait_until='networkidle')
            figs = pg.locator('.cg-lfig').all()
            bad = []
            for f in figs:
                if not f.is_visible(): continue
                media = f.locator('.cg-lfig__media')
                sw, cw = media.evaluate('m => [m.scrollWidth, m.clientWidth]')
                hint = f.locator('.cg-lfig__hint').is_visible()
                if sw > cw + 2 and not hint: bad.append(f.get_attribute('id'))
                if media.get_attribute('tabindex') != '0': bad.append('notab:' + f.get_attribute('id'))
            check(f'L{n} @{w}: every overflowing figure shows the swipe cue and is keyboard focusable ({len(figs)} figs)', not bad, ','.join(bad))
            ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            check(f'L{n} @{w}: no page-level horizontal overflow', ov <= 0, str(ov))
        # keyboard: focus the Lesson 11 map and scroll it with the arrow key
        pg.goto(L(11), wait_until='networkidle')
        media = pg.locator('.cg-lfig .cg-lfig__media').nth(0)
        for f in pg.locator('.cg-lfig').all():
            if f.locator('img').get_attribute('src').endswith('.svg') and f.locator('.cg-lfig__media').evaluate('m => m.scrollWidth > m.clientWidth + 2'):
                media = f.locator('.cg-lfig__media'); break
        media.focus(); before = media.evaluate('m => m.scrollLeft')
        focused = pg.evaluate("document.activeElement && document.activeElement.className")
        for _ in range(6): pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(120)
        pg.wait_for_timeout(600)
        after = media.evaluate('m => m.scrollLeft')
        check(f'L11 @{w}: wide figure scrolls with the keyboard', after > before + 30, f'{focused}: {before}->{after}')
        for n, sel in ((11, None), (9, None), (13, None), (14, None)):
            pg.goto(L(n), wait_until='networkidle')
            for i, f in enumerate([x for x in pg.locator('.cg-lfig').all() if x.is_visible()][:6]):
                f.scroll_into_view_if_needed(); f.screenshot(path=str(OUT / f'fig-L{n:02d}-{i}-{w}.png'))
        pg.goto(L(14), wait_until='networkidle'); pg.screenshot(path=str(OUT / f'L14-top-{w}.png'))
        pg.close()
    pg = br.new_page(viewport={'width': 1280, 'height': 900})
    for n in (9, 11, 13, 14):
        pg.goto(L(n), wait_until='networkidle')
        for i, f in enumerate([x for x in pg.locator('.cg-lfig').all() if x.is_visible()][:6]):
            f.scroll_into_view_if_needed(); f.screenshot(path=str(OUT / f'fig-L{n:02d}-{i}-1280.png'))
            sw, cw = f.locator('.cg-lfig__media').evaluate('m => [m.scrollWidth, m.clientWidth]')
            check(f'L{n} fig {i} @1280: whole figure visible without scrolling', sw <= cw + 2, f'{sw}/{cw}')
    pg.close()

    # ---- F05 in the browser: one station at a time; seam return and closing ring labels; stop
    pg = br.new_page(viewport={'width': 1280, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(L(14), wait_until='networkidle')
    sts = pg.locator('.cg-listen').all()
    a, b = sts[0], sts[1]
    a.locator('button[aria-pressed]').nth(0).click(); pg.wait_for_timeout(500)
    b.locator('button[aria-pressed]').nth(0).click(); pg.wait_for_timeout(500)
    sa = a.locator('.cg-listen__status').inner_text(); sb = b.locator('.cg-listen__status').inner_text()
    check('starting a second station stops the first (no overlapping playback)', 'another example started' in sa and sb.startswith('Playing') and pg.locator('.cg-listen button[aria-pressed="true"]').count() == 1, f'{sa[:60]} | {sb[:40]}')
    b.locator('.cg-listen__stop').click()
    var = pg.locator('#listen-variants')
    var.locator('button', has_text='Original').click()
    seen = set()
    for _ in range(40):
        pg.wait_for_timeout(500); seen.add(var.locator('.cg-listen__foot span').inner_text())
        if any('Return to bar 1' in s for s in seen): break
    check('L14 looping variant: progress reaches "Return to bar 1 (loop seam)" after bar 4', any('Return to bar 1' in s for s in seen), sorted(seen)[-3:].__repr__())
    var.locator('button', has_text='Ending').click()
    seen = set()
    for _ in range(44):
        pg.wait_for_timeout(500); t = var.locator('.cg-listen__foot span').inner_text(); seen.add(t)
        if 'Closing ring' in t: break
    check('L14 closing variant: progress shows "Closing ring · outside the meter" after bar 4', any('Closing ring' in s for s in seen))
    pg.wait_for_timeout(3600)
    check('L14 closing variant finishes after the ring', var.locator('.cg-listen__status').inner_text().startswith('Finished'))
    pg.close()
    br.close()

check('no page errors', not errs, '; '.join(errs[:3]))
(OUT / 'browser-01h.json').write_text(json.dumps({'checks': checks, 'failures': fails}, indent=1))
print(f'{len(checks)} checks, {len(fails)} failures'); [print('FAIL', f) for f in fails]
sys.exit(1 if fails else 0)
