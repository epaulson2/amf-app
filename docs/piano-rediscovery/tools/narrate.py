"""AMF Piano Rediscovery narration through the existing QCR ElevenLabs Route A integration — isolated for AMF.

The key comes from the environment, or else ONLY the ELEVENLABS_API_KEY line of the AMF-dedicated env file made by the
official `elevenlabs onboard init` (~/amf-work/vendor-inbox/elevenlabs-amf/.env, mode 600, outside every repo; override
with AMF_ELEVENLABS_ENV). Use a Python that has httpx (the QCR api venv):

    PY=~/queen-city-redline/apps/api/.venv/bin/python
    $PY -I docs/piano-rediscovery/tools/narrate.py check                        # account eligibility only, no synthesis
    $PY -I docs/piano-rediscovery/tools/narrate.py quota                        # credits used/limit, no synthesis
    $PY -I docs/piano-rediscovery/tools/narrate.py audition                     # eligible candidates only
    $PY -I docs/piano-rediscovery/tools/narrate.py lesson --voice amf_eldrin    # after choosing a voice

`--voice` accepts only the characters configured in lib/piano-rediscovery/narration/voices.json
(amf_eldrin_mv2 = the selected narrator, amf_eldrin). This tool never reads, prints or stores the
credential; it only checks whether it is set.

Gates (fail closed):
* `check` asks the provider whether each configured voice is usable by the account (GET /v1/voices/{id}) and
  writes voice-eligibility.json. It exits 3 if no voice is eligible. Only the HTTP status and a few catalogue
  fields (name, category, accent/gender/age labels) are kept; provider response bodies are never logged.
* `audition` and `lesson` refuse to run without a voice-eligibility.json made from the current voices.json, and
  never synthesize a candidate that check rejected. Account eligibility (check) and actual synthesis (audition)
  are recorded separately.
* Every synthesized clip is validated before it is accepted: provider "elevenlabs", the requested voice id and
  model, a non-empty MP3 whose SHA-256 is recorded, and a character alignment that covers the text and stays
  inside the clip's duration. Errors are reduced to the exception type and HTTP status.

Isolation (as the QCR adapter supports, without changing QCR):
* QCR's `apps/api/src/animation/elevenlabs_adapter.py` is loaded read-only by path, unmodified.
* QCR_NARRATION_CACHE points at an AMF-only cache (~/.cache/amf/narration/piano-rediscovery, 0700), so the QCR
  narration cache and manifest are never touched.
* QCR_PROVIDER_VOICES points at AMF's own voice map with AMF-only character names, so the Torque/Quinn mapping is
  never used or changed. No voice is added to the account, cloned or modified.
"""
import argparse, asyncio, hashlib, importlib.util, json, os, re, shutil, sys
from pathlib import Path

APP = Path(__file__).resolve().parents[3]
QCR_ADAPTER = Path(os.environ.get('AMF_QCR_ADAPTER', Path.home() / 'queen-city-redline/apps/api/src/animation/elevenlabs_adapter.py'))
VOICES = Path(os.environ.get('AMF_NARRATION_VOICES', APP / 'lib/piano-rediscovery/narration/voices.json'))
SCRIPT = APP / 'lib/piano-rediscovery/narration/script.json'
CACHE = Path(os.environ.get('AMF_NARRATION_CACHE', Path.home() / '.cache/amf/narration/piano-rediscovery'))
OUT = Path(os.environ.get('AMF_NARRATION_OUT', APP / 'docs/piano-rediscovery/evidence-p02v'))
ELIGIBILITY = OUT / 'voice-eligibility.json'
AUDITION_TEXT = ("Keep your left hand steady. Now choose C, E, or G with your right hand. Listen to the musical phrase. "
                 "When you're ready, return to your familiar pattern.")
LABEL_KEYS = ('accent', 'gender', 'age', 'language', 'use_case', 'descriptive')


AMF_ENV = Path(os.environ.get('AMF_ELEVENLABS_ENV', Path.home() / 'amf-work/vendor-inbox/elevenlabs-amf/.env'))


class GateError(RuntimeError):
    pass


def load_amf_key() -> None:
    """Read ONLY ELEVENLABS_API_KEY from the AMF-dedicated env file made by `elevenlabs onboard init` (mode 600,
    outside every repo), unless the environment already has it. The value is never printed, logged or written."""
    if os.environ.get('ELEVENLABS_API_KEY') or not AMF_ENV.is_file():
        return
    for line in AMF_ENV.read_text().splitlines():
        k, sep, v = line.strip().partition('=')
        if sep and k.strip() == 'ELEVENLABS_API_KEY' and v.strip().strip('"').strip("'"):
            os.environ['ELEVENLABS_API_KEY'] = v.strip().strip('"').strip("'")
            return


def sha256_file(p: Path) -> str:
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def voices() -> dict:
    return json.loads(VOICES.read_text())['characters']


def safe_error(e: Exception) -> str:
    """Exception type and HTTP status only — never a provider response body."""
    m = re.search(r'HTTP (\d{3})', str(e))
    return f'{type(e).__name__}' + (f' (HTTP {m.group(1)})' if m else '')


