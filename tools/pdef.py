"""Problem definitions. Each tools/problems/*.py calls P(...).  build_problems.py computes expected outputs from the Python
reference, verifies the JavaScript reference in node, and writes assets/js/data/problems*.js"""
REG = []
def P(**k):
    k.setdefault('hints', []); k.setdefault('tags', ''); k.setdefault('big', [])
    REG.append(k); return k
