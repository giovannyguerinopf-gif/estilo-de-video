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
ffmpeg -framerate 24 -i quadros/f%04d.jpg -i som/mix.wav -af volume=-1.6dB -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart otis.mp4
```

Versão mais leve, para postar (cerca de 56 MB):

```bash
ffmpeg -i otis.mp4 -c:v libx264 -b:v 11M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -c:a copy -movflags +faststart otis-post.mp4
```

## Teste no Blender

`blender/exportar.cjs` leva um quadro do filme para o Blender, `blender/cena.py` monta luz, materiais e penugem e renderiza no Cycles, e `blender/cor.py` faz o acabamento de cor. Testado com `bpy` 4.5.18 em Python 3.11.

```bash
node blender/exportar.cjs saida 830
```

```bash
python blender/cena.py saida/q830.glb saida/b830.exr 1080 36 4.7 .28
```

```bash
python blender/cor.py saida/b830.exr saida/b830.png 0.12
```
