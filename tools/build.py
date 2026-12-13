#!/usr/bin/env python3
"""Compile src/lessons/<track>/*.html into assets/js/content/*.js + manifest, and wire widget scripts into index.html.
Run: python3 tools/build.py   (only needed when you edit src/ or widgets; the compiled output is committed)."""
import json, re, glob, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACKS = [
 ('start','Start here','How to use this course, the roadmap by role, and what interviews at quant firms look like.'),
 ('found','Foundations','The basics, done properly: numbers, algebra, calculus, vectors, counting, probability, statistics and finance. Every idea has something to move.'),
 ('math','Mathematics','The probability, statistics, linear algebra and stochastic calculus that trading interviews are built on.'),
 ('ps','Problem solving','How to think under pressure: a method, complexity, and the patterns that cover most coding questions, each with a live step-through.'),
 ('prog','Programming and systems','Data structures, C++ in depth, operating systems, networking and concurrency for quant developers.'),
 ('markets','Markets','Microstructure, market making, options, portfolio theory and statistical arbitrage.'),
 ('hft','HFT systems','How a trading system is built and why latency, queues and risk dominate its design.'),
 ('ml','Machine learning','Learning theory and practice as it is asked in quant research and ML research interviews.'),
 ('interview','Interview guide','Stages, what firms test, how to solve out loud, and a readiness checklist.'),
 ('ref','Reference','Cheat sheets, glossary and reading.'),
]
def fixmath(h):
    def f(m):
        s=m.group(0)
        return s.replace('<',' \\lt ').replace('>',' \\gt ') if ('<' in s or '>' in s) else s
    h=re.sub(r'\\\((.+?)\\\)',f,h,flags=re.S)
    h=re.sub(r'\\\[(.+?)\\\]',f,h,flags=re.S)
    return h
def strip(t): return re.sub(r'<[^>]+>','',t)
manifest=[]
for tid,title,blurb in TRACKS:
    files=sorted(glob.glob(f'{ROOT}/src/lessons/{tid}/*.html'))
    lessons=[];bodies={}
    for fp in files:
        raw=open(fp,encoding='utf-8').read()
        m=re.match(r'\s*<!--meta (\{.*?\})-->\s*',raw,re.S)
        if not m: sys.exit('missing meta: '+fp)
        meta=json.loads(m.group(1)); body=fixmath(raw[m.end():])
        lid=meta.get('id') or re.sub(r'^\d+-','',os.path.basename(fp)[:-5])
        heads=' '.join(strip(h) for h in re.findall(r'<h[23][^>]*>(.*?)</h[23]>',body,re.S))
        words=len(strip(body).split()); 
        lessons.append(dict(id=lid,title=meta['title'],summary=meta.get('summary',''),min=meta.get('min') or max(3,round(words/190)),level=meta.get('level',''),kw=meta.get('kw',''),heads=heads))
        bodies[lid]=body
    if not lessons: continue
    manifest.append(dict(id=tid,title=title,blurb=blurb,lessons=lessons))
    js='window.LESSONS=window.LESSONS||{};window.LESSONS[%s]=%s;'%(json.dumps(tid),json.dumps(bodies,ensure_ascii=False).replace('</script','<\\/script'))
    open(f'{ROOT}/assets/js/content/{tid}.js','w',encoding='utf-8').write(js)
open(f'{ROOT}/assets/js/content/manifest.js','w',encoding='utf-8').write('window.MANIFEST=%s;'%json.dumps(manifest,ensure_ascii=False))

# harness sources for the in-browser runner
hj=open(f'{ROOT}/tools/harness.js',encoding='utf-8').read(); hp=open(f'{ROOT}/tools/harness.py',encoding='utf-8').read()
open(f'{ROOT}/assets/js/lab/harness-src.js','w',encoding='utf-8').write('window.Anumana.HARNESS_JS=%s;\nwindow.Anumana.HARNESS_PY=%s;\n'%(json.dumps(hj),json.dumps(hp)))
# widget scripts
tags=[]
for d in ('widgets','viz','lab'):
    for fp in sorted(glob.glob(f'{ROOT}/assets/js/{d}/*.js')):
        if d=='lab' and not os.path.basename(fp).startswith('x-'): continue   # lab-ui etc. are lazy pages
        tags.append(f'<script src="assets/js/{d}/{os.path.basename(fp)}" defer></script>')
ix=open(f'{ROOT}/index.html',encoding='utf-8').read()
ix=re.sub(r'<!--WIDGETS-->.*?<!--/WIDGETS-->','<!--WIDGETS-->\n'+'\n'.join(tags)+'\n<!--/WIDGETS-->',ix,flags=re.S)
open(f'{ROOT}/index.html','w',encoding='utf-8').write(ix)
print('tracks:',[(t['id'],len(t['lessons'])) for t in manifest],'widget scripts:',len(tags))
