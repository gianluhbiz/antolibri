/**
 * Stand-in photographs (Wikimedia Commons, free licences) until the shop's own are shot.
 * Shot list for the client: the shopfront in via Volta straight on, the room from the door,
 * the counter, shelves of school books, a box of used books on the counter, hands at work.
 * Files: public/assets/img/photo-<id>-<width>.webp, made from the Commons originals.
 */
export type Photo = {
  id: string
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  credit: { by: string; licence: string; licenceUrl: string; page: string }
}

const file = (id: string, w: number) => `/assets/img/photo-${id}-${w}.webp`

function photo(id: string, sizes: [number, number][], alt: string, credit: Photo['credit']): Photo {
  const [w, h] = sizes[sizes.length - 1]
  return {
    id,
    src: file(id, sizes[Math.min(1, sizes.length - 1)][0]),
    srcSet: sizes.map(([sw]) => `${file(id, sw)} ${sw}w`).join(', '),
    width: w,
    height: h,
    alt,
    credit,
  }
}

const CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/deed.it'
const BYSA4 = 'https://creativecommons.org/licenses/by-sa/4.0/deed.it'
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`
const LANDSCAPE: [number, number][] = [
  [600, 450],
  [1000, 750],
  [1400, 1050],
]

export const PHOTOS = {
  hero: photo(
    'f116297444',
    [
      [800, 600],
      [1200, 900],
      [1600, 1200],
      [1920, 1440],
    ],
    'Sala di una libreria con scaffali di legno pieni di libri e luce dai lucernari',
    { by: 'Immanuel Giel', licence: 'CC0', licenceUrl: CC0, page: commons('Richard_Booth%27s_Bookshop_07.jpg') },
  ),
  visit: photo('f115081591', LANDSCAPE, 'Corsia stretta tra due scaffali alti fino al soffitto, pieni di libri', {
    by: 'Nick-D',
    licence: 'CC BY-SA 4.0',
    licenceUrl: BYSA4,
    page: commons('Interior_of_Barry%27s_Bookshop_April_2016.jpg'),
  }),
  usedTall: photo(
    'f182426609',
    [
      [600, 900],
      [1000, 1500],
      [1400, 2100],
    ],
    'Pila di libri usati, uno sopra l’altro, su un tavolo vicino alla finestra',
    { by: 'Alexander Grey', licence: 'CC0', licenceUrl: CC0, page: commons('Stack_of_multicolored_books_on_a_table.jpg') },
  ),
  usedSmall: photo('f72579629', LANDSCAPE, 'Scatoloni di libri impilati davanti agli scaffali', {
    by: 'Immanuel Giel',
    licence: 'CC0',
    licenceUrl: CC0,
    page: commons('Hay_Cinema_Bookshop_06.jpg'),
  }),
  school: photo('f70207661', LANDSCAPE, 'Libri di testo aperti su un banco, con un evidenziatore', {
    by: 'Dquai',
    licence: 'CC BY-SA 4.0',
    licenceUrl: BYSA4,
    page: commons('Textbooks_on_desk.jpg'),
  }),
  university: photo(
    'f61756279',
    [
      [600, 400],
      [1000, 667],
      [1400, 934],
    ],
    'Pile di libri su una scrivania accanto a una lampada accesa',
    { by: 'chuttersnap', licence: 'CC0', licenceUrl: CC0, page: commons('Books_in_stack_with_lamps_(Unsplash).jpg') },
  ),
  reference: photo('f69532150', LANDSCAPE, 'Dorsi di volumi rilegati in fila su uno scaffale', {
    by: 'Kippelboy',
    licence: 'CC0',
    licenceUrl: CC0,
    page: commons('Book_spines_at_CRAI_Biblioteca_de_Biblioteconomia_i_Documentaci%C3%B3_21.jpg'),
  }),
  list: photo(
    'd183',
    [
      [600, 400],
      [1000, 667],
      [1400, 933],
    ],
    'Quaderno aperto con una matita appoggiata sulle pagine, su un tavolo di legno scuro',
    { by: 'Jan Kahánek', licence: 'CC0', licenceUrl: CC0, page: commons('Tabel_day_1_(Unsplash).jpg') },
  ),
} satisfies Record<string, Photo>
