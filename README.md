# Enjambre — auto homenaje

Diez canciones favoritas de Enjambre repartidas en seis discos, sobre una consola
de amplificador setentero. Giras la perilla y recorres la línea de tiempo 2005→2026.

## Stack

Sin framework, sin build step, sin `node_modules`.

- **HTML + CSS + JavaScript (módulos ES)**
- Tipografía: Fraunces + Archivo (Google Fonts)
- Sonido del detente: sintetizado con Web Audio API, sin archivo
- Más adelante: Three.js por importmap (parallax) y YouTube IFrame API (audio)

La razón es el destino: en GitHub Pages haces push y ya está publicado. Sin Actions,
sin `base` path, sin builds que fallen. El estado de la app son tres variables y el
trabajo pesado lo hacen `transform`, el decodificador de video y la GPU — un
framework no aporta nada ahí y sí suma peso.

## Correr en local

Hace falta un servidor: los módulos ES no cargan desde `file://`.

    python -m http.server 8765

Luego abre <http://127.0.0.1:8765>

## Publicar en GitHub Pages

    git init
    git add .
    git commit -m "Consola selectora"
    git branch -M main
    git remote add origin https://github.com/USUARIO/REPO.git
    git push -u origin main

En GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root)**.

El archivo `.nojekyll` ya está y es necesario: sin él, GitHub ignora carpetas que
empiezan con guion bajo y puede romper rutas.

## Estructura

    index.html          ← la página entera
    css/style.css
    js/data.js          ← los 6 discos, sus paletas y canciones
    js/main.js          ← perilla, selección, vista de disco, ruteo
    assets/
      albums/<slug>/    loop.webm · loop.mp4 · poster.jpg
      covers/<slug>.webp
      ui/knob.webp
      _raw/             ← masters sin comprimir (no sube al repo)
    docs/               ← guías de producción de las visuales
    .nojekyll           ← necesario para GitHub Pages

## Cómo agregar el loop de un disco

1. Deja los archivos en `assets/albums/<slug>/` como `loop.webm` y `loop.mp4`
2. En `js/data.js`, cambia `loop: null` por la ruta **sin extensión**:

   ```js
   loop:   'assets/albums/03-daltonico/loop',
   poster: 'assets/albums/03-daltonico/poster.jpg',
   ```

Mientras `loop` sea `null`, ese disco usa su portada desenfocada como fondo
provisional. No hay que tocar nada más.

Comandos de compresión en `docs/ASSETS.md`.

## Cómo agregar el audio de una canción

El FLAC o WAV original **nunca sube al repo** (33 MB por canción). Se convierte y
solo suben las dos versiones web, unos 7 MB entre ambas:

    cd assets/songs/<slug>
    ffmpeg -i "original.flac" -vn -c:a libopus -b:a 96k -vbr on            -compression_level 10 audio.ogg
    ffmpeg -i "original.flac" -vn -c:a aac -b:a 128k            -movflags +faststart audio.m4a

`-vn` descarta la carátula incrustada. `.ogg` (Opus) lo usan Chrome, Firefox y
Edge; `.m4a` (AAC) es el respaldo para Safari. El navegador elige solo.

Luego en `js/data.js`, agrega `audio: true` a esa canción:

    { title:'Madrugada', slug:'madrugada', audio:true }

Eso es todo. El `.gitignore` ya bloquea `*.flac`, `*.wav` y `*.aiff`.

> El repo público con canciones completas publica material con derechos de autor.
> Si prefieres evitarlo, el repo puede ser privado con Pages activado.

## Controles

| Acción | Qué hace |
|---|---|
| Clic en una portada | Previsualiza ese disco |
| Doble clic en una portada | Entra a la vista del disco |
| Clic en una canción | Enciende su capa visual |
| Esc / Volver / atrás del navegador | Regresa al selector |
| Arrastrar la perilla | Gira y encaja en la muesca más cercana |
| Rueda del mouse sobre la perilla | Avanza o retrocede un disco |
| Flechas / Inicio / Fin | Lo mismo, desde el teclado |

## Documentos del proyecto

Están en `docs/`, en orden de uso:

1. `docs/HISTORIAS-Y-PROMPTS.md` — el concepto y el prompt de cada disco
2. `docs/COMO-HACER-VISUALES.md` — cómo producirlos con herramientas gratis
3. `docs/ASSETS.md` — specs de entrega y presupuesto de peso
4. `docs/UI-PERILLA.md` — prompts del chrome y matemática de la perilla

## Estado

- [x] Pantalla 1: selector con perilla, portadas y fondo por disco
- [x] Loop de *Consuelo en domingo*
- [x] Pantalla 2: vista de disco con lista de canciones
- [x] Transición de enfoque entre pantallas
- [x] Capa de canción con tipografía cinética (técnica [T], las 10 funcionando)
- [x] Ruteo por hash (`#03-daltonico`) y botón atrás del navegador
- [ ] Loops de los otros 5 discos
- [x] Audio propio con transporte (play/pausa, barra, búsqueda)
- [x] Resplandor reactivo a los graves vía Web Audio (`--level`)
- [x] *El beso del payaso* sonando
- [ ] Audio de las otras 9 canciones
- [ ] Capas de video para las canciones [V] (`mix-blend-mode: screen`)
- [ ] Shaders reactivos [S] usando el analizador ya conectado
