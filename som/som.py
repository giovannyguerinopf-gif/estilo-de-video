# Trilha, efeitos e mixagem do "Never Honk at Otis". Tudo sintetizado aqui, menos a voz (Kokoro).
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=39.2; N=int(SR*DUR); H=os.path.dirname(os.path.abspath(__file__)); R=np.random.default_rng(7)
T=lambda d: np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
nz=lambda d: R.standard_normal(int(d*SR))
def env(d,a=.005,r=.05,p=1): t=T(d); return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)**p
ph=lambda f: 2*np.pi*np.cumsum(f)/SR
def saw(f,n=24): p=ph(f); return sum(np.sin(p*k)/k*(f*k<18000) for k in range(1,n))*.6
def ir(d,br,s): r=np.random.default_rng(s); t=T(d); x=r.standard_normal((len(t),2))*np.exp(-t*6.9/d)[:,None]; x=np.stack([lp(hp(x[:,i],120),br) for i in (0,1)],1); return x/np.sqrt((x**2).sum(0))
SALA=ir(1.0,6000,1); VALE=ir(3.6,3800,2)
bus={k:np.zeros((N,2)) for k in('voz','mus','fx','amb')}
def put(b,x,t,g=1,pan=0,rev=None,wet=.3):
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    if rev is not None: y=np.stack([fftconvolve(x[:,i],rev[:,i]) for i in(0,1)],1)*wet; y[:len(x)]+=x*(1-wet*.4); x=y
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i); 
    if n>0: bus[b][i:i+n]+=x[:n]*g
nota=lambda m: 440*2**((m-69)/12)
# ---- instrumentos
def boom(d=2.2,f0=130,f1=30,k=9,cr=.8): t=T(d); f=f1+(f0-f1)*np.exp(-t*k); s=np.sin(ph(f))*np.exp(-t*2.0); c=lp(nz(d),2200)*np.exp(-t*13)*cr+lp(nz(d),320)*np.exp(-t*3.2)*1.3; return np.tanh((s*1.5+c)*1.5)*env(d,.001,.3)
def whoosh(d,a,b,c,pk=.5): t=T(d)/d; e=np.where(t<pk,(t/pk)**2.2,((1-t)/(1-pk))**1.6); x=nz(d); out=np.zeros_like(x); B=2048; w=np.hanning(B)
def varre(d,f,q=.5,pk=.5,p=2.2):  # ruído com filtro que varre: soma de faixas
    t=T(d); x=nz(d); e=np.where(t/d<pk,(t/d/pk)**p,np.clip((1-t/d)/(1-pk),0,1)**1.6); fc=np.interp(t/d,np.linspace(0,1,len(f)),f); y=np.zeros_like(x)
    for c in np.geomspace(90,11000,20): y+=bp(x,c*.86,min(c*1.16,22000),1)*np.exp(-(np.log2(fc/c)/q)**2)
    return y*e*1.6
def pluck(m,d=.5,br=2600): t=T(d); f=nota(m); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+k*3.5))/k**1.25 for k in range(1,9) if f*k<br*4)*env(d,.002,.05)
def sino(m,d=1.6): t=T(d); f=nota(m); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in[(1,1,2.6),(2.76,.45,5),(5.4,.22,9),(8.9,.10,14)])*env(d,.001,.1)
def coro(ms,d,a=.6,r=.8,br=2400): 
    t=T(d); L=np.zeros((len(t),2))
    for m in ms:
        for v in range(5): f=nota(m)*2**((R.random()-.5)*.22/12)*(1+.0045*np.sin(2*np.pi*(4.6+R.random())*t+R.random()*6)); s=saw(f,18); s=bp(s,480,900,1)*1.1+bp(s,950,1500,1)*.7+lp(s,420)*.6; p=(v-2)/2.4; L[:,0]+=s*(1-p); L[:,1]+=s*(1+p)
    L=np.stack([lp(L[:,i],br) for i in(0,1)],1); return L*env(d,a,r)[:,None]/len(ms)/3
