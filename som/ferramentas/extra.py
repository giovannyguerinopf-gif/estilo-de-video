import numpy as np, soundfile as sf, warnings; warnings.filterwarnings('ignore')
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
k=Kokoro('k.onnx','v.bin')
a,sr=k.create("And that's why,",voice='am_fenrir',speed=.88,lang='en-us'); e=np.where(np.abs(a)>.012)[0]; a=resample_poly(a[max(0,e[0]-200):e[-1]+1500],2,1); sf.write('F-n7.wav',a,48000)
m=WhisperModel('base.en',device='cpu',compute_type='int8',local_files_only=True)
for n in ['n1','n2','n3','n4','n5','n6','n7','o1']:
    a,sr=sf.read(f'F-{n}.wav'); s,_=m.transcribe(resample_poly(a,1,3).astype('float32'),language='en',word_timestamps=True); print(n,round(len(a)/sr,2),[(w.word.strip(),round(float(w.start),2),round(float(w.end),2)) for x in s for w in x.words])
