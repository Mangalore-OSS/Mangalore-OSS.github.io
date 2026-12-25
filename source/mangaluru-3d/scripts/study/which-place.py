# Run from the root of the repository: python3 -I scripts/study/which-place.py "walk 40 m" "(40,1,.2,.2,True,0,0)"
# (metres walked, error of each thing in m, share missed, share of wrong extras, kinds known, error a whole street shares, rough GPS in m or 0)
# SIMULATION: which place is this? A phone walks, collects the things it passes (sizes true, thanks to its motion tracking), and knows neither place nor direction.
import json,math,random,time,sys
random.seed(11); L='dataset/layers/'; T0=time.time()
m=lambda c:((c[0]-74.8450592)*108530,(c[1]-12.87586)*110620)
G=lambda n:[f for f in json.load(open(L+n+'.geojson'))['features'] if f['properties'].get('status')!='removed']
P=[(*m(f['geometry']['coordinates']),k) for n,k in(('trees',0),('street-lights',1),('poles',2)) for f in G(n) if f['geometry']['type']=='Point']
for f in G('buildings'):
    for c in f['geometry']['coordinates'][0][:-1]: P.append((*m(c),3))
lines=[]
for f in G('roads'):
    if f['geometry']['type']=='LineString':
        q=[m(c) for c in f['geometry']['coordinates']]; o=[]
        for a,b in zip(q,q[1:]):
            d=math.dist(a,b); n=max(1,int(d/2)); o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
        if len(o)>45: lines.append(o)
C=4.; grid={}
for i,p in enumerate(P): grid.setdefault((int(p[0]//C),int(p[1]//C)),[]).append(i)
def near(x,y,k,r):
    b=r*r
    for gx in range(int((x-r)//C),int((x+r)//C)+1):
        for gy in range(int((y-r)//C),int((y+r)//C)+1):
            for i in grid.get((gx,gy),()):
                p=P[i]
                if (k<0 or p[2]==k): b=min(b,(p[0]-x)**2+(p[1]-y)**2)
    return b
# all pairs 8 to 40 m apart, by kinds and length
B=10.; big={}; pairs={}
for i,p in enumerate(P): big.setdefault((int(p[0]//B),int(p[1]//B)),[]).append(i)
for i,p in enumerate(P):
    for gx in range(int(p[0]//B)-4,int(p[0]//B)+5):
        for gy in range(int(p[1]//B)-4,int(p[1]//B)+5):
            for j in big.get((gx,gy),()):
                if i!=j:
                    d=math.dist(p[:2],P[j][:2])
                    if 8<d<40: pairs.setdefault((p[2],P[j][2],int(d)),[]).append((i,j))
def trial(walk,sig,miss,extra,kinds,shift=0,gps=0):
    l=random.choice([l for l in lines if len(l)*2>walk+4]); a=random.randrange(0,len(l)-int(walk/2)); path=l[a:a+max(1,int(walk/2)+1)]
    mx,my=path[len(path)//2]; th=random.uniform(0,6.283); c,s=math.cos(th),math.sin(th); sx,sy=[shift*f(random.uniform(0,6.28)) for f in(math.cos,math.sin)]
    ids={i for x,y in path[::3]+[path[-1]] for gx in range(int(x//B)-2,int(x//B)+3) for gy in range(int(y//B)-2,int(y//B)+3) for i in big.get((gx,gy),()) if math.dist((x,y),P[i][:2])<18 and random.random()>0}
    O=[]
    for i in ids:
        if random.random()<miss: continue
        x,y=P[i][0]+sx+random.gauss(0,sig)-mx,P[i][1]+sy+random.gauss(0,sig)-my; O.append((c*x-s*y,s*x+c*y,P[i][2]))
    for _ in range(int(len(O)*extra)): O.append((random.uniform(-walk/2-10,walk/2+10),random.uniform(-18,18),random.randrange(4)))
    if len(O)<4: return None
    random.shuffle(O); best=[]; kk=(lambda k:k) if kinds else (lambda k:-1); cand=[(u,v) for u in O for v in O if u is not v and 14<math.dist(u[:2],v[:2])<40]; random.shuffle(cand)
    for u,v in sorted(cand[:60],key=lambda q:sum(len(pairs.get((q[0][2],q[1][2],int(math.dist(q[0][:2],q[1][:2]))+w),())) for w in(-1,0,1)))[:10]:
        d=math.dist(u[:2],v[:2]); au=math.atan2(v[1]-u[1],v[0]-u[0])
        for w in(-2,-1,0,1,2):
            for i,j in pairs.get((u[2],v[2],int(d)+w),()):
                p,q=P[i],P[j]; r=math.atan2(q[1]-p[1],q[0]-p[0])-au; cr,sr=math.cos(r),math.sin(r); tx=(p[0]+q[0])/2-(cr*(u[0]+v[0])/2-sr*(u[1]+v[1])/2); ty=(p[1]+q[1])/2-(sr*(u[0]+v[0])/2+cr*(u[1]+v[1])/2); sc=0
                for n,o in enumerate(O[:60]):
                    if n==8 and sc<2.5: break
                    sc+=math.exp(-near(cr*o[0]-sr*o[1]+tx,sr*o[0]+cr*o[1]+ty,kk(o[2]),3.5)/4.5) if near(cr*o[0]-sr*o[1]+tx,sr*o[0]+cr*o[1]+ty,kk(o[2]),3.5)<12 else 0
                best.append((sc,tx,ty))
    if gps: gx,gy=mx+random.gauss(0,gps/2),my+random.gauss(0,gps/2); best=[b for b in best if math.dist(b[1:],(gx,gy))<gps*1.5]
    if not best: return (len(O),999,999)
    best.sort(reverse=True); top=[]
    for b in best:
        if all(math.dist(b[1:],t[1:])>12 for t in top): top.append(b)
        if len(top)==5: break
    E=[math.dist(b[1:],(mx,my)) for b in top]; return (len(O),E[0],min(E))
name,arg=sys.argv[1],eval(sys.argv[2]); R=[]; none=0
while time.time()-T0<48 and len(R)<120:
    r=trial(*arg); 
    if r: R.append(r)
    else: none+=1
n=len(R); print(f'{name:44} n={n:3} (too few things: {none}) things {sorted(r[0] for r in R)[n//2]:3}  of all tries: right place first {100*sum(r[1]<8 for r in R)/(n+none):3.0f}%  among five {100*sum(r[2]<8 for r in R)/(n+none):3.0f}%')