def sub(m,d,sl=0): t=T(d); f=nota(m)*2**(sl*np.clip((t-d*.55)/(d*.3),0,1)/12)*(1+1.6*np.exp(-t*38)); return np.tanh(np.sin(ph(f))*1.9*np.exp(-t*.9))*env(d,.003,.12)
def caixa(d=.5): t=T(d); return (bp(nz(d),900,7500)*np.exp(-t*16)+np.sin(2*np.pi*185*t)*np.exp(-t*22)*.7)*env(d,.001,.05)
def cowbell(m,d=.32): t=T(d); f=nota(m); s=np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.481*t)); return bp(s,f*.8,min(f*5,12000),1)*np.exp(-t*11)*env(d,.001,.04)*.5
def tick(f=1500,d=.07): t=T(d); return np.sin(2*np.pi*f*t)*np.exp(-t*70)
def buzina(d,f=(415,523),br=3200): t=T(d); return lp(np.tanh(sum(saw(np.full(len(t),x)) for x in f)*1.2),br)*env(d,.012,.05)
def metal(d,s,dec=3): r=np.random.default_rng(s); t=T(d); return sum(np.sin(2*np.pi*f*t+r.random()*6)*np.exp(-t*dec*(.5+r.random()*2))*r.random() for f in r.uniform(180,5200,38))/6*env(d,.001,.1)
# ---- vozes (tempos batem com as legendas e a boca)
VO=[('n1',.12),('n2',3.80),('n3',9.92),('n4',11.50),('n5',16.0),('n6',19.20),('o1',32.70),('n7',38.20)]
for n,t in VO:
    a,_=sf.read(f'{H}/voz/F-{n}.wav'); a=hp(a,85); a=a+.28*bp(a,2500,6500,1); a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.17; a=np.tanh(a*1.5)/1.35
    put('voz',a,t,1.0 if n!='o1' else 1.05,0,SALA,.07)
