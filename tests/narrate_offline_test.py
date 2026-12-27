"""Offline tests for docs/piano-rediscovery/tools/narrate.py gates — no network, no provider, no real credential.

    python3 -I tests/narrate_offline_test.py
"""
import importlib.util, json, os, tempfile, unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
TMP = Path(tempfile.mkdtemp(prefix='narrate-offline-'))
os.environ['AMF_NARRATION_OUT'] = str(TMP / 'out')
os.environ['AMF_NARRATION_CACHE'] = str(TMP / 'cache')
os.environ['AMF_ELEVENLABS_ENV'] = str(TMP / 'no-such.env')
# A fixed fixture voice map (not the live casting): two auditionable entries on the same voice (v4 and multilingual_v2)
# and one held voice, so the gates are tested independently of the current selection.
_S = {'stability': 0.55, 'similarity_boost': 0.75}
(TMP / 'voices.json').write_text(json.dumps({'characters': {
    'amf_eldrin': {'audition': True, 'providers': {'elevenlabs': {'voice_id': '6WwXjDDEMyNmFG95zycZ', 'model': 'eleven_v4', 'settings': _S}}},
    'amf_eldrin_mv2': {'audition': True, 'providers': {'elevenlabs': {'voice_id': '6WwXjDDEMyNmFG95zycZ', 'model': 'eleven_multilingual_v2', 'settings': _S}}},
    'amf_millie': {'audition': False, 'hold': 'custom rate', 'providers': {'elevenlabs': {'voice_id': 'Nk0iUG137ZABNEQYgAMl', 'model': 'eleven_v4', 'settings': _S}}}}}))
os.environ['AMF_NARRATION_VOICES'] = str(TMP / 'voices.json')
spec = importlib.util.spec_from_file_location('narrate', APP / 'docs/piano-rediscovery/tools/narrate.py')
N = importlib.util.module_from_spec(spec); spec.loader.exec_module(N)  # type: ignore[union-attr]
VOICES = N.voices()
ELDRIN = VOICES['amf_eldrin']['providers']['elevenlabs']['voice_id']
FAKE_KEY = 'offline-test-not-a-key'


class Resp:
    def __init__(self, status, body): self.status_code, self._b = status, body
    def json(self): return self._b


class Client:
    """Fake httpx.Client: answers GET /v1/voices/{id} from a table; records calls."""
    def __init__(self, table): self.table, self.calls = table, []
    def __enter__(self): return self
    def __exit__(self, *a): return False
    MODELS = [{'model_id': 'eleven_v4', 'can_do_text_to_speech': True, 'can_use_style': False, 'can_use_speaker_boost': False}]

    def get(self, url, headers=None):
        if url.endswith('/v1/models'):
            return Resp(200, self.MODELS)
        vid = url.rsplit('/', 1)[1]; self.calls.append(vid)
        st = self.table.get(vid, 404)
        return Resp(st, {'voice_id': vid, 'name': 'X', 'category': 'premade', 'labels': {'accent': 'british'},
                         'secret_field': 'SENSITIVE-BODY'} if st == 200 else {'detail': 'SENSITIVE-BODY'})


def alignment_for(text):
    starts = [i * 50.0 for i in range(len(text))]
    return {'source': 'alignment', 'characters': list(text), 'start_ms': starts, 'end_ms': [s + 40 for s in starts]}


class Adapter:
    """Fake Route A adapter: records which characters were synthesized."""
    def __init__(self, bad=None): self.calls, self.bad = [], bad or {}
    async def synthesize_with_alignment(self, text, character, model, settings):
        self.calls.append(character)
        el = VOICES[character]['providers']['elevenlabs']
        p = TMP / 'cache' / f'{character}.mp3'; p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(b'\xff' * 4000)
        rec = {'path': str(p), 'provider': 'elevenlabs', 'voice_id': el['voice_id'], 'model': model, 'text': text,
               'duration_s': len(text) * 0.05 + 0.5, 'alignment': alignment_for(text), 'credits_charged': 1, 'request_id': 'r'}
        rec.update(self.bad.get(character, {}))
        if rec.get('raise'):
            raise RuntimeError('ElevenLabs synthesis with timestamps failed: HTTP 401: {"detail":"SENSITIVE-BODY"}')
        return rec


