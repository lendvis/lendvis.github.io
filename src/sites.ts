const base = import.meta.env.BASE_URL

/** Как кадр открывается: у каждой работы переход взят из её же ремесла. */
export type Cut = 'blade' | 'ink' | 'layers'

export type Site = {
  id: string
  cut: Cut
  name: string
  nameEn: string
  /** Крупная надпись на закрытом кадре */
  cover: string
  coverEn: string
  kind: string
  kindEn: string
  short: string
  shortEn: string
  summary: string
  summaryEn: string
  url: string
  /** Имя файлов в public/reels: <reel>.mp4, <reel>-m.mp4 (телефон), <reel>.webp (постер) */
  reel: string
}

const reel = (name: string) => `${base}reels/${name}`

/** 3D-сайты: концепты студии, бренды вымышленные. Это сказано в kind и нигде не прячется. */
export const sites: Site[] = [
  {
    id: 'kaito',
    cut: 'blade',
    name: 'KAITO Forge',
    nameEn: 'KAITO Forge',
    cover: 'KAITO Forge',
    coverEn: 'KAITO Forge',
    kind: 'Концепт · кухонные ножи',
    kindEn: 'Concept · kitchen knives',
    short: 'Прокрутка куёт нож: от раскалённой заготовки до первого реза.',
    shortEn: 'Scrolling forges the knife, from a glowing billet to the first cut.',
    summary:
      'Сайт набора ножей, где прокрутка проводит через всю ковку: заготовка раскаляется, складывается в слои, вытягивается в клинок, закаляется и режет помидор. В конце весь набор садится на магнитную планку. Число слоёв можно крутить самому.',
    summaryEn:
      'A knife-set site where scrolling walks through the whole forging process: the billet glows, folds into layers, stretches into a blade, gets quenched and slices a tomato. At the end the full set snaps onto a magnetic bar. You can dial the number of layers yourself. The site itself is in Russian.',
    url: 'https://demo.lendvis.ru/kaito/',
    reel: reel('kaito'),
  },
  {
    id: 'saja',
    cut: 'ink',
    name: 'Сажа',
    nameEn: 'Sazha',
    cover: 'Сажа',
    coverEn: 'Sazha',
    kind: 'Концепт · тату-мастерская',
    kindEn: 'Concept · tattoo studio',
    short: 'Пролёт сквозь гравюру и примерка татуировки на 3D-руке.',
    shortEn: 'A flight through an engraving, and a tattoo try-on on a 3D arm.',
    summary:
      'Тату-мастерская, нарисованная тушью в трёх цветах. Камера влетает в круглое окно к мастеру, проходит колоннаду и останавливается у флаконов с краской. Эскиз можно примерить на 3D-руке до записи на сеанс.',
    summaryEn:
      'A tattoo studio drawn in ink with just three colours. The camera flies through a round window to the artist, down a colonnade and up to the ink bottles. A sketch can be tried on a 3D arm before booking. The site itself is in Russian.',
    url: 'https://demo.lendvis.ru/saja/',
    reel: reel('saja'),
  },
  {
    id: 'sloy',
    cut: 'layers',
    name: 'Слой',
    nameEn: 'Sloy',
    cover: 'Слой',
    coverEn: 'Sloy',
    kind: 'Концепт · ремонт квартир',
    kindEn: 'Concept · flat renovation',
    short: 'Стена разбирается на шесть слоёв, а квартира считается по комнатам.',
    shortEn: 'A wall comes apart into six layers, and a flat is priced room by room.',
    summary:
      'Сайт ремонта, который показывает, за что платит заказчик: стена на глазах разбирается на шесть слоёв, от кирпича до краски. Дальше можно примерить цвет, сравнить «до» и «после» и посчитать смету, выбирая комнаты на 3D-макете.',
    summaryEn:
      'A renovation site that shows what the client pays for: a wall comes apart into six layers, from brick to paint. Then you can try a colour, compare before and after, and get an estimate by picking rooms on a 3D model. The site itself is in Russian.',
    url: 'https://demo.lendvis.ru/sloy/',
    reel: reel('sloy'),
  },
]
