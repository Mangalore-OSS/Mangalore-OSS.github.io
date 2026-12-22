# raw.json (and sure.json) -> the page's numbers and the open tables. Nothing on the page is typed by hand that comes from a run.
import json,os,csv,statistics as st,collections,sys
from stats import *
R=load('raw.json')
for m in(load('more.json') if os.path.exists('more.json') else []):
    next(r for r in R if r['set']==m['set'] and r['level']==m['level'] and r['plan']==m['plan'])['r'].extend(m['r'])
for m in(load('wider.json') if os.path.exists('wider.json') else []):
    next(r for r in R if all(r.get(k)==m.get(k) for k in('set','name','plan')))['r'].extend(m['r'])
SURE=load('sure.json') if os.path.exists('sure.json') else []
P=[('none','No school','a holiday'),('same','Everyone at 8:30','one bell for all'),('gap','Spread inside today’s hours','7:50 to 9:30, evenly'),('own','A time for each school','7:15 to 9:15'),('waves','Three groups from 7:45','7:45, 8:15, 8:45'),('area','Each part of town its time','7:45, 8:15, 8:45'),('split','Each school in two halves','7:45 and 8:45'),('early','Everyone at 7:45','before the office rush'),('dawn','Three early groups','7:00, 7:20, 7:40'),('late','Everyone at 9:45','the reported district hours')]
B=base(R); rnd=lambda v:[round(x,1) for x in v]; find=lambda **k:next((r for r in R if all(r.get(a)==b for a,b in k.items())),None)
def D(r,b): 
    if not r or not b: return None
    v,w,n,d=diff(r,b); se=st.stdev(d)/n**.5 if n>1 else 0; return dict(v=rnd(v),better=w,n=n,t=round(st.mean(d)/se,1) if se else 0)
def plan(k,level,part='morning'):
    s='plans' if part=='morning' else 'evening'; return D(find(set=s,level=level,plan=k,part=part),find(set=s,level=level,plan='today',part=part))
def day(k): # morning and evening together, group of drivers by group
    q=[find(set=s,level='normal',plan=p,part=a)for p in(k,'today') for s,a in(('plans','morning'),('evening','evening'))]
    if not all(q): return None
    n=min(len(x['r']) for x in q); a=[q[0]['r'][i][0]+q[1]['r'][i][0] for i in range(n)]; b=[q[2]['r'][i][0]+q[3]['r'][i][0] for i in range(n)]; d=[100*(x/y-1) for x,y in zip(a,b)]; return rnd([st.median(d),pct(d,.1),pct(d,.9)])
plans=[]
for k,n,s in P:
    m=plan(k,'normal'); 
    if m: plans.append(dict(k=k,name=n,short=s,v=m['v'],better=m['better'],n=m['n'],evening=(plan(k,'normal','evening') or {}).get('v'),day=day(k),light=(plan(k,'light') or {}).get('v'),heavy=(plan(k,'heavy') or {}).get('v')))
V={p['k']:p for p in plans}; T0=find(set='plans',level='normal',plan='today')
firsts,gaps=list(range(420,541,15)),[0,10,20,30]; GR={(r['first'],r['gap']):r for r in R if r['set']=='grid'}
grid=[[D(GR.get((f,g)),dict(r=T0['r'][:len(GR[(f,g)]['r'])]))['v'][0] if (f,g) in GR else 0 for g in gaps] for f in firsts]
NM={'same':'One bell at 8:30','waves':'Groups from 7:45','dawn':'Three early groups'}; names=[]
for r in R:
    if r['set']=='variants' and r['name'] not in names: names.append(r['name'])
var=[dict(name=n,v=[(D(find(set='variants',name=n,plan=k),find(set='variants',name=n,plan='today')) or {}).get('v') for k in NM]) for n in names]
doubt=[]
for i,k in enumerate(NM):
    L=[x['v'][i][0] for x in var if x['v'][i]]+[V[k][l][0] for l in('light','heavy') if k in V and V[k][l]]
    if L and k in V: doubt.append(dict(name=NM[k],short=f'{len(L)} other assumptions',v=[V[k]['v'][0],min(L),max(L)]))
drv=[]; W={.1:('Almost nobody','always the usual way'),.25:('One in four',''),.5:('Half','what we assume'),.75:('Three in four',''),1:('Everybody','all follow the same advice')}
for w,(a,b) in W.items():
    x=D(find(set='drivers',part='morning',w=w),find(set='drivers',part='morning',w=.5))
    if x: drv.append(dict(name=a,short=b,v=x['v']))
ST=[]; bs={p:next((r for r in R if r['set']=='streets' and r['part']==p and r['kind']=='as it is'),None) for p in('morning','evening')}; bz={p:next((r for r in SURE if r['part']==p and r['kind']=='as it is'),None) for p in('morning','evening')}
for r in R:
    if r['set']!='streets' or r['kind']=='as it is': continue
    e=next((x for x in ST if x['name']==r['name'] and x['kind']==r['kind']),None)
    if not e: e=dict(name=r['name'],kind=r['kind'],v=[None,None],sure=[None,None]); ST.append(e)
    i=0 if r['part']=='morning' else 1; e['v'][i]=(D(r,bs[r['part']]) or {}).get('v'); z=next((x for x in SURE if x['part']==r['part'] and x['name']==r['name'] and x['kind']==r['kind']),None)
    if z: e['sure'][i]=D(z,bz[r['part']])
json.dump(dict(plans=plans,grid=dict(firsts=firsts,gaps=gaps,v=grid),var=var,doubt=doubt,drivers=drv,streets=ST,today=T0 and round(st.mean(x[0] for x in T0['r'])),school=T0 and round(100*st.mean(x[3]/x[2] for x in T0['r'])),runs=sum(len(r['r'])*(r['seeds']+4) for r in R+SURE)),open('sum.json','w'),ensure_ascii=False)
if __name__=='__main__':
    q=json.load(open('sum.json')); print('today',q['today'],'school share of trips',q['school'],'runs',q['runs'])
    for p in q['plans']: print(p['k'].ljust(6),'morning',p['v'],f"{p['better']}/{p['n']}",'evening',p['evening'],'day',p['day'],'light',p['light'] and p['light'][0],'heavy',p['heavy'] and p['heavy'][0])
    for f,g in zip(firsts,grid): print(f//60,f%60,g)
    for x in var: print(x)
    print(doubt); print(drv); print(len(ST)); 
    for i,p in enumerate(('morning','evening')):
        L=sorted([x for x in ST if x['v'][i]],key=lambda x:x['v'][i][0]); print(p); [print('  ',x['name'],x['kind'],x['v'][i],x['sure'][i]) for x in L[:14]+L[-8:]]