class Gates(unittest.TestCase):
    def setUp(self):
        os.environ['ELEVENLABS_API_KEY'] = FAKE_KEY
        if N.ELIGIBILITY.exists(): N.ELIGIBILITY.unlink()

    def test_check_positive_and_rejected(self):
        c = Client({ELDRIN: 200})
        self.assertEqual(N.check(client=c), 0)
        doc = json.loads(N.ELIGIBILITY.read_text())
        rows = {r['character']: r for r in doc['rows']}
        self.assertTrue(rows['amf_eldrin']['eligible'])
        self.assertFalse(rows['amf_millie']['eligible']); self.assertEqual(rows['amf_millie']['reason'], 'HTTP 404')
        self.assertIn('not a synthesis result', doc['kind'])
        self.assertNotIn('SENSITIVE-BODY', N.ELIGIBILITY.read_text())
        self.assertNotIn(FAKE_KEY, N.ELIGIBILITY.read_text())

    def test_check_fails_closed_when_none_eligible(self):
        self.assertEqual(N.check(client=Client({})), 3)

    def test_check_without_key(self):
        del os.environ['ELEVENLABS_API_KEY']
        self.assertEqual(N.check(client=Client({ELDRIN: 200})), 2)

    def test_audition_requires_check(self):
        a = Adapter()
        with self.assertRaises(N.GateError): N.audition(mod=a)
        self.assertEqual(a.calls, [])

    def test_audition_only_eligible_and_records_rejected(self):
        N.check(client=Client({ELDRIN: 200}))
        a = Adapter()
        self.assertEqual(N.audition(mod=a), 0)
        self.assertEqual(a.calls, ['amf_eldrin'])
        res = {r['character']: r for r in json.loads((N.OUT / 'auditions' / 'auditions.json').read_text())['results']}
        self.assertEqual(res['amf_eldrin']['synthesis'], 'ok'); self.assertEqual(len(res['amf_eldrin']['sha256']), 64)
        # same voice on a model the (fake) catalogue does not list: rejected by check, never synthesized
        self.assertTrue(res['amf_eldrin_mv2']['synthesis'].startswith('not attempted'))
        # held voices (audition: false, e.g. a custom-rate voice) are never synthesized or listed
        self.assertNotIn('amf_millie', res)

    def test_audition_none_eligible_no_calls(self):
        N.check(client=Client({}))
        a = Adapter()
        with self.assertRaises(N.GateError): N.audition(mod=a)
        self.assertEqual(a.calls, [])

    def test_stale_eligibility_rejected(self):
        N.check(client=Client({ELDRIN: 200}))
        doc = json.loads(N.ELIGIBILITY.read_text()); doc['voices_json_sha256'] = '0' * 64
        N.ELIGIBILITY.write_text(json.dumps(doc))
        a = Adapter()
        with self.assertRaises(N.GateError): N.audition(mod=a)
        self.assertEqual(a.calls, [])

    def test_validation_rejects_wrong_voice_provider_alignment(self):
        N.check(client=Client({ELDRIN: 200}))
        for bad in ({'voice_id': 'other'}, {'provider': 'kokoro'}, {'alignment': None},
                    {'alignment': {**alignment_for('x'), 'source': 'normalized_alignment'}}, {'duration_s': 0.1}):
            a = Adapter(bad={'amf_eldrin': bad})
            self.assertEqual(N.audition(mod=a), 4, bad)
            r = json.loads((N.OUT / 'auditions' / 'auditions.json').read_text())['results'][0]
            self.assertEqual(r['synthesis'], 'failed', bad); self.assertEqual(r['reason'], 'GateError')

    def test_provider_error_body_not_logged(self):
        N.check(client=Client({ELDRIN: 200}))
        a = Adapter(bad={'amf_eldrin': {'raise': True}})
        self.assertEqual(N.audition(mod=a), 4)
        txt = (N.OUT / 'auditions' / 'auditions.json').read_text()
        self.assertNotIn('SENSITIVE-BODY', txt); self.assertIn('HTTP 401', txt)

    def test_unsupported_settings_rejected_by_model_flags(self):
        import copy
        doc = json.loads(N.VOICES.read_text()); doc2 = copy.deepcopy(doc)
        doc2['characters']['amf_eldrin']['providers']['elevenlabs']['settings']['style'] = 0.1
        alt = TMP / 'voices-style.json'; alt.write_text(json.dumps(doc2))
        old = N.VOICES; N.VOICES = alt
        try:
            self.assertEqual(N.check(client=Client({ELDRIN: 200})), 3)
            row = [r for r in json.loads(N.ELIGIBILITY.read_text())['rows'] if r['character'] == 'amf_eldrin'][0]
            self.assertIn('style unsupported', row['reason'])
        finally:
            N.VOICES = old

    def test_key_read_only_from_amf_env_file(self):
        del os.environ['ELEVENLABS_API_KEY']
        envf = TMP / 'amf.env'; envf.write_text('# made by onboard\nOTHER=1\nELEVENLABS_API_KEY=offline-file-key\n')
        old = N.AMF_ENV; N.AMF_ENV = envf
        try:
            N.load_amf_key(); self.assertEqual(os.environ.get('ELEVENLABS_API_KEY'), 'offline-file-key'); self.assertNotIn('OTHER', os.environ)
        finally:
            N.AMF_ENV = old

    def test_lesson_voice_choices_and_gate(self):
        with self.assertRaises(SystemExit): N.main(['lesson', '--voice', 'eldrin'])   # must use the configured key
        N.check(client=Client({ELDRIN: 200}))
        self.assertEqual(N.main(['lesson', '--voice', 'amf_millie']), 5)   # rejected by check → STOP


if __name__ == '__main__':
    unittest.main(verbosity=1)
