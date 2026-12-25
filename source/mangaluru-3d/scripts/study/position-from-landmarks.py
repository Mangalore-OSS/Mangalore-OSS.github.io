# SIMULATION: how well would a phone know its place from OUR landmarks, if each landmark is off by some metres?
import json,math,random,statistics as st
random.seed(7); L='dataset/layers/' # run from the root of the repository
m=lambda c:((c[0]-74.8450592)*108530,(c[1]-12.87586)*110620)
G=lambda n:[f for f in json.load(open(L+n+'.geojson'))['features'] if f['properties'].get('status')!='removed']
P=[(*m(f['geometry']['coordinates']),'t') for n in('trees','street-lights','poles') for f in G(n) if f['geometry']['type']=='Point']
for i,f in enumerate(G('buildings')):
    for c in f['geometry']['coordinates'][0][:-1]: P.append((*m(c),'b%d'%i))
roads=[f for f in G('roads') if f['geometry']['type']=='LineString']; S=[]
for f in roads:
    q=[m(c) for c in f['geometry']['coordinates']]
    for a,b in zip(q,q[1:]):
        d=math.dist(a,b)
        if d>8: t=random.random(); S.append((a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),math.atan2(b[0]-a[0],b[1]-a[1])))
wrap=lambda x:(x+math.pi)%(2*math.pi)-math.pi
def solve(obs,x,y,h):
    for it in range(25): # Gauss-Newton, wrong matches lose their weight (Cauchy)
        A=[[1e-9*(i==j) for j in range(3)] for i in range(3)]; B=[0]*3
        for e,n,b in obs:
            dx,dy=e-x,n-y; r2=max(4,dx*dx+dy*dy); r=wrap(b-(math.atan2(dx,dy)-h)); s=math.hypot(math.radians(1),1/math.sqrt(r2)); w=1/(s*s*(1+(r/s/2.4)**2)); J=(-dy/r2,dx/r2,-1)
            for i in range(3):
                B[i]+=w*J[i]*r
                for j in range(3): A[i][j]+=w*J[i]*J[j]
        M=[A[i]+[B[i]] for i in range(3)]
        for i in range(3):
            p=max(range(i,3),key=lambda k:abs(M[k][i])); M[i],M[p]=M[p],M[i]
            if abs(M[i][i])<1e-12: return x,y
            for k in range(3):
                if k!=i: q=M[k][i]/M[i][i]; M[k]=[u-q*v for u,v in zip(M[k],M[i])]
        d=[M[i][3]/M[i][i] for i in range(3)]; c=min(1,5/(math.hypot(d[0],d[1])+1e-9)); x+=c*d[0]; y+=c*d[1]; h+=c*d[2]
    return x,y
def run(sig,shift,wrong,cap,fov=70,n=500):
    E=[];K=[]
    for _ in range(n):
        x,y,h=random.choice(S); h+=random.uniform(-.6,.6); x+=random.uniform(-3,3); y+=random.uniform(-3,3)
        V=[p for p in P if 4<math.hypot(p[0]-x,p[1]-y)<70 and abs(wrap(math.atan2(p[0]-x,p[1]-y)-h))<math.radians(fov/2)]
        if len(V)<4: continue
        random.shuffle(V); V=V[:cap]; a=random.uniform(0,6.28); sx,sy=shift*math.cos(a),shift*math.sin(a); obs=[]
        for p in V:
            b=wrap(math.atan2(p[0]-x,p[1]-y)-h+random.gauss(0,math.radians(1)))
            if random.random()<wrong: b=math.radians(random.uniform(-fov/2,fov/2))
            obs.append((p[0]+random.gauss(0,sig)+sx,p[1]+random.gauss(0,sig)+sy,b))
        X=solve(obs,x+random.gauss(0,5),y+random.gauss(0,5),h+random.gauss(0,.15)); E.append(math.dist(X,(x,y))); K.append(len(V))
    E.sort(); return f'n={len(E)} landmarks {st.median(K):.0f}  middle {E[len(E)//2]:.2f} m  within 2 m {100*sum(e<2 for e in E)/len(E):.0f}%'
print(len(P),'landmarks',len(S),'places')
for lab,a in [('one look, 5',(1,0,0,5)),('one look, 15',(1,0,0,15)),('turn round, 10',(1,0,.2,10,360)),('turn round, 20',(1,0,.2,20,360)),('turn round, 40',(1,0,.2,40,360)),('turn round, 20, off 2 m',(2,0,.2,20,360)),('turn round, 40, street shifted 3 m',(1,3,.2,40,360))]: print(f'{lab:38}',run(*a))
