# works out the ordinary streets between the places. python city.py <scratch> <lin-src>
import sys,json,re,math
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFont
S,L=sys.argv[1:3]
import os; D=os.path.dirname(os.path.abspath(__file__))
old=np.asarray(Image.open(D+'/oldground.png'))//100 # the ground of the old town in squares of 50 cm: 1 free, 2 something stands there
def O(x,z):
    i,k=int((x+145)*2),int((z+75)*2); return old[k,i] if 0<=k<600 and 0<=i<700 else 0
src=open(L+'/src/05-layout.js',encoding='utf8').read()
PC=[(m[0],*map(float,m[1:])) for m in re.findall(r'^    \["(\w+)", ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+), (\d)(?:, 1)?\]',src,re.M)]
X0,Z0,X1,Z1=-180,-450,330,218; W,H=X1-X0,Z1-Z0
def R(m,a,b,c,d,v=True): m[max(0,int(round(c-Z0))):max(0,int(round(d-Z0))),max(0,int(round(a-X0))):max(0,int(round(b-X0)))]=v
z=lambda:np.zeros((H,W),bool)
rect={}; P=z(); walk=z(); wallm=z()
for n,a,b,c,d,X,Z,q in PC:
    w,h=(d-c,b-a) if q in(1,3) else (b-a,d-c); rect[n]=(X-w/2,X+w/2,Z-h/2,Z+h/2); R(P,*rect[n])
def back(X,Z):
    for n,a,b,c,d,PX,PZ,q in PC:
        r=rect[n]
        if r[0]<=X<=r[1] and r[2]<=Z<=r[3]:
            u,v=X-PX,Z-PZ
            if q==1: u,v=-v,u
            return (a+b)/2+u,(c+d)/2+v
    return None
FR=(97,196,81,163)
for k in range(H):
    for i in range(W):
        if P[k,i]:
            p=back(X0+i+.5,Z0+k+.5)
            if p: walk[k,i]=O(*p)==1
# what changed since that picture: no parked cars beside Yu Garden, and Pudong is open to its river walk and to the west
R(walk,59,105,2,5); [R(walk,*rect[n]) for n in ('lake','bazaar','trees')]; R(walk,141,145,23,82); R(walk,280,284,23,31)
# Nanjing Road (1 January 2027): open at the top and the bottom, at North street, the side street and the snack alley; houses along the rest
for n in ('nanjing','njtop'): R(walk,*rect[n])
for a_,b_,c_,d_ in [(151,163,-106,-95),(151,163,-90,-78),(151,163,-71,-36),(184.5,191,-106,-77),(184.5,191,-71,-36),(184.5,191,-147,-117)]: R(walk,a_,b_,c_,d_,False)
R(walk,163,182,-157,-155); R(walk,180,182,-169,-155) # streets in front of the hotel at the top, and beside it
R(walk,217,224,-36,-34) # the corner beside the pale bank
# 1000 Trees: it lies open to the streets on both sides; the back of the station stays, the water goes through at the top and at the bottom
t=rect['trees']; R(walk,t[0],t[1],t[2],t[2]+2,False); R(walk,t[0]+46,t[0]+91,t[3]-2,t[3],False); R(walk,t[0]+1,t[0]+17,t[3]-2,t[3],False)
# the ground kept for Jade Buddha Temple (ilkem sends photos later): one block of ordinary houses for now, with a street all round it
JADE=(124,164,-350,-314)
# the french lanes are not in the export yet: open all round
if not walk[int(rect['french'][2]-Z0)+2:int(rect['french'][3]-Z0)-2,int(rect['french'][0]-X0)+2:int(rect['french'][1]-X0)-2].any():
    a,b,c,d=rect['french']; R(walk,a,b,c,d); R(walk,a+7,b-7,c+7,d-7,False)
