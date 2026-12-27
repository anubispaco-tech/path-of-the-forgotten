import json,sys,collections as C
G=C.OrderedDict()
for f in sys.argv[1:]:
    for r in json.load(open(f)):G.setdefault(r['label'],[]).append(r)
md=lambda v:sorted(x or 0 for x in v)[len(v)//2]
for l,v in G.items():
    s=C.Counter()
    for r in v:
        for k,x in r['src'].items():s[k]+=x/len(v)
    print(f"{l:26} n{len(v)} 過關{sum(bool(r['win']) for r in v)/len(v):4.0%} 房{md([r['room'] for r in v]):2} 段{md([r['segs'] for r in v])}({min(r['segs'] for r in v)}-{max(r['segs'] for r in v)}) 時{md([r['t'] for r in v]):4} Lv{md([r['rlv'] for r in v]):2} 殺{md([r['kills'] for r in v]):4} 受傷{sum(r['dmg'] for r in v)/len(v):5.2f} 王{md([r['boss'] for r in v]):5} 轉傷{sum(r['phHits'] for r in v)/max(1,sum(r['ph'] for r in v)):.2f}",' '.join(f'{k}:{x:.2f}' for k,x in s.most_common(4)),dict(C.Counter(r['by'] for r in v if r['by']).most_common(3)))
