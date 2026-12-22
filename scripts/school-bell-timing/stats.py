import json,statistics as st
def load(f='raw.json'):
    return json.load(open(f))
def key(r): return (r['set'],r['part'],r.get('level'),r.get('name') if r['set']=='variants' else None)
def base(R):
    T={}
    for r in R:
        if r['plan']=='today' and r['set'] in('plans','evening','variants'): T[key(r)]=r
        if r['set']=='streets' and r['kind']=='as it is': T[('streets',r['part'],None,None)]=r
        if r['set']=='drivers' and r['w']==0.5: T[('drivers',r['part'],None,None)]=r
    return T
def pct(L,q):
    L=sorted(L); i=(len(L)-1)*q; a=int(i); return L[a]+(L[min(a+1,len(L)-1)]-L[a])*(i-a)
def diff(r,b,i=0):
    n=min(len(r['r']),len(b['r'])); A=[x[i] for x in r['r'][:n]]; B=[x[i] for x in b['r'][:n]]; d=[100*(x/y-1) for x,y in zip(A,B)]
    return [st.median(d),pct(d,.1),pct(d,.9)],sum(x<0 for x in d),n,[a-b for a,b in zip(A,B)]