# ---- ambiente
t=T(DUR); br=lp(nz(DUR),700)*(.5+.5*np.sin(2*np.pi*.23*t)**2); g=np.interp(t,[0,3.6,7.4,7.9,11.4,19,21.7,24.6,26.3,26.45,28.2,29,31.6,39.2],[.10,.10,.03,.08,.06,.10,.25,.25,.20,.004,.004,.20,.08,.08]); put('amb',br*g,0,.9)
for i in range(9): f0=R.uniform(3200,4600); d=.12; x=np.sin(ph(f0+700*np.sin(T(d)*60)))*env(d,.01,.06); put('amb',x,R.uniform(.2,7) if i<6 else R.uniform(32,38.5),.018,R.uniform(-.8,.8),VALE,.5)
gr=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*17*t)>0)*(np.sin(2*np.pi*1.4*t)>-.2); put('amb',(gr*np.interp(t,[9.7,10.4,11.2,11.6],[0,1,1,0]))*.016,0,1,.4)
# ---- 1. gancho
put('fx',varre(1.35,[300,1500,500],pk=.45),.05,.32); put('fx',boom(1.2,95,42,14,.3),0,.45); put('fx',tick(900),0.0,.25,0,SALA,.3)
# ---- 2. táxi
d=1.75; tt=T(d); f=np.interp(tt,[0,1.2,1.75],[95,120,44]); put('fx',lp(np.tanh(saw(f)*1.6)+.4*nz(d),900)*np.interp(tt,[0,1.15,1.35,1.75],[.0,1,.35,.12]),3.6,.30,.35)
d=.55; tt=T(d); sk=bp(saw(np.interp(tt,[0,.55],[1350,1020])*(1+.02*np.sin(2*np.pi*31*tt)))+.8*nz(d),900,3600)*env(d,.04,.2); put('fx',sk,4.62,.20,.3,SALA,.25)
put('fx',buzina(.21),5.22,.36,.25,SALA,.2); put('fx',buzina(.44),5.58,.40,.25,SALA,.2)
put('fx',varre(.9,[250,700,400],pk=.6),6.55,.13,-.3); put('fx',sino(86,1.2),7.44,.10,-.3,VALE,.4); put('fx',sub(33,.4),7.44,.22)
put('fx',boom(2.6,150,29,8),7.96,.95); put('fx',varre(1.7,[300,1200,5200,9000],pk=.12,p=1),8.0,.42,.1,VALE,.25); d=1.5; tt=T(d); put('fx',np.sin(ph(np.interp(tt,[0,1.5],[420,2900])))*np.exp(-tt*2.2),8.05,.10,.2,VALE,.4); put('fx',metal(.5,3,8),7.97,.30)
for i,m in enumerate([86,90,93,98]): put('fx',sino(m,2.0),9.44+i*.055,.11,.2,VALE,.5)
put('fx',buzina(.13,(830,1046),5000),10.98,.022,.3,VALE,.7); put('fx',buzina(.2,(830,1046),5000),11.16,.022,.3,VALE,.7)
# ---- 3. trem
d=2.92; tt=T(d); up=np.clip(tt/2.6,0,1)**2.2; put('fx',(lp(nz(d),160)*2.2+lp(nz(d),900)*.5*(.5+.5*np.sign(np.sin(ph(np.interp(tt,[0,2.9],[7,12]))))))*up,11.4,.60)
def apitotrem(d,b=1): tt=T(d); w=1+.004*np.sin(2*np.pi*5*tt); return lp(sum(saw(f*b*w*(1-.03*np.exp(-tt*9)),14) for f in(311,370,415,494,622))/3+.25*bp(nz(d),700,3000),3600)*env(d,.07,.18)
put('fx',apitotrem(.45),12.35,.16,-.3,VALE,.5); put('fx',apitotrem(1.15),12.95,.30,-.2,VALE,.4)
put('fx',boom(3.4,170,27,7,1.2),14.29,1.15); put('fx',metal(2.6,11,2.0),14.29,.62,-.2,VALE,.35); put('fx',bp(nz(1.1),700,6500)*np.exp(-T(1.1)*6),14.29,.55)
d=3.4; tt=T(d); ge=lp(bp(saw(np.interp(tt,[0,1.5,3.4],[210,120,165])*(1+.05*np.sin(2*np.pi*3.1*tt+2*np.sin(2*np.pi*1.3*tt)))),200,1400),1100)*env(d,.4,.6); put('fx',ge,14.7,.10,.2,VALE,.6)
cr=np.zeros(int(3.6*SR)); 
for _ in range(330): i=int(R.beta(1.1,2)*3.5*SR); q=bp(nz(.02),1500,9000)*np.exp(-T(.02)*240); n=min(len(q),len(cr)-i); cr[i:i+n]+=q[:n]*R.uniform(.2,1)
put('fx',cr,14.4,.16,0,SALA,.3)
for i,tq in enumerate([17.75,18.05,18.32,18.6,18.85]): put('fx',boom(1.1,90,34,10,1.0),tq,.24+.04*i,.5,VALE,.3); put('fx',metal(1.0,20+i,4),tq,.18,.5,VALE,.4)
put('fx',varre(1.0,[300,900,2600],pk=.85),17.45,.22)
# ---- 4. o ganso
d=3.0; tt=T(d); put('fx',lp(nz(d),110)*2.6*np.clip(tt/2.2,0,1)**1.5*env(d,.01,.25)*(1+.4*np.sin(2*np.pi*7*tt)),19.0,.62)
def bwam(m,d): tt=T(d); s=saw(np.full(len(tt),nota(m)))+saw(np.full(len(tt),nota(m)*1.006))+saw(np.full(len(tt),nota(m+7)))*.6; c=np.interp(tt/d,[0,.25,1],[200,1500,260]); return np.tanh(sum(lp(s,k)*np.exp(-((np.log2(c/k))/.7)**2) for k in(200,350,600,1000,1700))*.9)*env(d,.06,.5)
put('mus',bwam(26,1.7),19.62,.38,0,VALE,.35); put('mus',bwam(27,1.5),20.75,.46,0,VALE,.35)
def honk(d,f0=175,k=1,gr=1.0,seed=0):
    tt=T(d)*k; q=np.random.default_rng(seed); f=f0*np.interp(tt/tt[-1],[0,.06,.25,.85,1],[.72,1.12,1.0,.94,.70])*(1+.012*np.sin(2*np.pi*27*tt)+.006*lp(q.standard_normal(len(tt)),40)*8); s=saw(f,46); s=s*(1+.35*gr*np.sign(np.sin(ph(f/2)))); o=bp(s,f0*2.6,f0*4.4,1)*1.5+bp(s,f0*5.6,f0*8.2,1)*1.3+bp(s,f0*11,f0*15,1)*.55+lp(s,f0*1.7)*.8
    return np.tanh(o*1.6)*env(d,.03,d*.14)
