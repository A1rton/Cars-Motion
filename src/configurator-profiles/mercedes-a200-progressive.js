const profileSrc = import.meta.env.BASE_URL + 'media/configurator/a200-profile.webp'
const seatSrc = import.meta.env.BASE_URL + 'media/configurator/a200-cabin-seats.webp'
const cabinSrc = import.meta.env.BASE_URL + 'media/configurator/a200-w177-cockpit.webp'
const overheadSrc = import.meta.env.BASE_URL + 'media/configurator/a200-overhead.webp'
const overheadMask = import.meta.env.BASE_URL + 'media/configurator/a200-overhead-paint.webp'

// Camera, paint and rolling contact all use the original photograph's coordinates.
const profileGeometry = {
  width: 1774, height: 887,
  hubs: [{ x:361, y:640, radius:144.5 }, { x:1477, y:640, radius:144.5 }],
  headlight: { x:146, y:481 },
  overhead: { width:1500, height:614 },
}


// Follow the inner edge of the bodywork. The original WebP contains isolated
// low-alpha pixels outside the roof, including rectangular compression residue.
const outline = `M37 469 Q42 450 99 426 Q243 366 466 340 L517 346
  C605 298 731 212 787 195 C911 147 1275 151 1458 185 L1573 209 Q1583 215 1556 224
  Q1560 239 1570 247 L1660 321 Q1719 364 1710 402 Q1711 460 1734 484
  Q1758 506 1744 598 Q1757 629 1721 656 L1634 682 L1613 679
  C1578 805 1395 824 1345 701 L1307 699 Q959 698 522 709 L488 708
  C434 810 293 811 234 707 L198 711 Q63 695 31 665 Q28 657 41 643
  L32 616 L36 557 Q24 520 39 483 Z`


// Restrict paint to the sheet metal. The original unfiltered photograph remains
// visible through glass, wheels, lamps, grilles, mirror base and the wheel arches.
const exclusions = [
  'M567 377 C578 354 642 295 763 240 Q851 190 1042 187 Q1271 187 1347 221 Q1450 275 1454 344 Q1117 338 711 362 Q706 376 684 372 L681 387 Q647 392 638 383 L637 371Z',
  'M516 345 Q691 232 783 195 L798 202 Q706 241 579 327 L545 344Z',
  'M1002 662 L1286 651 L1307 651 L1307 655 L523 680 L523 676Z M1639 680 Q1708 650 1746 600 L1764 656 L1640 695Z',
  'M1456 193 Q1509 195 1580 209 L1555 224 Q1578 265 1669 332 L1621 329 Q1537 270 1456 193Z',
  'M65 479 C73 466 145 446 184 447 Q219 446 240 468 Q126 506 81 530 Q69 512 65 479Z',
  'M1607 371 Q1616 349 1668 352 Q1703 355 1713 379 Q1718 419 1683 431 Q1659 434 1606 384Z',
  'M204 708 Q185 599 245 521 C322 434 455 460 502 561 Q532 631 521 715 L520 800 L190 800Z',
  'M1308 704 Q1303 600 1349 533 C1409 455 1528 455 1592 530 Q1645 590 1640 680 L1635 795 L1308 795Z',
  'M75 589 Q76 565 100 574 Q119 582 142 637 Q151 663 114 654 Q102 652 79 611 Q73 600 75 589Z',
  'M31 479 L45 492 L47 557 L35 567Z M33 576 L43 574 L44 628 L31 628Z M1735 524 L1748 517 L1747 530 L1734 534Z',
]

export default {
  identity: ['mercedes-benz', 'A 200', 'Progressive', 2023, 'Argentina'],
  label: 'A 200 Progressive', geometry: profileGeometry, standardPaint: '#f2f3ef',
  src: profileSrc, outline, exclusions, wheelFace: 115, centerY: 470,
  inclusions: 'M638 351 Q633 324 674 312 Q704 301 709 321 L712 342 Q680 339 638 354Z',
  overhead: {src:overheadSrc, mask:overheadMask},
  interior: {
    src: seatSrc, alt:'Vista ilustrativa de los asientos delanteros con tapizado negro de tela y símil cuero',
    rights:'Representación ilustrativa del habitáculo',focus:{x:68,y:45,scale:1.02,tabletX:57},
  },
  equipment: {
    src:cabinSrc, alt:'Tablero y puesto de conducción del Mercedes-Benz A 200 W177',
    rights:'Tablero de referencia · A 200 W177 (2018)', caption:'Tablero de referencia del W177 de 2018.',
    focus:{x:43,y:43,scale:1.01,tabletX:35},
    credits:[
      ['Alexander Migl','https://commons.wikimedia.org/wiki/File:Mercedes-Benz_A_200_Monrepos_2018_IMG_0081.jpg'],
      ['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
    ],
    adaptation:'Recorte',
  },
}