# Jing'an Temple is bigger than on that picture: pavement and squares all round it, the temple in the middle
a,b,c,d=rect['jingan']; R(walk,a,b,c,d); R(walk,a+2,b-18,c+2,d-6,False)
# ---------- water: the big river and the creek, real shapes
CK=[]
for q in json.load(open(D+'/creek.json')):
    for p in q: CK.append(((p[0]-31.238)*111320/14+168,(p[1]-121.4865)*111320*math.cos(math.radians(31.23))/14-22))
im=Image.new('L',(W*4,H*4)); dr=ImageDraw.Draw(im); pts=[((x-X0)*4,(y-Z0)*4) for x,y in CK]
json.dump(CK,open(S+'/ck.json','w'))
segs=json.load(open(D+'/creek.json')); 
for q in segs:
    l=[(((p[0]-31.238)*111320/14+168-X0)*4,((p[1]-121.4865)*111320*math.cos(math.radians(31.23))/14-22-Z0)*4) for p in q]
    dr.line(l,fill=255,width=44,joint='curve')
    for u in l: dr.ellipse((u[0]-22,u[1]-22,u[0]+22,u[1]+22),fill=255)
# above 1000 Trees the creek goes straight on to the edge of the town: its real bends up there would cut the streets (meets CRK in 38-trees)
dr.rectangle((0,0,W*4,(t[3]-Z0)*4-1),fill=0); dr.line([((x-X0)*4,(y-Z0)*4) for x,y in ((285.5,t[2]+2),(286.5,-400),(292,-452))],fill=255,width=46,joint='curve')
dr.rectangle(((t[0]-X0)*4,(t[2]-Z0)*4,(t[1]-X0)*4-1,(t[3]-Z0)*4-1),fill=0)
creek=np.asarray(im.resize((W,H),Image.BOX))>127
river=z()
b=rect['bund']; pu=rect['pudong']
# the river: below the Bund, then down on both sides of Pudong
for k in range(H):
    v=Z0+k+.5
    for i in range(W):
        u=X0+i+.5
        # the shore of the town: along the Bund, down beside Yu Garden and the temple, then straight on below Lin's streets.
        # The river bends there like the real one, with Pudong in the bend (ilkem, 1 January 2027: Yu Garden must not touch the other side)
        top=-22 if u>112 else 64; was=-22.5
        if u>258: top=-22+(u-258)*0.35
        if u>268: was=-14+(u-268)*0.2
        bot=was+42 if u>140 else was+46
        if v>top and (v<bot if u<140 else (v<22 if u<pu[1]+6 else True)): river[k,i]=True
        if u<pu[0]-6 and v>top: river[k,i]= v<110
R(river,*pu,False)
# the river reaches the quay of Pudong, which is part of the place
over=P&river # the Bund stands over the water, and the edge runs on below it
moat=z(); R(moat,pu[0],pu[1]+16,pu[2]-2,22); P&=~moat; river|=moat
water=(river|creek)&~P
mouth=z(); R(mouth,227,258,-37,-10); river|=mouth
# ---------- where the town is
core=z()
for n,r in rect.items():
    if n not in('market','pudong','tunnel2','trees'): R(core,r[0],min(r[1],81) if n=='jingan' else r[1],max(r[2],-371) if n=='jingan' else r[2],r[3]) # the edge of the town stays where it was
AV=json.load(open(D+'/avenues.json')); A=z(); AR=[]
for x0,z0,x1,z1 in AV:
    a,b_=sorted((x0,x1)); c,d=sorted((z0,z1)); r=(a-5.5,b_+5.5,c-5.5,d+5.5); R(A,*r); R(core,*r); AR.append(r)
R(core,t[0],t[1],t[2]+17,t[3]); R(core,*JADE)
R(core,-22,112,34,64) # the town goes down to the river everywhere
for x,zz in CK:
    if zz>-330 and x>190 and zz<-45: R(core,x-9,x+9,zz-9,zz+9)