H1=honk(2.62,168,1,1.1,4); H2=honk(2.62,84,1,1.4,5); H3=honk(2.62,42.5,1,1.2,6); put('fx',boom(1.6,120,30,8,.6),22.72,.35); put('fx',H1,21.76,.40,0,VALE,.40); put('fx',np.roll(H2,300),21.76,.62,0,VALE,.35); put('fx',H3,21.76,.60); put('fx',lp(nz(2.7),1400)*env(2.7,.1,.5),21.76,.50); put('fx',boom(2.4,110,26,6,.8),21.76,.85)
put('fx',lp(honk(1.75,84,1,1.4,7),420)*env(1.75,.02,1.2),24.6,.42,0,VALE,.4); put('fx',tick(1250),25.41,.20,.1,SALA,.3); put('fx',tick(1500),25.61,.20,.1,SALA,.3)
# ---- 5. o apitinho
d=.36; put('fx',bp(nz(d),700,3800)*env(d,.26,.05,1)*np.clip(T(d)/.3,0,1)**1.5,26.96,.085)
d=.42; tt=T(d); tr=.62+.38*np.sin(2*np.pi*31*tt); put('fx',(np.sin(ph(2380+45*np.sin(2*np.pi*31*tt)))+.55*np.sin(ph(2590+45*np.sin(2*np.pi*31*tt+1)))+.10*bp(nz(d),2000,6000))*tr*env(d,.012,.07),27.36,.17,0,SALA,.22)
put('fx',boom(4.2,190,24,5.5,1.2),28.28,1.35); put('fx',boom(2.2,300,40,12,1.2),28.28,.6); put('fx',varre(2.6,[500,5200,1600,500],pk=.07,p=1),28.28,.62,0,VALE,.35); put('fx',np.concatenate([honk(.24,84,1,1.4,8)]),28.28,.4)
for i in range(16): d=.09; put('fx',bp(nz(d),500,2600)*env(d,.03,.05),28.8+i*.10+R.uniform(0,.04),.07*(1-i/18),R.uniform(-.7,.7))
put('fx',boom(1.0,80,36,12,.5),29.93,.42,-.1,VALE,.3); put('fx',honk(.30,150,1,.3,9),30.18,.16,-.1,VALE,.35)
# ---- 6. filhotes
def piu(f): d=.085; tt=T(d); return np.sin(ph(np.interp(tt/d,[0,.4,1],[f*.82,f*1.18,f])))*env(d,.008,.04)
for i in range(34): tq=33.1+R.random()*5.8 if i>5 else 33.15+R.random()*1.0; put('fx',piu(R.uniform(2900,4100)),tq,.055 if tq>34 else .028,R.uniform(-.8,.8),SALA,.25)
for i in range(74): put('fx',tick(R.uniform(420,760),.03),34.0+i*.069,.030,R.uniform(-.7,.7))
put('fx',honk(.34,120,1,.2,12),36.72,.10,-.4,VALE,.45)
# ---- trilha
b=.30
for i in range(24):  # pizzicato na ponta dos pés
    tq=.05+i*b; s=[50,None,57,None,53,None,57,58, 50,None,57,None,56,None,55,None][i%16]
    if tq>6.4: break
    if s: put('mus',pluck(s),tq,.20,-.2,SALA,.2); 
    if i%8==6: put('mus',pluck(s+12 if s else 69,.35),tq+b/2,.10,.3,SALA,.3)
