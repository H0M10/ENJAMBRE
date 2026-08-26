# Spec de visuales — Enjambre (auto-homenaje)

16 piezas: 6 loops de álbum (fondo fijo) + 10 capas de canción (encima).

## Regla visual global

> Escribe aquí la regla de técnica ANTES de generar nada.
> Ej: "todo parece filmado en Súper 8 y proyectado sobre pared encalada".
> Los 6 álbumes cambian en COLOR y MOTIVO. Nunca en TÉCNICA.

Grano, aberración cromática, scanlines y viñeta NO se queman en el video.
Van como shader en el navegador, encima de todo. Así los 16 assets quedan
unificados aunque salgan de prompts distintos.

---

## Capa 1 — Álbumes (6)

Full-frame · opaco · movimiento lento ("respira", no "se mueve") · sin foco de atención.

- Video:  1920x1080 · 6-10s · loop seamless (ping-pong o crossfade del ultimo 1s)
- Salida: loop.webm (VP9) + loop.mp4 (H.264)  ->  MAX 2 MB cada uno
- Poster: poster.avif  1920x1080  ->  MAX 200 KB   (fallback movil)
- Paleta: 3 hex extraidos del loop -> tinen toda la UI al girar la perilla

| # | Carpeta                   | Álbum                  | Año  | Paleta | Estado |
|---|---------------------------|------------------------|------|--------|--------|
| 1 | 01-consuelo-en-domingo    | Consuelo en domingo    | 2005 |        | [ ]    |
| 2 | 02-el-segundo-es-felino   | El segundo es felino   | 2008 |        | [ ]    |
| 3 | 03-daltonico              | Daltónico              | 2010 |        | [ ]    |
| 4 | 04-huespedes-del-orbe     | Los huéspedes del orbe | 2012 |        | [ ]    |
| 5 | 05-proximos-projimos      | Próximos prójimos      | 2020 |        | [ ]    |
| 6 | 06-danos-luz              | Daños luz              | 2026 |        | [ ]    |

---

## Capa 2 — Canciones (10)

Sobre fondo NEGRO puro (#000). Se monta con mix-blend-mode: screen.
Ocupa parte del cuadro, no todo. Es el elemento que atrae la mirada.

- Video:  1280x720 basta (es overlay) · 5-8s · loop seamless
- Salida: layer.webm + layer.mp4  ->  MAX 1.5 MB cada uno
- Poster: poster.avif 1280x720   ->  MAX 120 KB

Técnica por canción — marca cuál usas:
  [T] tipografía cinética (letra)   [S] shader reactivo al audio
  [V] video IA con blend            [X] transformación del loop del álbum

| Álbum                  | Canción                    | Carpeta                     | Téc | Estado |
|------------------------|----------------------------|-----------------------------|-----|--------|
| Consuelo en domingo    | El beso del payaso         | el-beso-del-payaso          |     | [ ]    |
| Consuelo en domingo    | Disfraz de carne y hueso   | disfraz-de-carne-y-hueso    |     | [ ]    |
| Consuelo en domingo    | Ojos tristes               | ojos-tristes                |     | [ ]    |
| El segundo es felino   | Impacto                    | impacto                     |     | [ ]    |
| Daltónico              | Madrugada                  | madrugada                   |     | [ ]    |
| Los huéspedes del orbe | Somos ajenos               | somos-ajenos                |     | [ ]    |
| Los huéspedes del orbe | Reflejo                    | reflejo                     |     | [ ]    |
| Próximos prójimos      | Siempre tú                 | siempre-tu                  |     | [ ]    |
| Próximos prójimos      | Alter ego                  | alter-ego                   |     | [ ]    |
| Daños luz              | Vínculo                    | vinculo                     |     | [ ]    |

NOTA: verificar álbum de "Alter ego" y "Reflejo" (una sola fuente).

---

## Transición (lo que hace que no se vean encimadas)

Al seleccionar canción, en ~1.2s simultáneamente:
  - capa de canción:  opacity 0 -> 1
  - loop de álbum:    saturate(1) -> saturate(0.6), brightness(1) -> brightness(0.7)

El fondo CEDE ESPACIO. Sin esto se ve como dos videos encimados.

## Presupuesto de rendimiento

- Máximo 2 videos reproduciendo. Todo lo demás en pause().
- Precargar solo los assets del álbum seleccionado.
- Móvil: capa de canción cae a poster.avif estático, no video.
- Peso total del sitio en primera carga: < 3 MB.

## Comandos de compresión

    ffmpeg -i in.mov -c:v libvpx-vp9 -crf 34 -b:v 0 -an -row-mt 1 loop.webm
    ffmpeg -i in.mov -c:v libx264 -crf 26 -pix_fmt yuv420p -an loop.mp4
    ffmpeg -i in.mov -vframes 1 -q:v 2 poster.jpg    # luego -> squoosh.app -> avif

Siempre -an (sin audio). El audio viene de YouTube IFrame API, no de estos videos.

## Estructura

    assets/
      albums/01-consuelo-en-domingo/{loop.webm,loop.mp4,poster.avif}
      songs/el-beso-del-payaso/{layer.webm,layer.mp4,poster.avif}
