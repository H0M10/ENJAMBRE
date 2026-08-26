# Cómo hacer cada visual — solo herramientas gratis

Complemento de ASSETS.md. Ahí está QUÉ entregar; aquí CÓMO producirlo sin pagar.

> **Aviso:** los tiers gratis de IA cambian cada pocos meses. Verifica los límites
> actuales antes de planear tu semana. Las herramientas marcadas **[LIBRE]** son
> open source o locales: esas no cambian nunca.

---

## 1. Kit de herramientas

### Imagen (generar la base)

| Herramienta | Acceso gratis | Para qué |
|---|---|---|
| **Google AI Studio** (aistudio.google.com) | Cuota diaria generosa | Primera opción. Rápido y de buena calidad |
| **Leonardo.ai** | Tokens que se recargan a diario | Tiene control de estilo entre generaciones |
| **Krea.ai** | Límite diario | Explorar dirección rápido, tiempo real |
| **Bing Image Creator** | Boosts diarios, cuenta Microsoft | Backup cuando se acaben los demás |
| **Hugging Face Spaces** | Ilimitado, con cola | Busca "FLUX.1-schnell". Lento pero infinito |
| **Fooocus** **[LIBRE]** | 100% local | Si tienes GPU (6GB+). Sin límites, para siempre |

### Movimiento (imagen → video)

| Herramienta | Acceso gratis | Notas |
|---|---|---|
| **Kling AI** | Créditos diarios | El mejor gratis. Empieza aquí |
| **Hailuo AI** (MiniMax) | Créditos diarios | Buen segundo. Movimiento suave |
| **PixVerse** | Créditos diarios | Tercero en rotación |
| **Vidu** | Créditos diarios | Cuarto en rotación |
| **Luma Dream Machine** | Pocos al mes | Guárdalos para la pieza que más te importe |

**Estrategia:** cada plataforma recarga créditos cada 24h. Con 3-4 cuentas rotando
sacas los 6 loops de álbum en 2-3 días sin pagar un peso. No intentes hacerlo todo
en una tarde: te vas a quedar seco y vas a terminar pagando.

### Edición, compresión, apoyo

| Herramienta | |
|---|---|
| **DaVinci Resolve** **[LIBRE]** | Edición profesional gratis. Loops, blend modes, color |
| **CapCut** | Más fácil que Resolve. Ken Burns, texto animado |
| **FFmpeg** **[LIBRE]** | Compresión. Los comandos están en ASSETS.md |
| **Squoosh.app** **[LIBRE]** | Imágenes a AVIF/WebP |
| **Coolors.co** | Extraer la paleta de 3 colores de cada loop |
| **Shadertoy** **[LIBRE]** | Banco de shaders GLSL para adaptar |
| **Butterchurn** **[LIBRE]** | Visuales reactivas al audio, en el navegador |

---

## 2. Antes de gastar un solo crédito

**Para un fondo desenfocado, la IA de video suele ser PEOR que fingir el movimiento.**

Tu loop de álbum va detrás de la UI, borroso, en bucle infinito. En ese contexto
la IA de video te da dos problemas: morphing raro (caras y manos que se deforman)
y movimiento demasiado rápido. Y te cuesta créditos.

Las alternativas gratis e ilimitadas dan mejor resultado:

**A. Parallax con mapa de profundidad — la mejor opción**

1. Genera tu imagen hero (1920x1080)
2. Hugging Face, busca **"Depth Anything"**, sube la imagen, descarga el mapa
3. En el sitio, Three.js desplaza la imagen según el mapa y mueve la cámara lentito

Resultado: profundidad real en 3D, movimiento infinito nunca repetido, cero morphing,
cero créditos, y pesa ~300KB en vez de 2MB. Es lo que yo usaría.

**B. Ken Burns por capas**

Recorta la imagen en 3 planos (frente/medio/fondo), animas cada uno a distinta
velocidad con CSS. 20 minutos en CapCut o directo en código. Gratis.

**C. Shader**

Para álbumes abstractos (niebla, humo, luz, agua), un shader de Shadertoy adaptado
se ve mejor que cualquier IA, corre a 60fps y pesa 3KB.

**Guarda los créditos de IA de video para las 2-3 piezas donde el movimiento sea
el punto** — algo que se rompe, alguien que camina, una llama. Ahí sí vale.

---

## 3. Ruta A — Loop de álbum (6 piezas)

### Paso 1 — Fija el estilo antes de generar

Escribe tu regla visual en ASSETS.md. Luego arma tu **bloque de estilo**: la parte
del prompt que NO cambia entre los 6 álbumes.

```
[ESTILO FIJO — copiar igual en los 6]
shot on Super 8 film, heavy film grain, soft focus, muted faded colors,
light leaks, 1970s Mexican photography, dust and scratches, cinematic,
no text, no people looking at camera
```

### Paso 2 — Fórmula del prompt

```
<SUJETO/LUGAR> + <ATMÓSFERA> + <PALETA> + <BLOQUE DE ESTILO FIJO>
```

Solo cambias los tres primeros. El bloque de estilo se queda intacto. Eso es lo
que hace que los 6 se vean hermanos.

### Paso 3 — Puntos de partida por álbum

> Ajústalos DESPUÉS de escuchar el disco. Son un arranque, no una receta.

**01 · Consuelo en domingo (2005)** — el más crudo y joven
`empty living room in a small Mexican house on a sunday afternoon, dusty light through curtains, lonely, sepia and dull ochre`

**02 · El segundo es felino (2008)**
`dark empty street at night, a cat crossing under a flickering streetlamp, wet asphalt, deep blue and amber`

