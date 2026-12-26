"""AMF Piano Rediscovery narration through the existing QCR ElevenLabs Route A integration — isolated for AMF.

    python docs/piano-rediscovery/tools/narrate.py check
    python docs/piano-rediscovery/tools/narrate.py audition
    python docs/piano-rediscovery/tools/narrate.py lesson --voice eldrin

Run with a Python that has httpx (e.g. the QCR api venv) and with ELEVENLABS_API_KEY already present in the
environment. This tool never reads, prints or stores the credential; it only checks whether it is set.

Isolation (as the QCR adapter supports, without changing QCR):
* QCR's `apps/api/src/animation/elevenlabs_adapter.py` is loaded read-only by path, unmodified.
* QCR_NARRATION_CACHE points at an AMF-only cache (~/.cache/amf/narration/piano-rediscovery, 0700), so the QCR
  narration cache and manifest are never touched.
* QCR_PROVIDER_VOICES points at AMF's own voice map (lib/piano-rediscovery/narration/voices.json) with AMF-only
  character names, so the Torque/Quinn mapping is never used or changed.
* Every clip uses Route A `with-timestamps`: the alignment comes from the actual ElevenLabs master and is stored
  with the clip's SHA-256. Captions and film timing are derived only from that.
* No voice is added to the account, cloned or modified; voices not already usable by the account are reported
  as ineligible.
"""
import argparse, asyncio, hashlib, importlib.util, json, os, shutil, sys
from pathlib import Path

APP = Path(__file__).resolve().parents[3]
QCR_ADAPTER = Path.home() / 'queen-city-redline/apps/api/src/animation/elevenlabs_adapter.py'
VOICES = APP / 'lib/piano-rediscovery/narration/voices.json'
SCRIPT = APP / 'lib/piano-rediscovery/narration/script.json'
CACHE = Path(os.environ.get('AMF_NARRATION_CACHE', Path.home() / '.cache/amf/narration/piano-rediscovery'))
OUT = APP / 'docs/piano-rediscovery/evidence-p02v'
AUDITION_TEXT = ("Keep your left hand steady. Now choose C, E, or G with your right hand. Listen to the musical phrase. "
                 "When you're ready, return to your familiar pattern.")


def adapter():
    CACHE.mkdir(parents=True, exist_ok=True, mode=0o700)
    os.environ['QCR_NARRATION_CACHE'] = str(CACHE)       # AMF-only cache; never QCR's
    os.environ['QCR_PROVIDER_VOICES'] = str(VOICES)      # AMF-only character map; Torque/Quinn untouched
    spec = importlib.util.spec_from_file_location('amf_elevenlabs_route_a', QCR_ADAPTER)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    assert Path(mod.CACHE_DIR) == CACHE, 'adapter did not take the AMF cache'
    return mod


def voices():
    return json.loads(VOICES.read_text())['characters']


def check():
    import httpx
    key = os.environ.get('ELEVENLABS_API_KEY')
    print('ELEVENLABS_API_KEY present:', bool(key))
    if not key:
        return 2
    rows = []
    with httpx.Client(timeout=30) as c:
        for name, v in voices().items():
            vid = v['providers']['elevenlabs']['voice_id']
            r = c.get(f'https://api.elevenlabs.io/v1/voices/{vid}', headers={'xi-api-key': key})
            row = {'character': name, 'voice_id': vid, 'http': r.status_code}
            if r.status_code == 200:
                d = r.json()
                row.update({'name': d.get('name'), 'category': d.get('category'), 'labels': d.get('labels'),
                            'available_for_tiers': d.get('available_for_tiers'), 'is_owner': d.get('is_owner')})
            rows.append(row)
    print(json.dumps(rows, indent=1))
    (OUT / 'voice-eligibility.json').parent.mkdir(parents=True, exist_ok=True)
    (OUT / 'voice-eligibility.json').write_text(json.dumps(rows, indent=1) + '\n')
    return 0


async def _say(mod, text, character, settings, model):
    rec = await mod.synthesize_with_alignment(text, character=character, model=model, settings=settings)
    data = Path(rec['path']).read_bytes()
    rec['sha256'] = hashlib.sha256(data).hexdigest()
    return rec


def audition():
    mod = adapter()
    out = OUT / 'auditions'; out.mkdir(parents=True, exist_ok=True)
    results = []
    for name, v in voices().items():
        if not v.get('audition'):
            continue
        el = v['providers']['elevenlabs']
        try:
            rec = asyncio.run(_say(mod, AUDITION_TEXT, name, el['settings'], el['model']))
        except Exception as e:  # report ineligible voices honestly; never substitute another provider
            results.append({'character': name, 'voice_id': el['voice_id'], 'error': str(e)[:200]}); continue
        dst = out / f'audition-{name}.mp3'
        shutil.copy(rec['path'], dst)
        results.append({k: rec.get(k) for k in ('character', 'voice_id', 'model', 'settings', 'duration_s', 'credits_charged',
                                               'request_id', 'sha256', 'reused')} | {'file': str(dst.relative_to(APP))})
    (out / 'auditions.json').write_text(json.dumps({'text': AUDITION_TEXT, 'results': results}, indent=1) + '\n')
    print(json.dumps(results, indent=1))


def lesson(voice):
    mod = adapter()
    el = voices()[voice]['providers']['elevenlabs']
    script = json.loads(SCRIPT.read_text())
    recs = []
    for line in script['lines']:
        rec = asyncio.run(_say(mod, line['text'], voice, el['settings'], el['model']))
        recs.append({'id': line['id'], **{k: rec.get(k) for k in ('path', 'voice_id', 'model', 'settings', 'duration_s',
                     'credits_charged', 'request_id', 'sha256', 'alignment', 'reused')}})
    (CACHE / 'pr-01-l01-lesson.json').write_text(json.dumps({'voice': voice, 'lines': recs}, indent=1) + '\n')
    print(sum(r['duration_s'] or 0 for r in recs), 's narration;', sum(r['credits_charged'] or 0 for r in recs), 'credits')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['check', 'audition', 'lesson'])
    ap.add_argument('--voice')
    a = ap.parse_args()
    sys.exit({'check': check, 'audition': lambda: audition(), 'lesson': lambda: lesson(a.voice)}[a.cmd]() or 0)
