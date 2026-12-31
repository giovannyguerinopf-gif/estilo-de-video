# Produzir um episódio novo (Otis and the Town)

Ritmo: 3 por semana, terça, quinta e sábado às 19h de Brasília. Tudo em inglês (EUA), 30 a 45 s, 1080x1920. Sem Blender (decisão do Giovanny).

1. Escolha a próxima ideia da fila abaixo, ou uma boa sugestão dos comentários do canal. Escreva `episodios/epNN.md` (cenas, falas, título, legenda).
   Receita: regra absurda, ameaças em escada, gesto mínimo com efeito enorme, final cortado que emenda com o começo. História própria, sempre.
2. Copie `src/filme.js` para `src/epNN.js` e troque planos (`PL`), legendas (`LG`) e `DUR`. Reaproveite `otis.js`, `mundo.js` e `kit.js`; objetos novos vão para `mundo.js` sem mudar os que existem. Pelo menos metade dos planos precisa ser nova.
3. Voz: Kokoro, com os modelos em `/mnt/project-files/producao-base/modelos/`. Narrador `am_fenrir`, Otis `am_adam` (ver `som/ferramentas/voz.py`). Som: copie `som/som.py` para `som/epNN.py` e ajuste tempos e efeitos.
4. Rascunho: `EP=epNN node filmar.cjs 1 /tmp/r 4 0-FIM:12`. Olhe as imagens e corrija antes do render final.
5. Final: `EP=epNN node filmar.cjs 2 quadros-epNN 4 0-FIM`, depois os dois comandos de ffmpeg do README.
6. Confira: quadros do vídeo pronto, duração, volume e transcrição das falas. Defeito visível ou fala errada: corrige antes de postar.
7. Copie o MP4 para `/mnt/project-files/videos/11-otis/` e acrescente o vídeo em `/mnt/project-files/postagem/lote-otis.json`. Rode `postar.py validar`.
8. Commit e push do código.

## Fila de ideias

2. Never take the last donut. Um policial, um ladrão e um dragão tentam. Otis ergue a rosquinha. Era para a velhinha da esquina.
3. Never cut in line. Um executivo, um tanque e um OVNI furam a fila do sorvete. Otis aponta para o fim dela. O OVNI espera a vez.
4. Never litter. Uma latinha, um caminhão de lixo e um meteoro caem na rua. Otis devolve cada um. O meteoro volta para o espaço.
5. Never wake Otis from his nap. Um despertador, uma banda e um vulcão. Ele só vira a placa: "5 MINUTES".
6. Never step on the wet cement. Uma bicicleta, um elefante e um robô gigante. No fim, a pegada é de um gatinho, e o Otis deixa.
7. Never splash Otis. Uma poça, um caminhão-pipa e uma onda gigante. Ele abre um guarda-chuva minúsculo.
8. Never be late for school. O ônibus, a neblina e o próprio tempo param. Otis segura o ponteiro do relógio por uma criança.
9. Never race on Maple Street. Um esportivo, um foguete e um raio. Otis mostra a placa de 15 mph.
10. Never pet the fog. A neblina engole a rua, e lá dentro tem algo enorme. Otis joga um graveto. É um cachorro.