for a,b_,c,d in [(-140,-100,-468,-430)]: pass
# the edge of the town: long straight rows of houses with square corners (ilkem, 1 January 2027: no more zigzag, no grey walls in the gaps).
# squares of Q m, each one that the places and their street need; the grid lies where that takes the least ground
far=nd.distance_transform_cdt(~core,'chessboard')<=25; Q=32; best=None
for oz in range(0,Q,2):
    for ox in range(0,Q,2):
        m_=np.pad(far,((Q-oz,Q*2),(Q-ox,Q*2))); m_=m_[:m_.shape[0]//Q*Q,:m_.shape[1]//Q*Q]; c_=m_.reshape(m_.shape[0]//Q,Q,-1,Q).any((1,3)); c_=nd.binary_fill_holes(c_)
        edge_=int((c_[1:]!=c_[:-1]).sum()+(c_[:,1:]!=c_[:,:-1]).sum()); turn=int((((c_[1:,1:].astype(int)+c_[1:,:-1]+c_[:-1,1:]+c_[:-1,:-1])%2)==1).sum())
        v=c_.sum()*Q*Q+turn*600
        if best is None or v<best[0]: best=(v,oz,ox,c_,turn,c_.sum()*Q*Q)
_,oz,ox,c_,turn,ar=best; m_=c_.repeat(Q,0).repeat(Q,1); town=m_[Q-oz:Q-oz+H,Q-ox:Q-ox+W].copy(); print('town edge: corners',turn,'m2',ar,'grid',oz,ox)
# Pudong
m=rect['market']; pud=z(); R(pud,pu[0]-6,pu[1]+16,22,217); R(pud,-10,pu[1]+16,110,217) # and the streets on the other side, south of it
pud&=~moat; river&=~(pud); water=(river|creek)&~(P&~mouth)&~pud
north=town&~pud&~river; land=(north|pud)
lab,k=nd.label(land); 
water&=~land|creek
land&=~water
# ---------- edges: a closed row of houses, a street behind it
pad=lambda m_,r_: nd.distance_transform_edt(~m_)<=r_
wet=pad(river,1.5)|pad(creek,1.5)
inner=nd.distance_transform_cdt(np.pad(land|water|P,1),'chessboard')[1:-1,1:-1]
rim=(inner<=9)&land
st=z()                        # streets
st|=(inner>9)&(inner<=16)&land
shore=(pad(water,7)|pad(river,8))&land; st|=shore
# ---------- round each place: a street where it is open, houses against it where it is closed
house=z(); thin=[]
def side(r,name):
    a,b_,c,d=[int(round(v)) for v in r]; dep=9
    for s in 'nswe':
        n0,n1=(a,b_) if s in 'ns' else (c,d); run=None; runs=[]
        for t in range(n0,n1+1):
            i,k={'n':(t,c+1),'s':(t,d-2),'w':(a+1,t),'e':(b_-2,t)}[s]
            o=bool(walk[k-Z0,i-X0]) if t<n1 and P[k-Z0,i-X0] else None
            if run is None or run[0]!=o:
                if run: runs.append((run[0],run[1],t))
                run=(o,t)
        # merge little gaps
        for o,u,v in runs:
            if o is None: continue
            e={'n':(u,v,c-dep,c),'s':(u,v,d,d+dep),'w':(a-dep,a,u,v),'e':(b_,b_+dep,u,v)}[s]
            if o: open_.append(e)
            elif v-u>=6: R(house,*e); 
            name in('banks','dome') or thin.append((s,u,v,{'n':c,'s':d,'w':a,'e':b_}[s],bool(o)))
open_=[]
for n,r in rect.items(): side(r,n)
for e in open_: R(house,*e,False); R(st,*e)
house&=~P&~A&land&~shore&~rim
ring=(nd.distance_transform_cdt(~(P|house),'chessboard')<=6)&land; st|=ring
st|=A
# ---------- the grid
rng=np.random.RandomState(7)
def lines(a,b_):
    o=[];v=a
    while v<b_: o.append(v); v+=rng.choice([34,38,42,46])
    return o
gs=z()
for v in lines(X0+20,X1): R(gs,v-3.5,v+3.5,Z0,Z1)
HZ=lines(Z0+22,Z1)
for v in HZ: R(gs,X0,X1,v-3.5,v+3.5)
# the other side of the river: lanes, a little park and a square, so that its blocks are not all alike
for r_ in [(6,24,139,143),(20,24,110,143),(60,88,140,162),(72,76,110,140),(104,108,140,162),(106,131,140,144),(26,30,170,201),(6,42,184,188),(64,88,184,188),(60,64,170,201),(96,112,170,186),(112,131,182,186)]: R(gs,*r_)
# round 1000 Trees the streets follow the real map (ilkem, 1 January 2027: "the streets dont make too much sense"): Anyuan Road runs from
# Jing'an past the temple's ground to the mall, two lanes lead from the main road to the mall's side street
R(gs,101,196,-381,-278,False)
for r_ in [(92,178,-358.5,-351.5),(92,178,-314,-307),(117,124,-358,-278),(164,173,-358,-278),(183,202,-334,-328),(183,202,-307,-301),(140,146,-307,-278)]: R(gs,*r_)
st|=gs&land&(inner>9)
BR=[]
print('lines',HZ)
for zz in HZ:
    k=int(zz-Z0); on=np.where(creek[max(0,k-4):k+5].any(0))[0] if 6<k<H-6 else []
    if len(on)==0 or zz>-60 or zz<-330: continue
    for run in np.split(on,np.where(np.diff(on)>1)[0]+1):
        a,b_=run[0]-1,run[-1]+2
        if b_-a<34 and land[k,a-3] and land[k,b_+3] and not P[k,a-4:b_+4].any(): w=5.5 if A[k,a] else 3; BR.append([int(a+X0),int(b_+X0),float(zz-w),float(zz+w)]); w==3 and (R(st,a+X0-6,a+X0,zz-3,zz+3),R(st,b_+X0,b_+X0+6,zz-3,zz+3))
print('bridges',BR)
st&=land&~P&~house|A&~P
st&=~(rim&~A)
hs=land&~P&~st
# ---------- into rectangles
def rects(mask,least,want=None):
    m_=mask.copy(); out=[]
    while True:
        h=np.zeros(W,int); best=(0,)
        for k in range(H):
            h=np.where(m_[k],h+1,0); stk=[]
            if not h.any(): continue
            for i in range(W+1):
                cur=h[i] if i<W else 0; s=i
                while stk and stk[-1][1]>=cur:
                    s,hh=stk.pop(); w_=i-s; ar=hh*w_ if min(hh,w_)>=least else 0
                    if ar>best[0]: best=(ar,s,k-hh+1,i,k+1)
                stk.append((s,cur))
        if best[0]==0: return out,m_
        _,a,c,b_,d=best; m_[c:d,a:b_]=False; out.append([a+X0,b_+X0,c+Z0,d+Z0])
def comps(mask,least):
    out=[]; rest=z(); lab,n=nd.label(mask)
    for i,s in enumerate(nd.find_objects(lab)):
        sub=lab[s]==i+1; m_=np.zeros((H,W),bool); 
        o,l=rects_small(sub,least); out+=[[a+s[1].start+X0,b_+s[1].start+X0,c+s[0].start+Z0,d+s[0].start+Z0] for a,b_,c,d in o]; rest[s]|=l
    return out,rest
def rects_small(m_,least):
    m_=m_.copy(); hh_,ww=m_.shape; out=[]
    while m_.any():
        h=np.zeros(ww,int); best=(0,)
        for k in range(hh_):
            h=np.where(m_[k],h+1,0)
            if not h.any(): continue
            stk=[]
            for i in range(ww+1):
                cur=int(h[i]) if i<ww else 0; s=i
                while stk and stk[-1][1]>=cur:
                    s,q_=stk.pop(); w_=i-s
                    if min(q_,w_)>=least and q_*w_>best[0]: best=(q_*w_,s,k-q_+1,i,k+1)
                stk.append((s,cur))
        if not best[0]: break
        _,a,c,b_,d=best; m_[c:d,a:b_]=False; out.append((a,b_,c,d))
    return out,m_
def strips(mask):
    live={}; out=[]
    for k in range(H+1):
        row={}
        if k<H:
            d=np.diff(np.concatenate(([0],mask[k].astype(int),[0]))); 
            for a,b_ in zip(np.where(d==1)[0],np.where(d==-1)[0]): row[(a,b_)]=1
        for key in [q for q in live if q not in row]: out.append([int(key[0])+X0,int(key[1])+X0,live.pop(key)+Z0,k+Z0])
        for key in row: live.setdefault(key,k)
    return out
blocks,rest=comps(hs,6)
# the last slivers between a house and slanting water: the water comes up to the house
for b_ in blocks: # a narrow one belongs to the house next to it
    for _ in range(3):
        for i_,o_ in ((0,-1),(1,0)):
            s_=(slice(b_[2]-Z0,b_[3]-Z0),b_[i_]-X0+o_)
            if 0<=s_[1]<W and (rest&rim)[s_].mean()>=.7: rest[s_]=False; hs[s_]=True; b_[i_]+=1 if i_ else -1
edge=[]; water|=rest&rim; land&=~water; rest&=~rim
st|=rest
# streets nobody can reach are closed
full=st|(walk&P)
for b_ in BR: R(full,*b_)
R(full,222,275,-32,-28)
lab,n=nd.label(full); cnt=np.bincount(lab.ravel()); cnt[0]=0; print('pieces of walkable ground over 40 m2:',sorted([int(c) for c in cnt if c>40],reverse=True)[:12])
ways=strips(st)
print('corner walls',len(edge),'m2',sum((b-a)*(d-c) for a,b,c,d in edge)); print('blocks',len(blocks),'street pieces',len(ways),'street m2',int(st.sum()),'house m2',int(sum((b-a)*(d-c) for a,b,c,d in blocks)))
wr=strips(water&pad(land|P,60))
# where land meets water: stone edge and railing
shoreE=[]
from skimage.measure import find_contours,approximate_polygon
wf=nd.gaussian_filter((water|over).astype(float),1.3); nearland=pad(land&~rim,2.2)&~pad(P,.9)
PL=[]
for c in find_contours(wf,0.6):
    keep=[]
    for k_ in range(len(c)):
        zc,xc=c[k_][0]+.5,c[k_][1]+.5; i_,j_=min(W-1,int(xc)),min(H-1,int(zc)); X,Z=xc+X0,zc+Z0
        ok=nearland[j_,i_] and not any(a_-5<X<b_+5 and c_-.3<Z<d_+.3 for a_,b_,c_,d_ in BR) and 2<xc<W-2 and 2<zc<H-2
        if ok: keep.append((X,Z))
        elif len(keep)>3: PL.append(keep); keep=[]
        else: keep=[]
    if len(keep)>3: PL.append(keep)
for l in PL:
    l=np.array(l); m=len(l)//2; d_=l[min(m+1,len(l)-1)]-l[m-1]; n_=np.array([d_[1],-d_[0]])/max(1e-6,np.hypot(*d_))  # left hand side of the way (z down)
    q_=l[m]+n_*1.2; w_=wf[min(H-1,max(0,int(q_[1]-Z0))),min(W-1,max(0,int(q_[0]-X0)))]
    if w_<.6: l=l[::-1]
    a_=approximate_polygon(l,.3)
    # along the big river: straight lines and sharp corners
    if a_[:,1].min()>-37 and np.hypot(*(a_[1:]-a_[:-1]).T).sum()>8:
        sg=[(p,q) for p,q in zip(a_[:-1],a_[1:]) if np.hypot(*(q-p))>4.2]
        if sg:
            o=[sg[0][0]]
            for (p,q),(r,s) in zip(sg[:-1],sg[1:]):
                d1,d2=q-p,s-r; den=d1[0]*d2[1]-d1[1]*d2[0]
                if abs(den)/np.hypot(*d1)/np.hypot(*d2)<.08: m_=(q+r)/2; o+=[m_] if abs(q[1]-r[1])<1.5 or abs(d1[1])>1 else [np.array([m_[0],q[1]]),np.array([m_[0],r[1]])]; continue
                t_=((r[0]-p[0])*d2[1]-(r[1]-p[1])*d2[0])/den; c_=p+d1*t_
                o+=[c_] if np.hypot(*(c_-(q+r)/2))<5 else [q,r]
            o.append(sg[-1][1])
            # a little longer at both ends, and in one line with the railing of the Bund
            for e_,i_ in ((0,1),(-1,-2)): d1=o[e_]-o[i_]; o[e_]=o[e_]+d1/np.hypot(*d1)*.8
            a_=np.array(o); a_[abs(a_[:,1]+21.65)<.15,1]=-22.15
    shoreE.append([[round(float(u),2),round(float(v),2)] for u,v in a_])
print('shore lines',len(shoreE),'points',sum(map(len,shoreE)))
AZ=[[float(v) for v in r] for r in AR]
flat_=lambda l:[[round(v,1) if v%1 else int(v) for v in r] for r in l]
open(L+'/src/06-city.js','w',encoding='utf8',newline='\n').write('// Made by city.py: the ordinary streets between the places, in new coordinates. blocks and edge: houses [x0, x1, z0, z1]; ways: ground to walk on; avenues: with cars;\n// thin: the sides of each place [side, from, to, line, open]; shore: lines [[x, z], ...] where land meets water, the water on the left hand\nvar CITYPLAN = '+json.dumps({'blocks':flat_(blocks),'edge':flat_(edge),'ways':flat_(ways),'avenues':flat_(AZ),'water':flat_(wr),'bridges':flat_(BR),'shore':shoreE,'thin':[t_ for t_ in thin if not t_[4]]},separators=(',',':'))+';\n')
json.dump({'blocks':blocks,'ways':ways,'water':wr,'thin':thin,'rect':rect},open(S+'/city.json','w'))
K=4; a=np.zeros((H,W,3),np.uint8); a[:]=(232,234,230); a[st]=(250,250,250); a[A&st]=(214,214,220); a[hs]=(246,214,150); a[rim&hs]=(226,190,130); a[water]=(160,206,230); a[P]=(186,214,198); a[P&walk]=(222,244,230); a[rest]=(255,170,170)
im=Image.fromarray(a).resize((W*K,H*K),0); dr=ImageDraw.Draw(im); f=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',26)
for a_,b_,c,d in BR: dr.rectangle(((a_-X0)*K,(c-Z0)*K,(b_-X0)*K-1,(d-Z0)*K-1),fill=(120,120,130))
for a_,b_,c,d in edge: dr.rectangle(((a_-X0)*K,(c-Z0)*K,(b_-X0)*K-1,(d-Z0)*K-1),fill=(150,90,40))
for a_,b_,c,d in blocks: dr.rectangle(((a_-X0)*K,(c-Z0)*K,(b_-X0)*K-1,(d-Z0)*K-1),outline=(180,130,60))
for n,r in rect.items(): dr.text(((r[0]+r[1])/2*K-X0*K,(r[2]+r[3])/2*K-Z0*K),n,font=f,fill=(10,90,50),anchor='mm',stroke_width=3,stroke_fill='white')
for v in range(-150,330,50): dr.text(((v-X0)*K,8),str(v),font=f,fill=(200,0,0))
for v in range(-400,200,50): dr.text((4,(v-Z0)*K),str(v),font=f,fill=(0,0,200))

for l in shoreE: dr.line([((x-X0)*K,(z_-Z0)*K) for x,z_ in l],fill=(200,0,120),width=3)
im.save(S+'/city.png')
