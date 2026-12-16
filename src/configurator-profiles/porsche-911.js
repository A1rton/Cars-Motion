// Same licensed cutout as Inicio. All coordinates refer to its 1935 × 813 canvas.
// A 992.1 GT3 uses the same forged wheel with different factory finishes.
const wheelFinishes = {
  'gt3-plata': { brightness:1 },
  'gt3-darksilver': { brightness:.64 },
  'gt3-negro': { brightness:.34 },
  'gt3-azul': { brightness:.34, lip:'#1379c0' },
  'gt3-rojo': { brightness:.34, lip:'#cc2421' },
}

export default {
  identity:['porsche','911','GT3 Touring',2022,'Alemania'],
  label:'Porsche 911 GT3 Touring 992.1',
  src:import.meta.env.BASE_URL + 'media/hero/porsche-911.webp',
  reference:'GT3 Touring · Acabados orientativos',
  details:[...Object.keys(wheelFinishes),'luces-serie'],
  wheelFinishes, ground:'79%',
  direction:'left', centerY:382, standardPaint:'#f4f4ee',
  geometry:{
    width:1935, height:813,
    hubs:[
      {x:446,y:504,radius:146,face:118,ratio:.984},
      {x:1471,y:503,radius:151,face:122,ratio:.987},
    ],
    headlight:{x:250,y:353,span:180},
  },
  exclusions:[
    // Windows, roof glass, wipers, mirror cap and handle recess.
    'M737 287 Q873 196 961 169 C1068 132 1289 167 1426 228 Q1455 249 1410 257 Q1304 279 737 287Z',
    'M546 257 L600 261 L868 143 L902 154 L705 288 L612 280 L553 270Z',
    'M875 137 Q1029 79 1300 122 L1710 264 L1700 277 Q1320 152 1236 136 Q1010 109 875 137Z',
    'M765 274 Q796 231 849 243 Q880 250 868 297 L764 286Z',
    'M1100 363 L1168 359 L1164 365Z',
    // Wheel wells and unpainted lower edges. Keep the light grey rocker panel.
    'M278 551 C275 289 605 289 611 551 L607 682 H278Z',
    'M1302 548 C1294 279 1635 272 1641 547 L1641 696 H1302Z',
    'M0 560 L145 565 L147 576 L282 580 L491 581 L1101 575 L1306 576 L1640 548 L1734 540 L1812 524 L1846 490 L1935 490 V813 H0Z',
    // Front lens, indicator, intakes, rear light bar and reflector.
    'M183 401 Q240 316 323 305 Q292 367 183 401Z',
    'M242 411 Q253 392 343 390 L331 409Z',
    'M241 579 Q242 470 258 463 L299 457 L278 582Z',
    'M1632 330 Q1747 320 1815 312 L1837 348 Q1780 358 1694 358 Q1668 360 1632 330Z',
    'M1751 435 Q1758 414 1786 412 L1848 405 L1844 425Z',
  ],
}
