# La perilla y el panel — prompts + cómo montarla

Assets de interfaz (el "chrome" retro). Van en `assets/ui/`.

---

## Regla que decide todo

**Genera solo el METAL. Nunca los números, las marcas ni el puntero.**

Esas van en SVG encima, por tres razones: se ven nítidas a cualquier tamaño, puedes
iluminar la marca activa con el color del álbum seleccionado, y no tienes que
regenerar la imagen si cambias de seis a otro número de posiciones.

Si dejas que la IA escriba números, van a salir deformes. Siempre.

---

## 1 · Perilla selectora — el asset principal

`assets/ui/knob.png` · 1024x1024 · fondo transparente

```
Top-down orthographic view of a vintage 1970s hi-fi amplifier selector knob,
machined brushed aluminum with fine concentric radial brushing on the top face,
a single pointed triangular indicator wing extending from one edge,
perfectly circular, perfectly centered in frame,
isolated on pure black background,
studio product photography, macro 100mm lens, f/8, large softbox from top left,
subtle specular highlight, tack sharp edge to edge, neutral silver with a faint
warm tint, fine machining marks,
straight-down orthographic angle with zero perspective, 1:1 square composition,
no text, no numbers, no markings, no labels, no shadow, no background,
no watermark, no reflections of the studio
```

**`straight-down orthographic angle with zero perspective` no es opcional.** Si la
foto tiene la más mínima perspectiva, al rotarla se ve que "cabecea".

---

## 2 · Perilla grande de volumen — opcional

Si quieres la perilla gorda del amplificador como control de volumen real.

`assets/ui/knob-volume.png` · 1024x1024

```
Top-down orthographic view of a large vintage hi-fi amplifier volume knob,
thick cylindrical machined aluminum with a deep circular groove around the rim
and a finely radially brushed top face, a shallow finger dimple,
perfectly circular, perfectly centered, isolated on pure black background,
studio product photography, macro 100mm lens f/8, soft key light from top left,
subtle rim highlight, brushed metal texture, neutral silver,
straight-down orthographic, zero perspective, 1:1,
no text, no numbers, no markings, no shadow, no background, no watermark
```

---

## 3 · Panel de fondo — el frente del amplificador

`assets/ui/panel.jpg` · 2048x1152

```
Seamless brushed aluminum hi-fi amplifier faceplate, fine horizontal brushing,
vintage 1970s front panel, subtle broad gradient from soft highlight at top to
shadow at bottom, faint micro scratches and surface imperfections,
neutral silver, even studio lighting, flat straight-on view,
16:9, photographic, high detail,
no text, no knobs, no holes, no buttons, no logos, no watermark
```

Este va con `mix-blend-mode: overlay` y opacidad baja sobre el fondo del álbum, para
que el color del disco tiña el metal. Así el panel cambia de temperatura al girar.

---

## 4 · Botón chico — el de "muting"

`assets/ui/button.png` · 512x512

```
Top-down orthographic view of a small round vintage amplifier push button,
polished chrome bezel with a slightly recessed brushed metal face,
perfectly circular and centered, isolated on pure black background,
macro product photography, 100mm lens f/8, soft top-left light,
neutral silver, straight-down orthographic, 1:1,
no text, no markings, no shadow, no background, no watermark
```

---

# Post-producción — los 4 pasos que no te puedes saltar

### 1. Quitar el fondo
El negro no sirve aquí: la perilla se apoya sobre un panel claro, necesitas alfa real.
Gratis: **Photoroom**, **remove.bg**, o **rembg** [LIBRE] si lo corres local.
Exporta PNG con transparencia.

### 2. Centrar perfecto — el paso crítico
Abre el PNG, encuentra el centro real del círculo (no el centro del lienzo) y
recorta a cuadrado con ese punto exacto en medio.

**Cómo verificar:** rota la imagen 90° y superponla sobre la original. Si el
círculo exterior no coincide, está descentrada. Corrige hasta que coincida.
Un desfase de 3px ya se ve como bamboleo.

### 3. El brillo NO gira
Cuando giras una perilla real, el metal cepillado gira con ella pero el reflejo
de la luz se queda donde está la lámpara. Solución: la imagen rota, y encima le
pones un brillo estático en CSS que nunca rota.

```css
.knob-wrap { position: relative; }

.knob-img   { width: 100%; transition: transform .45s cubic-bezier(.22,1,.36,1); }

.knob-shine {                    /* NO rota nunca */
  position: absolute; inset: 0; border-radius: 50%;
  background: radial-gradient(circle at 32% 26%,
              rgba(255,255,255,.38), transparent 58%);
  pointer-events: none;
}
```

Si la IA te quemó un brillo muy marcado en la imagen, bájalo con un ajuste de
curvas antes de exportar. El metal cepillado sí debe verse; el destello no.

### 4. El puntero y las marcas en SVG
Encima de todo. Así la marca activa puede encenderse con el color del álbum.

---

# Las 6 posiciones

Recorrido de 270°, como un potenciómetro real.

```
rango  = 270°
paso   = 270 / (6 - 1) = 54°
inicio = -135°
```

| Pos | Álbum                  | Ángulo |
|-----|------------------------|--------|
| 0   | Consuelo en domingo    | -135°  |
| 1   | El segundo es felino   |  -81°  |
| 2   | Daltónico              |  -27°  |
| 3   | Los huéspedes del orbe |  +27°  |
| 4   | Próximos prójimos      |  +81°  |
| 5   | Daños luz              | +135°  |

```js
const PASO = 54, INICIO = -135;
const anguloDe = i => INICIO + i * PASO;
knob.style.transform = `rotate(${anguloDe(indice)}deg)`;
```

El `cubic-bezier(.22,1,.36,1)` del CSS de arriba es lo que da la sensación de
detente: acelera y frena de golpe, como cuando el resorte cae en la muesca.

---

# Detalles que venden el retro

- **Sonido de click** al caer en cada posición. Es el 80% de la sensación física.
  Un archivo de ~40ms. Búscalo en **freesound.org** (gratis, CC).
- **Sombra proyectada** debajo de la perilla en CSS, no quemada en el PNG.
  `filter: drop-shadow(0 6px 14px rgba(0,0,0,.55))`
- **Textura de grano** sobre toda la UI, igual que sobre el video. Unifica el
  metal generado por IA con los fondos.
- **`will-change: transform`** en `.knob-img` para que el giro no tironee.
- **Accesibilidad:** `role="slider"`, `aria-valuenow`, y flechas del teclado.
  Cuesta cinco líneas.
