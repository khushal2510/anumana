# Test harness executed inside Pyodide (browser) and CPython (build-time verification).
# Shipped to the browser as a string by tools/build.py. Keep it dependency-free.
import sys, io, json, math, time, copy, traceback, contextlib

_M32 = 0xFFFFFFFF
class _Rng:
    """mulberry32, identical in the JS harness so generated inputs match across languages."""
    def __init__(self, seed): self.a = seed & _M32
    def u(self):
        self.a = (self.a + 0x6D2B79F5) & _M32
        t = self.a
        t = ((t ^ (t >> 15)) * (t | 1)) & _M32
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & _M32)) & _M32
        return ((t ^ (t >> 14)) & _M32) / 4294967296
    def ri(self, lo, hi): return lo + int(self.u() * (hi - lo + 1))

def _gen(spec):
    k = spec['$gen']; r = _Rng(spec.get('seed', 1)); n = spec.get('n', 10)
    lo = spec.get('lo', 0); hi = spec.get('hi', 100)
    if k == 'ints': return [r.ri(lo, hi) for _ in range(n)]
    if k == 'sorted': return sorted(r.ri(lo, hi) for _ in range(n))
    if k in ('perm', 'permdup'):
        a = list(range(1, n + 1))
        for i in range(n - 1, 0, -1):
            j = r.ri(0, i); a[i], a[j] = a[j], a[i]
        if k == 'permdup': a.append(r.ri(1, n))
        return a
    if k == 'grid':
        rows = spec['rows']; cols = spec['cols']; p = spec['p']
        m = [[1 if r.ri(0, 99) < p else 0 for _ in range(cols)] for _ in range(rows)]
        if spec.get('free'): m[0][0] = 0; m[-1][-1] = 0
        return m
    if k == 'chain': return [i + 1 for i in range(n - 1)] + [spec.get('to', -1)]
    if k == 'pathcycle': return [[i, i + 1] for i in range(1, n)] + [[1, n]]
    if k == 'trades':
        ts = 0; pr = 1000; out = []
        for _ in range(n):
            ts += r.ri(0, 3); pr = max(1, pr + r.ri(-2, 2)); out.append([ts, pr, r.ri(1, 9)])
        return out
    if k == 'floats': return [r.ri(lo, hi) / spec['scale'] for _ in range(n)]
    if k == 'toeplitz': return [[(1.0 if i == j else 0.0) + 0.5 / (1 + abs(i - j)) for j in range(n)] for i in range(n)]
    if k == 'seq': return [float(i) for i in range(n)]
    if k == 'str':
        al = spec.get('alpha', 'abc'); return ''.join(al[r.ri(0, len(al) - 1)] for _ in range(n))
    if k == 'walk':
        v = spec.get('start', 1000); out = []
        for _ in range(n):
            v = max(1, v + r.ri(lo, hi)); out.append(v)
        return out
    if k == 'pairs':
        return [[r.ri(lo, hi), r.ri(lo, hi)] for _ in range(n)]
    raise ValueError('unknown generator ' + k)

def _mat(a):
    if isinstance(a, dict) and '$gen' in a: return _gen(a)
    if isinstance(a, list): return [_mat(x) for x in a]
    return a

def _plain(v):
    if isinstance(v, bool) or v is None or isinstance(v, str): return v
    if isinstance(v, int): return v
    if isinstance(v, float): return v
    if isinstance(v, (list, tuple)): return [_plain(x) for x in v]
    if isinstance(v, (set, frozenset)): return sorted(_plain(x) for x in v)
    if isinstance(v, dict): return {str(k): _plain(x) for k, x in v.items()}
    if hasattr(v, 'tolist'): return _plain(v.tolist())
    if hasattr(v, 'item'): return _plain(v.item())
    return v