**03 · Daltónico (2010)** — el título es la idea
`same scene split in shifted color channels, misaligned red and cyan, desaturated world with one saturated object, grey and electric red`

**04 · Los huéspedes del orbe (2012)** — cósmico, extraño
`vast desert under an impossible sky, distant strange lights, silhouettes of antennas, violet and dark teal`

**05 · Próximos prójimos (2020)** — humano, urbano
`crowd of blurred figures passing in a city at dusk, long exposure, isolation among people, warm grey and dirty orange`

**06 · Daños luz (2026)** — luz que hiere
`overexposed light burning through a dark room, silhouettes dissolving in glare, harsh white bleeding into black, high contrast monochrome with a single warm tone`

### Paso 4 — Genera la hero

4-6 variantes por álbum en Google AI Studio o Leonardo. Escoge una. Guárdala como
`poster` antes de animar — es tu fallback de móvil y la necesitas sí o sí.

### Paso 5 — Dale movimiento

Elige ruta A/B/C de la sección 2. Si vas con IA de video (Kling/Hailuo):

```
Prompt de movimiento: "extremely slow subtle camera push in, gentle drifting
dust particles, almost static, cinematic, no sudden motion"

Duración: 5s   |   NO uses "dynamic", "fast", "dramatic", "zoom"
```

**El error #1 es pedir demasiado movimiento.** Detrás de una UI, un fondo agitado
distrae y se ve barato. Si dudas, pide menos.

### Paso 6 — Loop invisible

- **Ping-pong (gratis, siempre sale perfecto):** en el sitio reproduces el video
  hacia adelante y en reversa. Empalme imposible de notar. Es lo que recomiendo.
- **Crossfade:** en Resolve/CapCut, superpón el último segundo sobre el primero
  con disolvencia. Se ve mejor pero requiere que el clip aguante.

### Paso 7 — Paleta y compresión

Sube un frame a **coolors.co**, saca 3 hex, anótalos en la tabla de ASSETS.md.
Comprime con los comandos de FFmpeg de ASSETS.md. **Menos de 2MB o no sirve.**

---

## 4. Ruta B — Capa de canción (10 piezas)

Recuerda: fondo **negro puro**, se monta con `mix-blend-mode: screen`, ocupa parte
del cuadro. Elige técnica por canción (columna "Téc" en ASSETS.md).

### [T] Tipografía cinética — gratis, sin IA, y la más apropiada

Las letras de Enjambre son lo más fuerte que tienen. Una frase clave apareciendo
sobre el fondo pega más que cualquier video generado.

- **En el navegador (mejor):** SVG + CSS. Peso: 0 KB. Control total. Y puedes
  sincronizarla con el tiempo real de la canción vía YouTube IFrame API.
- **En video:** CapCut o Canva, texto blanco sobre fondo negro, exportar, listo.
- **Programático:** Motion Canvas o Remotion **[LIBRE]**, si quieres precisión.

Regla: **una sola frase por canción.** No la letra completa. Elige el verso que
te desarma y déjalo respirar 6 segundos.

### [S] Shader reactivo al audio — gratis e infinito

1. shadertoy.com, busca "audio reactive", "waveform", "plasma"
2. Copia el GLSL, móntalo con Three.js o canvas WebGL
3. Conéctalo al tiempo de la canción

Un solo shader parametrizado distinto (color, velocidad, densidad) cubre 4-5
canciones. Máximo rendimiento por esfuerzo.

### [V] Video IA con blend — donde gastes tus créditos

Genera **sobre fondo negro** explícitamente:

```
"<sujeto> isolated on pure black background, dramatic rim light,
 smoke, embers, black background, dark, high contrast"
```

El negro desaparece solo con `screen`. Si te sale grisáceo, súbele contraste en
Resolve antes de exportar y el negro se limpia.

### [X] Transformación del loop del álbum — cero trabajo nuevo

Para los 3 álbumes de una sola canción (Impacto, Madrugada, Vínculo): toma el
loop del álbum y transfórmalo. Invertido, espejeado, en negativo, desplazado,
a otra velocidad, con otro color. Se lee como pieza distinta y no produces nada.

---

## 5. Cómo evitar que se vea "hecho con IA"

1. **Una sola técnica en las 16 piezas.** Es la regla más importante del proyecto.
2. **Grano y textura en el navegador, no en el asset.** Un shader de grano encima
   de todo unifica piezas de orígenes distintos. Es el truco que más rinde.
3. **Movimiento lento.** Siempre.
4. **Evita rostros y manos.** Es donde la IA se delata. Silueta, espalda, sombra,
   fuera de foco.
5. **Imperfección.** Desencuadra, corta un elemento, deja algo quemado. Lo
   perfectamente centrado se ve generado.
6. **Baja la saturación.** El default de la IA es demasiado vívido para esto.

---

## 6. Plan de 3 días

**Día 1 — sin herramientas**

Escucha las 10 con audífonos. 3 palabras + 2 colores por canción. Escribe la
regla visual global en ASSETS.md. Asigna técnica [T/S/V/X] a las 10 canciones.

**Día 2 — imágenes**

Las 6 hero de álbum, mismo bloque de estilo. Extrae las 6 paletas. Genera los 6
mapas de profundidad en Hugging Face si vas por parallax. Comprime los posters.

**Día 3 — movimiento**

Los 6 loops (rota entre Kling/Hailuo/PixVerse si usas IA). Las capas [T] y [X]
salen el mismo día porque no consumen créditos. Comprime todo. Marca las casillas.

Las [S] y [V] se hacen ya con el sitio armado, porque necesitas verlas encima
del fondo real para saber si funcionan.
