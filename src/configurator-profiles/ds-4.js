// Vista delantera de tres cuartos. Los ejes se miden sobre la fotografía a 950 × 610.
// Maxi-Napo-99, Villa Devoto, 20/12/2023, CC BY 4.0. Recorte y máscara de chapa.
// https://commons.wikimedia.org/wiki/Special:Redirect/page/143807263
export default {
  identity: ['ds','DS 4','Performance Line',2023,'Argentina'],
  label: 'DS 4 Performance Line',
  src: import.meta.env.BASE_URL + 'media/configurator/ds4-performance-line.webp',
  angle:'Vista de tres cuartos delantera', shadow:'front-right', direction:'right',
  reference: 'Referencia · DS 4 Performance Line · Color orientativo',
  geometry: {
    width:950, height:610,
    hubs: [
      {x:433.9,y:451.5,radius:102,face:79.5,ratio:0.565,tilt:-25},
      {x:102.6,y:331.5,radius:60,face:47,ratio:0.38,tilt:-16},
    ],
    headlight: {x:609,y:336,span:232},
  },
  centerY:323,
  fit:1.78,
  standardPaint:'#898b90',
  exclusions: [
    'M291 119 Q370 105 466 110 Q511 110 584 157 L626 184 Q490 215 381 230 L316 225 L310 232 L299 234 L266 226 Q181 208 144 197 Q133 193 110 168 L109 165 Q160 123 216 117 Q269 115 291 119Z',
    'M575 146L622 165L603 170L580 156Z M70 194L98 202L99 208L65 207Z',
    'M115 229L132 235Q131 244 116 239Q109 235 115 229Z M196 255L222 263Q222 270 210 267L198 262Z',
    'M59 276 L62 248 L69 254 L72 268 Q75 241 99 264 Q125 290 144 350 L176 336 L275 384 L366 437 Q342 327 408 328.4 Q448 328.4 489 388 Q523 446 527 512 L540 569 L58 537Z',
    'M69 255L72 280L77 313L55 346L54 237Z M776 259L782 256L800 268L792 272Z',
    'M499 310L505 304Q552 318 596 318Q664 318 749 311Q832 286 854 269L883 281L891 356L881 382Q874 413 714 498L707 482L730 449L616 464L618 458Q709 448 760 428L740 350L681 346Q642 354 585 356L615 377L592 478L598 481L692 484L668 497Q604 498 569 489L585 376L566 357Z',
    'M525 507 Q580 538 724 505 L714 490 Q776 471 864 404 Q880 394 880 368L889 366L912 400L789 509L647 554L523 538Z',
    'M475 108 Q549 125 605 167 L626 181 L620 185 Q544 130 475 108Z',
  ],
  inclusions:'M265 226L297 234L315 226L304 236L288 238Z',
}