def adapter():
    CACHE.mkdir(parents=True, exist_ok=True, mode=0o700)
    os.environ['QCR_NARRATION_CACHE'] = str(CACHE)       # AMF-only cache; never QCR's
    os.environ['QCR_PROVIDER_VOICES'] = str(VOICES)      # AMF-only character map; Torque/Quinn untouched
    spec = importlib.util.spec_from_file_location('amf_elevenlabs_route_a', QCR_ADAPTER)
    if spec is None or spec.loader is None:
        raise GateError(f'cannot load the QCR adapter at {QCR_ADAPTER}')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    if Path(mod.CACHE_DIR) != CACHE:
        raise GateError('adapter did not take the AMF cache')
    return mod


# ---- quota: character credits used/limit (no synthesis; only the two counts and the reset time are kept) -------
def quota(client=None) -> int:
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        print('ELEVENLABS_API_KEY present: False'); return 2
    if client is None:
        import httpx
        client = httpx.Client(timeout=30)
    with client as c:
        try:
            r = c.get('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': key})
        except Exception as e:
            print('quota:', safe_error(e)); return 6
        if r.status_code != 200:
            print('quota: HTTP', r.status_code); return 6
        d = r.json()
    used, limit = d.get('character_count'), d.get('character_limit')
    print(json.dumps({'used': used, 'limit': limit, 'remaining': (limit - used) if isinstance(used, int) and isinstance(limit, int) else None,
                      'next_reset_unix': d.get('next_character_count_reset_unix')}))
    return 0


# ---- check: account eligibility (no synthesis) ----------------------------------------------------------------
def check(client=None) -> int:
    key = os.environ.get('ELEVENLABS_API_KEY')
    print('ELEVENLABS_API_KEY present:', bool(key))
    if not key:
        return 2
    if client is None:
        import httpx
        client = httpx.Client(timeout=30)
    rows, models = [], {}
    with client as c:
        try:
            r = c.get('https://api.elevenlabs.io/v1/models', headers={'xi-api-key': key})
            if r.status_code == 200:
                models = {m.get('model_id'): m for m in r.json()}
        except Exception as e:
            print('models: ', safe_error(e))
        for name, v in voices().items():
            vid = v['providers']['elevenlabs']['voice_id']
            try:
                r = c.get(f'https://api.elevenlabs.io/v1/voices/{vid}', headers={'xi-api-key': key})
                status = r.status_code
                d = r.json() if status == 200 else {}
            except Exception as e:  # network or decode failure: rejected, reason reduced
                rows.append({'character': name, 'voice_id': vid, 'eligible': False, 'reason': safe_error(e)}); continue
            el = v['providers']['elevenlabs']
            ok = status == 200 and d.get('voice_id', vid) == vid
            row = {'character': name, 'voice_id': vid, 'http': status, 'eligible': ok}
            bad = model_problems(models.get(el['model']), el['settings'])
            if ok and bad:
                ok = False; row['eligible'] = False; row['reason'] = 'model/settings: ' + ', '.join(bad)
            if ok:
                row.update({'name': d.get('name'), 'category': d.get('category'),
                            'labels': {k: (d.get('labels') or {}).get(k) for k in LABEL_KEYS if (d.get('labels') or {}).get(k)}})
            elif 'reason' not in row:
                row['reason'] = f'HTTP {status}' if status != 200 else 'voice id mismatch'
            rows.append(row)
    used = {v['providers']['elevenlabs']['model'] for v in voices().values()}
    doc = {'kind': 'account eligibility (GET /v1/voices/{id}) and model capability (GET /v1/models); not a synthesis result',
           'voices_json_sha256': sha256_file(VOICES), 'rows': rows,
           'models': {m: {k: (models.get(m) or {}).get(k) for k in ('can_do_text_to_speech', 'can_use_style', 'can_use_speaker_boost',
                                                                   'max_characters_request_free_user', 'max_characters_request_subscribed_user')}
                      for m in used}}
    OUT.mkdir(parents=True, exist_ok=True)
    ELIGIBILITY.write_text(json.dumps(doc, indent=1) + '\n')
    eligible = [r['character'] for r in rows if r['eligible']]
    print(json.dumps(rows, indent=1))
    print('eligible:', eligible or 'NONE')
    return 0 if eligible else 3


def model_problems(model: dict | None, settings: dict) -> list:
    """Settings the provider's own model flags say are unsupported (fail closed when the model is unknown)."""
    if not model:
        return ['model not in /v1/models']
    out = []
    if not model.get('can_do_text_to_speech'): out.append('no text-to-speech')
    if 'style' in settings and not model.get('can_use_style'): out.append('style unsupported')
    if 'use_speaker_boost' in settings and not model.get('can_use_speaker_boost'): out.append('speaker boost unsupported')
    return out


