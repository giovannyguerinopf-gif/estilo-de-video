# estilo-de-video

Vídeo vertical "Never Honk at Otis" (39 s, 1080x1920, 24 quadros por segundo), feito em código: three.js para a imagem e Python para o som.

- `ESTILO.md`: a receita do estilo. `ROTEIRO.md`: cenas e falas. `POST.md`: texto do post.
- `cards/`: imagens aprovadas do personagem e das cenas-chave.
- `src/`: `kit.js` (câmera, luz e materiais), `otis.js` (o herói), `mundo.js` (cenário, trem, ganso, filhotes), `filme.js` (o filme), `cenas.js` (os cards).
- `som/`: `som.py` cria trilha, efeitos e mixagem. `voz/` tem as falas (voz Kokoro). `ferramentas/` tem os scripts que geraram e conferiram a voz.

## Gerar o vídeo

Precisa de Node com Playwright (Chromium), Python com numpy, scipy e soundfile, e ffmpeg.

```bash
npm install
```

```bash
node filmar.cjs 2 quadros 4 0-940
```

```bash
python3 som/som.py som/mix.wav
```

```bash
ffmpeg -framerate 24 -i quadros/f%04d.jpg -i som/mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart otis.mp4
```