def _eq(a, b, tol):
    if isinstance(a, bool) or isinstance(b, bool): return a == b and isinstance(a, bool) == isinstance(b, bool)
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if isinstance(a, float) and (math.isnan(a) or math.isinf(a)) or isinstance(b, float) and (math.isnan(b) or math.isinf(b)):
            return (a != a and b != b) or a == b
        if isinstance(a, int) and isinstance(b, int): return a == b
        return abs(a - b) <= tol * max(1.0, abs(b))
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(_eq(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(_eq(a[k], b[k], tol) for k in a)
    return a == b

def _norm(v, mode):
    if mode == 'outer' and isinstance(v, list): return sorted(v, key=lambda x: json.dumps(x, sort_keys=True))
    if mode == 'deep' and isinstance(v, list):
        return sorted((_norm(x, 'deep') for x in v), key=lambda x: json.dumps(x, sort_keys=True))
    return v

def _digest(v):
    s = json.dumps(v, separators=(',', ':')); h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & _M32
    return h, len(s)

def _show(v, lim=400):
    try: s = json.dumps(v)
    except Exception: s = repr(v)
    return s if len(s) <= lim else s[:lim] + ' … (%d chars)' % len(s)

def _err(e, src):
    tb = traceback.extract_tb(e.__traceback__)
    line = None
    for fr in tb:
        if fr.filename == '<solution>': line = fr.lineno
    lines = src.split('\n')
    txt = '%s: %s' % (type(e).__name__, e)
    if isinstance(e, SyntaxError) and e.filename == '<solution>': line = e.lineno; txt = 'SyntaxError: %s' % e.msg
    if line and 0 < line <= len(lines): txt = 'Line %d: %s\n    %s' % (line, txt, lines[line - 1].strip())
    return txt, line

class _Cap(io.StringIO):
    def write(self, s):
        if self.tell() < 20000: return super().write(s)
        return len(s)

def _emit(o):
    from js import emit
    emit(json.dumps(o))

def run_tests(code, spec_json, emit=None):
    emit = emit or _emit
    sys.setrecursionlimit(6000)
    spec = json.loads(spec_json)
    ns = {'__name__': 'solution'}
    cap = _Cap()
    try:
        with contextlib.redirect_stdout(cap):
            exec(compile(code, '<solution>', 'exec'), ns)
    except BaseException as e:
        t, ln = _err(e, code); emit({'t': 'fatal', 'err': t, 'line': ln, 'out': cap.getvalue()}); return
    fn = ns.get(spec['fn'])
    if fn is None:
        emit({'t': 'fatal', 'err': "Could not find `%s`. Keep the function name from the starter code." % spec['fn'], 'line': None, 'out': cap.getvalue()}); return
    tol = spec.get('tol', 1e-6); mode = spec.get('unordered')
    for i, tc in enumerate(spec['tests']):
        cap = _Cap(); t0 = time.perf_counter(); res = {'t': 'res', 'i': i}
        try:
            args = _mat(copy.deepcopy(tc['a']))
            with contextlib.redirect_stdout(cap):
                if spec.get('cls'):
                    ops, oargs = args[0], args[1]
                    obj = ns[ops[0]](*oargs[0]); got = [None]
                    for op, a in zip(ops[1:], oargs[1:]): got.append(getattr(obj, op)(*a))
                else:
                    got = fn(*args)
            got = _plain(got); exp = tc.get('e')
            if spec.get('cls'): pass
            if 'eh' in tc:
                dg = _digest(got); ok = dg[0] == tc['eh'][0] and dg[1] == tc['eh'][1]
                res.update(ok=ok, got='(large output, compared by checksum; length %d, expected length %d)' % (dg[1], tc['eh'][1]), ms=round((time.perf_counter() - t0) * 1000, 2))
            else:
                ok = _eq(_norm(got, mode), _norm(exp, mode), tol)
                res.update(ok=ok, got=_show(got), ms=round((time.perf_counter() - t0) * 1000, 2))
        except BaseException as e:
            t, ln = _err(e, code); res.update(ok=False, err=t, line=ln, ms=round((time.perf_counter() - t0) * 1000, 2))
        res['out'] = cap.getvalue()[:4000]
        emit(res)
    emit({'t': 'done'})

def run_snippet(code, emit=None):
    emit = emit or _emit
    sys.setrecursionlimit(6000)
    cap = _Cap(); ns = {'__name__': '__main__'}
    t0 = time.perf_counter()
    try:
        with contextlib.redirect_stdout(cap), contextlib.redirect_stderr(cap):
            exec(compile(code, '<solution>', 'exec'), ns)
        emit({'t': 'snip', 'out': cap.getvalue(), 'ms': round((time.perf_counter() - t0) * 1000)})
    except BaseException as e:
        t, ln = _err(e, code); emit({'t': 'snip', 'out': cap.getvalue(), 'err': t, 'line': ln})

def expected_for(code, spec):
    """Build-time helper: run the reference solution and return expected outputs."""
    ns = {}; exec(compile(code, '<ref>', 'exec'), ns); fn = ns[spec['fn']]; outs = []
    for tc in spec['tests']:
        args = _mat(copy.deepcopy(tc['a']))
        if spec.get('cls'):
            ops, oargs = args[0], args[1]; obj = ns[ops[0]](*oargs[0]); got = [None]
            for op, a in zip(ops[1:], oargs[1:]): got.append(getattr(obj, op)(*a))
        else: got = fn(*args)
        outs.append(_plain(got))
    return outs