def eligible_characters() -> list:
    if not ELIGIBILITY.exists():
        raise GateError('no voice-eligibility.json: run `narrate.py check` first')
    doc = json.loads(ELIGIBILITY.read_text())
    if doc.get('voices_json_sha256') != sha256_file(VOICES):
        raise GateError('voice-eligibility.json was made from a different voices.json: run `check` again')
    names = [r['character'] for r in doc['rows'] if r.get('eligible') is True]
    if not names:
        raise GateError('no eligible voice in voice-eligibility.json: nothing will be synthesized')
    return names


# ---- validation of an actual synthesis ------------------------------------------------------------------------
def validate(rec: dict, *, text: str, voice_id: str, model: str) -> dict:
    p = Path(rec.get('path', ''))
    problems = []
    if rec.get('provider') != 'elevenlabs': problems.append('provider')
    if rec.get('voice_id') != voice_id: problems.append('voice_id')
    if rec.get('model') != model: problems.append('model')
    if rec.get('text') != text: problems.append('text')
    if not p.is_file() or p.stat().st_size < 1000: problems.append('audio file')
    dur = rec.get('duration_s')
    if not dur or dur <= 0: problems.append('duration')
    al = rec.get('alignment') or {}
    chars = al.get('characters') or []
    starts = al.get('start_ms') or []   # Route A `_alignment_ms` format, milliseconds
    ends = al.get('end_ms') or []
    if al.get('source') != 'alignment': problems.append('alignment source (un-normalised block required)')
    if not chars or ''.join(chars).strip() != text.strip(): problems.append('alignment text')
    if not (len(chars) == len(starts) == len(ends)): problems.append('alignment length')
    elif any(b < a for a, b in zip(starts, starts[1:])) or any(e < s for s, e in zip(starts, ends)): problems.append('alignment order')
    elif dur and ends and ends[-1] / 1000 > dur + 0.25: problems.append('alignment beyond audio')
    if problems:
        raise GateError('synthesis evidence failed: ' + ', '.join(problems))
    return {**rec, 'sha256': sha256_file(p)}


async def _say(mod, text, character, el):
    rec = await mod.synthesize_with_alignment(text, character=character, model=el['model'], settings=el['settings'])
    return validate(rec, text=text, voice_id=el['voice_id'], model=el['model'])


KEEP = ('character', 'voice_id', 'model', 'settings', 'duration_s', 'credits_charged', 'request_id', 'sha256', 'reused')


def audition(mod=None) -> int:
    names = eligible_characters()                         # fail closed before any provider call
    mod = mod or adapter()
    out = OUT / 'auditions'; out.mkdir(parents=True, exist_ok=True)
    results = []
    for name, v in voices().items():
        if not v.get('audition'):
            continue
        el = v['providers']['elevenlabs']
        if name not in names:
            results.append({'character': name, 'voice_id': el['voice_id'], 'synthesis': 'not attempted (check: not eligible)'}); continue
        try:
            rec = asyncio.run(_say(mod, AUDITION_TEXT, name, el))
        except Exception as e:
            results.append({'character': name, 'voice_id': el['voice_id'], 'synthesis': 'failed', 'reason': safe_error(e)}); continue
        dst = out / f'audition-{name}.mp3'
        shutil.copy(rec['path'], dst)
        results.append({k: rec.get(k) for k in KEEP} | {'character': name, 'synthesis': 'ok', 'file': str(dst)})
    (out / 'auditions.json').write_text(json.dumps({'text': AUDITION_TEXT, 'results': results}, indent=1) + '\n')
    print(json.dumps(results, indent=1))
    return 0 if any(r.get('synthesis') == 'ok' for r in results) else 4


def lesson(voice: str, mod=None, script_path: Path = SCRIPT, record: str = 'pr-01-l01-lesson.json') -> int:
    if voice not in eligible_characters():
        raise GateError(f'{voice} is not eligible in voice-eligibility.json')
    mod = mod or adapter()
    el = voices()[voice]['providers']['elevenlabs']
    script = json.loads(Path(script_path).read_text())
    recs = []
    for line in script['lines']:
        rec = asyncio.run(_say(mod, line['text'], voice, el))
        recs.append({'id': line['id'], **{k: rec.get(k) for k in KEEP + ('path', 'alignment')}})
    (CACHE / record).write_text(json.dumps({'voice': voice, 'lines': recs}, indent=1) + '\n')
    print(sum(r['duration_s'] or 0 for r in recs), 's narration;', sum(r['credits_charged'] or 0 for r in recs), 'credits')
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['check', 'quota', 'audition', 'lesson'])
    ap.add_argument('--voice', choices=sorted(voices()))
    ap.add_argument('--script', default=str(SCRIPT), help='narration script JSON (default: the Lesson 1 film)')
    ap.add_argument('--record', default='pr-01-l01-lesson.json', help='record file name in the AMF narration cache')
    a = ap.parse_args(argv)
    load_amf_key()
    if a.cmd == 'lesson' and not a.voice:
        ap.error('lesson needs --voice')
    try:
        return {'check': check, 'quota': quota, 'audition': audition, 'lesson': lambda: lesson(a.voice, script_path=Path(a.script), record=a.record)}[a.cmd]()
    except GateError as e:
        print('STOP:', e); return 5


if __name__ == '__main__':
    sys.exit(main())
