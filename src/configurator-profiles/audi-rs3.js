// Alexander-93, Audi RS3 8Y Sedan 1X7A7297.jpg, CC BY-SA 4.0.
// https://commons.wikimedia.org/wiki/File:Audi_RS3_8Y_Sedan_1X7A7297.jpg
// https://creativecommons.org/licenses/by-sa/4.0/
// Recorte con transparencia, adaptación WebP y simulación de tonos sobre la carrocería.
export default {
  identity: ['audi', 'RS 3', 'Sedán quattro', 2023, 'Alemania'],
  label: 'RS 3 Sedán 8Y',
  reference: 'Referencia · RS 3 Sedán 8Y · Equipamiento ilustrativo',
  src: import.meta.env.BASE_URL + 'media/configurator/rs3-sedan.webp',
  shadow:'front-left', direction:'left',
  angle: 'Vista tres cuartos delantera',
  geometry: {
    width: 1350,
    height: 704,
    hubs: [
      {x: 674, y: 541.6, radius: 124, face: 102, ratio: .665, tilt: 7},
      {x: 1198.6, y: 414.6, radius: 99, face: 81, ratio: .54, tilt: 5},
    ],
    headlight: {x: 442, y: 428, span: 251},
  },
  centerY: 370,
  fit: 2.02,
  standardPaint: '#778796',
  tones: [0, .115, .23, .35, .45, .545, .63, .705, .77, .82, .86, .895, .93, .955, .975, .99, 1],
  exclusions: [
    // Parabrisas, lunetas laterales, pilares oscuros y carcasas de espejo.
    'M347 244 L404 193 L534 113 Q677 113 839 131 Q803 177 740 282.5 Q499 265 347 244Z',
    `M765 293 Q789 228 843 159 Q872 114 967 108
      Q1049 103 1097 134 Q1152 163 1178 190 Q1183 198 1176 200
      L869 266 L858 275 Q858 280 852 280 L844 291
      Q824 291 819 279 Z`,
    'M946 82 L953 70 L962 71 L960 84Z',
    // Frontal negro, parrilla, ópticas y matrícula.
    `M77 401 L100 355 Q100 379 114 382
      Q242 406 314 411 Q428 402 539 387 Q567 381 568 393
      Q563 408 515 465 Q372 481 362 505 Q342 525 316 591
      Q314 602 362 613 L389 626 Q278 620 166 588
      L74 559 L50 556 L63 550 Q54 497 51 445 L62 420Z`,
    'M345 582 L371 525 Q380 510 398 512 L370 572 Q365 580 345 582Z',
    `M383 582 Q399 531 416 514 Q424 505 495 500
      Q508 496 514 510 Q543 566 534 583 Q514 615 452 611Z`,
    'M1260 231 Q1261 218 1272 217 L1288 240 L1281 262Z',
    // Arcos, ruedas, frenos y faldones.
    `M513 633 L574 622 Q578 613 578 602
      C589 479 632 403 698 404 C755 404 782 476 766 551
      L768 582 L710 675 L613 678Z`,
    `M1100 486 L1144 469 L1141 444 C1151 360 1187 296 1221 310
      C1250 319 1266 359 1260 434 L1241 511 L1166 529Z`,
    'M806 567 Q820 549 854 538 L1094 467 Q1108 465 1125 474 L1110 489Z',
  ],
  inclusions: '',
}