put('mus',coro([50,57,62],1.35,.9,.12),6.3,.16); put('mus',coro([50,57,62,65],2.2,.1,1.5),7.98,.26,0,VALE,.4)
for i in range(21): tq=11.45+i*.134; put('mus',pluck([38,38,41,38,43,41][i%6],.22,1800),tq,.12+.012*i,.1 if i%2 else -.1)
put('mus',varre(2.7,[200,900,4500],pk=.97,p=2.5),11.6,.20)
# a "aura": coro + grave + sino, em câmera lenta
put('mus',coro([50,57,62,65,69],4.6,.25,.7,3000),14.32,.52,0,VALE,.35); 
for tq,m,d,sl in[(14.32,26,1.7,0),(16.12,26,.8,0),(17.02,29,.7,0),(17.62,24,1.1,2)]: put('mus',sub(m,d,sl),tq,.52)
for tq in(15.22,17.02): put('mus',caixa(),tq,.34,0,SALA,.35)
for i,(tq,m) in enumerate([(14.77,74),(15.22,77),(15.52,76),(15.82,72),(16.57,74),(17.02,81),(17.32,79),(17.62,77),(18.07,74)]): put('mus',cowbell(m),tq,.17,(-1)**i*.25,VALE,.3); put('mus',sino(m+12,1.0),tq,.045,(-1)**i*-.4,VALE,.5)
# o céu abre: acorde maior
for tq,ms,d in[(28.3,[50,57,62,66,69,74],2.0),(29.9,[55,59,62,67,71],1.7),(31.2,[50,57,62,66,69],1.6)]: put('mus',coro(ms,d,.12,.7,4200),tq,.42 if tq<29 else .28,0,VALE,.4)
put('mus',sub(26,2.4),28.3,.6)
mel=[74,78,81,78,83,81,78,None,76,79,83,79,81,78,74,None,74,78,81,78,86,83,81,None]
for i in range(24):
    tq=32.0+i*b
    if tq>39.0: break
    c=[50,50,55,55,57,57,50,50,55,55,57,57][i//2]
    if i%2==0: put('mus',pluck(c,.6),tq,.20,-.15,SALA,.2)
    else: put('mus',pluck(c+16 if c in(50,55,57) else c+12,.35),tq,.09,.25,SALA,.2); put('mus',pluck(c+19,.35),tq,.09,.25,SALA,.2)
    if mel[i%24] and i>5: put('mus',sino(mel[i%24],.9),tq,.055,.2,SALA,.35)
# ---- mixagem
v=np.abs(bus['voz']).max(1); e=np.sqrt(np.convolve(v**2,np.ones(4800)/4800,'same')); dk=1/(1+np.clip(e*14,0,1.6)); dk=np.convolve(dk,np.ones(2400)/2400,'same')
mix=bus['voz']*1.35+bus['mus']*(.80*dk)[:,None]+bus['fx']*(.80*(.35+.65*dk))[:,None]+bus['amb']*.8
sil=np.interp(T(DUR),[0,26.36,26.44,27.34,27.36,27.98,28.0,28.24,28.27,39.2],[1,1,.55,.55,1,1,.25,.0,1,1]); mix*=sil[:,None]  # o vazio antes do apito e do golpe
pk=np.abs(mix).max(1); w=int(.004*SR); from scipy.ndimage import maximum_filter1d; g=np.minimum(1,.80/np.maximum(maximum_filter1d(pk,w*2+1),1e-6)); r=np.exp(-1/(.09*SR)); 
gg=np.empty(N); c=1.0
for i in range(N): c=g[i] if g[i]<c else 1-(1-c)*r if g[i]>=1-(1-c)*r else g[i]; gg[i]=c
gg=np.convolve(gg,np.ones(w)/w,'same'); mix=np.tanh(mix*gg[:,None]*1.05)/np.tanh(1.05)*.92
mix[-int(.004*SR):]*=np.linspace(1,0,int(.004*SR))[:,None]; sf.write(sys.argv[1],mix,SR,subtype='PCM_24')
for k in bus: print(k,'pico',round(np.abs(bus[k]).max(),2))
