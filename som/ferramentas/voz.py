import numpy as np, soundfile as sf, warnings; warnings.filterwarnings('ignore')
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','v.bin')
def trim(a,sr):
    e=np.abs(a)>.012; i=np.where(e)[0]; return a[max(0,i[0]-int(.01*sr)):i[-1]+int(.08*sr)]
L={'n1':("In this town, you never honk at Otis.",.88),'n2':("On Monday, a taxi did.",.92),'n3':("We still see it at night.",.9),'n4':("On Tuesday, the nine fifteen train.",.92),'n5':("He didn't even look.",.86),'n6':("Then, the sky honked.",.84),'n7':("And that's why, in this town, you never honk at Otis.",.9)}
for n,(t,s) in L.items():
    a,sr=k.create(t,voice='am_fenrir',speed=s,lang='en-us'); a=trim(a,sr); a=resample_poly(a,2,1); sf.write(f'F-{n}.wav',a,48000); 
    e=np.sqrt(np.convolve(a**2,np.ones(960)/960,'same')); q=e<.02; r=[];st=None
    for i in range(0,len(q),240):
        if q[i] and st is None: st=i
        if not q[i] and st is not None:
            if i-st>2400: r.append((round(st/48000,2),round(i/48000,2)))
            st=None
    print(n,round(len(a)/48000,2),'pausas',r)
a,sr=k.create("Kids first.",voice='am_adam',speed=.8,lang='en-us'); a=trim(a,sr); a=resample_poly(a,2,1); x=np.arange(0,len(a),.92); a=np.interp(x,np.arange(len(a)),a); sf.write('F-o1.wav',a,48000); print('o1',round(len(a)/48000,2))
