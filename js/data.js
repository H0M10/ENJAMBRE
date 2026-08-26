/* Los 6 discos. El orden es la línea de tiempo: 2005 → 2026.

   `loop`  es la ruta SIN extensión; main.js arma .webm y .mp4.
           Si es null, el disco usa su portada desenfocada como fondo.

   Cada canción lleva `audio: true` cuando ya existen sus archivos en
   assets/songs/<slug>/audio.ogg y audio.m4a. Es el único cambio que hay
   que hacer para que una canción se pueda escuchar. */

export const ALBUMS = [
  {
    slug:  '01-consuelo-en-domingo',
    title: 'Consuelo en domingo',
    year:  2005,
    cover: 'assets/covers/01-consuelo-en-domingo.webp',
    loop:  'assets/albums/01-consuelo-en-domingo/loop',
    poster:'assets/albums/01-consuelo-en-domingo/poster.jpg',
    palette: { key:'#C4A484', deep:'#8B7355', shade:'#4A4A3F' },
    songs: [
      { title:'El beso del payaso',       slug:'el-beso-del-payaso',       audio:true },
      { title:'Disfraz de carne y hueso', slug:'disfraz-de-carne-y-hueso' },
      { title:'Ojos tristes',             slug:'ojos-tristes' }
    ]
  },
  {
    slug:  '02-el-segundo-es-felino',
    title: 'El segundo es felino',
    year:  2008,
    cover: 'assets/covers/02-el-segundo-es-felino.webp',
    loop:  null,
    palette: { key:'#D9A441', deep:'#8C6A4A', shade:'#1B2A4A' },
    songs: [
      { title:'Impacto', slug:'impacto' }
    ]
  },
  {
    slug:  '03-daltonico',
    title: 'Daltónico',
    year:  2010,
    cover: 'assets/covers/03-daltonico.webp',
    loop:  null,
    palette: { key:'#C0392B', deep:'#6E7275', shade:'#2E86AB' },
    songs: [
      { title:'Madrugada', slug:'madrugada' }
    ]
  },
  {
    slug:  '04-huespedes-del-orbe',
    title: 'Los huéspedes del orbe',
    year:  2012,
    cover: 'assets/covers/04-huespedes-del-orbe.webp',
    loop:  null,
    palette: { key:'#E07A3F', deep:'#6B4E9B', shade:'#1F4E5F' },
    songs: [
      { title:'Somos ajenos', slug:'somos-ajenos' },
      { title:'Reflejo',      slug:'reflejo' }
    ]
  },
  {
    slug:  '05-proximos-projimos',
    title: 'Próximos prójimos',
    year:  2020,
    cover: 'assets/covers/05-proximos-projimos.webp',
    loop:  null,
    palette: { key:'#D4703A', deep:'#9A9187', shade:'#3D5A80' },
    songs: [
      { title:'Siempre tú', slug:'siempre-tu' },
      { title:'Alter ego',  slug:'alter-ego' }
    ]
  },
  {
    slug:  '06-danos-luz',
    title: 'Daños luz',
    year:  2026,
    cover: 'assets/covers/06-danos-luz.webp',
    loop:  null,
    palette: { key:'#E8A33D', deep:'#F2EDE4', shade:'#121212' },
    songs: [
      { title:'Vínculo', slug:'vinculo' }
    ]
  }
];

/* Ruta base del audio de una canción, sin extensión. */
export const audioBase = s => `assets/songs/${s.slug}/audio`;

/* Geometría de la perilla: 270° de recorrido, como un potenciómetro real. */
export const SWEEP = 270;
export const START = -135;
export const STEP  = SWEEP / (ALBUMS.length - 1);   // 54°

export const angleOf = i => START + i * STEP;
