"""PR-P01 spike, step 1: render the fixture in headless Chromium and dump timing/engraving facts."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

page_path = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2])
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    reqs = []
    pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(page_path.as_uri())
    pg.wait_for_function('window.FIXTURE')
    fx = pg.evaluate('window.FIXTURE')
    fx['page_errors'] = errs
    fx['non_file_requests'] = [u for u in reqs if not u.startswith('file:')]
    out.write_text(json.dumps(fx, indent=1))
    print(json.dumps({k: v for k, v in fx.items() if k != 'events'}), len(fx['events']))
    print(json.dumps(fx['events'][:4]))
    b.close()
