#!/usr/bin/env python3
import sys, os, json, glob, subprocess, tempfile, re, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import pdef, harness
for f in sorted(glob.glob(HERE + '/problems/*.py')):
    exec(compile(open(f, encoding='utf-8').read(), f, 'exec'), {'P': pdef.P})
PATTERN_NAMES = json.load(open(HERE + '/patterns.json'))
out = []; bad = 0; seen = set()
def hasf(v):
    if isinstance(v, float): return True
    if isinstance(v, list): return any(hasf(x) for x in v[:200])
    return False
def names(sig):
    m = re.search(r'\((.*?)\)', sig, re.S); return [x.strip().split('=')[0].strip() for x in m.group(1).split(',') if x.strip() and x.strip() != 'self'] if m else []
for p in pdef.REG:
    assert p['id'] not in seen, 'dup ' + p['id']; seen.add(p['id'])
    cls = p.get('cls', False)
    tests = [{'a': a} for a in p['tests']] + [{'a': a, 'big': True} for a in p['big']]
    spec = {'fn': p['fn'][0], 'tests': tests, 'cls': cls}
    if cls: spec['fn'] = p['fn'][0]
    t0 = time.time()
    try: exp = harness.expected_for(p['py'], spec)
    except Exception as e: print('REF FAIL', p['id'], repr(e)); bad += 1; continue
    ref_ms = (time.time() - t0) * 1000
    for t, e in zip(tests, exp):
        t['e'] = e
        if len(json.dumps(e)) > 3000 and not hasf(e):
            dg = harness._digest(e); t['eh'] = list(dg); del t['e']
    for i, t in enumerate(tests):
        if i >= p.get('visible', 3): t['h'] = True
    spec = {'fn': p['fn'][0], 'tests': tests, 'cls': cls, 'unordered': p.get('unordered'), 'tol': p.get('tol', 1e-6)}
    # python harness sanity: reference must pass
    res = []; harness.run_tests(p['py'], json.dumps(spec), emit=res.append)
    fails = [r for r in res if r.get('t') == 'res' and not r['ok']]
    if fails or any(r.get('t') == 'fatal' for r in res): print('PY HARNESS FAIL', p['id'], fails[:1] or res[:1]); bad += 1; continue
    # starter must not pass
    starter = p['py_sig']; res2 = []; harness.run_tests(starter, json.dumps(spec), emit=res2.append)
    if all(r.get('ok') for r in res2 if r.get('t') == 'res') and not any(r.get('t') == 'fatal' for r in res2): print('STARTER PASSES', p['id']); bad += 1
    # js reference in node
    d = tempfile.mkdtemp(); jspec = dict(spec, fn=p['fn'][1]); open(d + '/s.json', 'w').write(json.dumps(jspec)); open(d + '/c.js', 'w').write(p['js'])
    r = subprocess.run(['node', HERE + '/test_js_harness.js', d + '/s.json', d + '/c.js'], capture_output=True, text=True, timeout=120)
    try: msgs = json.loads(r.stdout)
    except Exception: print('JS HARNESS CRASH', p['id'], r.stdout[:300], r.stderr[:300]); bad += 1; continue
    jf = [m for m in msgs if m.get('t') == 'res' and not m['ok']]
    if jf or any(m.get('t') == 'fatal' for m in msgs):
        print('JS FAIL', p['id'], (jf or msgs)[:1]); bad += 1; continue
    jsms = max([m['ms'] for m in msgs if m.get('t') == 'res'] or [0])
    if jsms > 800: print('slow js ref', p['id'], jsms)
    pn = names(p['py_sig'])
    for t in tests:
        if len(json.dumps(t['a'])) > 20000: print('LARGE INPUT', p['id'], len(json.dumps(t['a'])))
    out.append({'id': p['id'], 'title': p['title'], 'diff': p['diff'], 'pattern': p['pattern'], 'tags': p['tags'], 'desc': p['desc'], 'fn': {'py': p['fn'][0], 'js': p['fn'][1]}, 'cls': cls,
        'sig': {'py': p['py_sig'], 'js': p['js_sig']}, 'params': pn, 'tests': tests, 'visible': p.get('visible', 3), 'hints': p['hints'], 'sol': {'py': p['py'], 'js': p['js'], 'why': p.get('why', ''), 'cx': p.get('cx', '')},
        'unordered': p.get('unordered'), 'tol': p.get('tol', 1e-6), 'limit': p.get('limit')})
print('problems ok:', len(out), 'bad:', bad)
if bad: sys.exit(1)
order = {'easy': 0, 'medium': 1, 'hard': 2}
os.makedirs(ROOT + '/assets/js/data', exist_ok=True)
open(ROOT + '/assets/js/data/problems.js', 'w', encoding='utf-8').write('window.PROBLEMS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';')
idx = [{k: p[k] for k in ('id', 'title', 'diff', 'pattern', 'tags')} for p in out]
open(ROOT + '/assets/js/data/problems-index.js', 'w', encoding='utf-8').write('window.PIDX=' + json.dumps(idx, ensure_ascii=False) + ';window.PATTERNS=' + json.dumps(PATTERN_NAMES) + ';')
