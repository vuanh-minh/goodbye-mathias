// Photos chargées par défaut au démarrage du canvas (servies depuis /public/pictures)
// Ces photos sont décoratives : visibles par tous, non éditables, non synchronisées via Supabase.
// Elles sont positionnées en mosaïque autour du kanji 別 central.

const FILENAMES = [
  'christmas mathias.png',
  'Mathias-Wed(bran)ding).png',
  'photobooth-1.png',
  'Framer-Team.png',
  'simplicity.jpg',
  'sport_magazine_yousign.png',
  'IMG_6957.jpg',
  '2025_01_23_23_58_31_00148.jpg',
  'EA942636-6BFF-4427-985D-CAD7EC59CD76.png',
  'Group 15416.png',
  'Group 6513.png',
  'image.png',
  'image (1).png',
  'image (2).png',
  'image (3).png',
  'image (4).png',
  'image (5).png',
  'image (6).png',
  'image (7).png',
  'image (8).png',
  'image (14).png',
  'image (15).png',
  'image (16).png',
  'image (19).png'
]

// Pseudo-random déterministe (seed) pour avoir toujours la même disposition
function rand(seed) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

// Disposition en grille flexible autour du centre (0, 0) du canvas
// Largeur de cellule : 320 px, hauteur : 320 px
const COLS = 6
const CELL_W = 340
const CELL_H = 340
const ORIGIN_X = -((COLS * CELL_W) / 2) + 80
const ORIGIN_Y = -200

export const DEFAULT_PHOTOS = FILENAMES.map((file, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  // On encode l'URL pour gérer les espaces et parenthèses dans les noms de fichiers
  const url = `/pictures/${encodeURIComponent(file).replace(/%20/g, '%20')}`
  return {
    id: `default-${i}`,
    type: 'image',
    content: url,
    x: ORIGIN_X + col * CELL_W + (rand(i * 13) - 0.5) * 60,
    y: ORIGIN_Y + row * CELL_H + (rand(i * 17) - 0.5) * 60,
    width: 240 + rand(i * 7) * 60,
    height: null,
    rotation: (rand(i * 23) - 0.5) * 14,
    author_name: 'Souvenir',
    isDefault: true
  }
})
