import soundfile as sf,numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
a,sr=sf.read('../mix.wav'); 
for s,e,n in [(0,3.6,'gancho'),(3.6,6.4,'taxi'),(6.4,7.9,'placa'),(7.9,11.4,'estrela'),(11.4,14,'trem vem'),(14,16,'batida'),(16,19,'lenta'),(19,21.7,'sobe'),(21.7,24.6,'HONK'),(24.6,26.4,'nada'),(26.45,27.3,'silencio'),(27.36,27.8,'fweet'),(28,28.25,'vazio'),(28.28,30,'golpe'),(31.6,34,'kids'),(34,39.2,'filhotes')]:
    x=a[int(s*sr):int(e*sr)]; print(f'{n:10s} rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):6.1f} dB  pico {20*np.log10(np.abs(x).max()+1e-9):6.1f}')
m=WhisperModel('base.en',device='cpu',compute_type='int8',local_files_only=True)
for s,e in [(0,3.4),(3.5,5.2),(9.6,11.4),(11.3,13.6),(15.8,17.5),(19,20.8),(32.4,34.2),(37.9,39.2)]:
    r,_=m.transcribe(resample_poly(a[int(s*sr):int(e*sr)].mean(1),1,3).astype('float32'),language='en'); print(s,''.join(x.text for x in r))
