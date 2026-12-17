-- Freeze the approved masks for the previous release. Only a byte-identical demo
-- is eligible. Never recreate a missing listing or replace an administrative edit.

-- audi-rs3
UPDATE vehicle_configurators c JOIN vehicles v ON v.id=c.vehicle_id
SET c.definition=JSON_INSERT(c.definition, '$.visuals.profile', JSON_EXTRACT('{
  "label": "RS 3 Sedán 8Y",
  "reference": "Referencia · RS 3 Sedán 8Y · Equipamiento ilustrativo",
  "src": "media/configurator/rs3-sedan.webp",
  "shadow": "front-left",
  "direction": "left",
  "angle": "Vista tres cuartos delantera",
  "geometry": {
    "width": 1350,
    "height": 704,
    "hubs": [
      {
        "x": 674,
        "y": 541.6,
        "radius": 124,
        "face": 102,
        "ratio": 0.665,
        "tilt": 7
      },
      {
        "x": 1198.6,
        "y": 414.6,
        "radius": 99,
        "face": 81,
        "ratio": 0.54,
        "tilt": 5
      }
    ],
    "headlight": {
      "x": 442,
      "y": 428,
      "span": 251
    }
  },
  "centerY": 370,
  "fit": 2.02,
  "standardPaint": "#778796",
  "tones": [
    0,
    0.115,
    0.23,
    0.35,
    0.45,
    0.545,
    0.63,
    0.705,
    0.77,
    0.82,
    0.86,
    0.895,
    0.93,
    0.955,
    0.975,
    0.99,
    1
  ],
  "exclusions": [
    "M347 244 L404 193 L534 113 Q677 113 839 131 Q803 177 740 282.5 Q499 265 347 244Z",
    "M765 293 Q789 228 843 159 Q872 114 967 108 Q1049 103 1097 134 Q1152 163 1178 190 Q1183 198 1176 200 L869 266 L858 275 Q858 280 852 280 L844 291 Q824 291 819 279 Z",
    "M946 82 L953 70 L962 71 L960 84Z",
    "M77 401 L100 355 Q100 379 114 382 Q242 406 314 411 Q428 402 539 387 Q567 381 568 393 Q563 408 515 465 Q372 481 362 505 Q342 525 316 591 Q314 602 362 613 L389 626 Q278 620 166 588 L74 559 L50 556 L63 550 Q54 497 51 445 L62 420Z",
    "M345 582 L371 525 Q380 510 398 512 L370 572 Q365 580 345 582Z",
    "M383 582 Q399 531 416 514 Q424 505 495 500 Q508 496 514 510 Q543 566 534 583 Q514 615 452 611Z",
    "M1260 231 Q1261 218 1272 217 L1288 240 L1281 262Z",
    "M513 633 L574 622 Q578 613 578 602 C589 479 632 403 698 404 C755 404 782 476 766 551 L768 582 L710 675 L613 678Z",
    "M1100 486 L1144 469 L1141 444 C1151 360 1187 296 1221 310 C1250 319 1266 359 1260 434 L1241 511 L1166 529Z",
    "M806 567 Q820 549 854 538 L1094 467 Q1108 465 1125 474 L1110 489Z"
  ],
  "inclusions": "",
  "sourceId": "foto-rs3",
  "rights": "Alexander-93 · Recorte y color · CC BY-SA 4.0",
  "rotation": true,
  "duration": 1.35
}', '$')),
    c.revision=c.revision+1
WHERE v.id='audi-rs3' AND v.internal_code='DEMO-audi-rs3' AND v.`condition`='new'
  AND c.enabled AND v.publication='published' AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND SHA2(c.definition,256)='afeabb26c70e7f2747ac5beaee895fb49e2c501ebd1bf01fc4aeedcbf05a0dc2';

-- bmw-serie-1
UPDATE vehicle_configurators c JOIN vehicles v ON v.id=c.vehicle_id
SET c.definition=JSON_INSERT(c.definition, '$.visuals.profile', JSON_EXTRACT('{
  "label": "BMW 118i M Sport F40",
  "reference": "Referencia · BMW 118i M Sport F40 · Equipamiento ilustrativo",
  "src": "media/configurator/bmw-118i.webp",
  "shadow": "rear",
  "angle": "Vista trasera",
  "geometry": {
    "width": 1340,
    "height": 1060,
    "hubs": []
  },
  "centerY": 530,
  "fit": 1.14,
  "tones": [
    0,
    0.14,
    0.29,
    0.42,
    0.57,
    0.69,
    0.77,
    0.83,
    0.875,
    0.915,
    0.95,
    0.97,
    0.98,
    0.99,
    0.995,
    1,
    1
  ],
  "exclusions": [
    "M92 233 L233 211 L205 301 L105 324 Z",
    "M221 351 C221 325 259 217 289 173 Q328 145 393 145 C510 133 824 129 1034 144 Q1103 147 1126 161 C1141 170 1167 226 1213 346 Q1216 356 1194 360 C1023 389 459 397 229 363 Q222 361 221 351 Z",
    "M121 421 Q135 416 163 430 L223 457 Q244 477 310 484 L497 513 Q455 549 401 578 C327 579 186 574 112 560 Q96 556 98 508 Q103 454 121 421Z",
    "M934 513 Q1020 505 1170 480 Q1210 472 1222 453 L1283 417 C1300 437 1322 532 1310 553 Q1305 566 1027 576 Q998 563 934 513Z",
    "M686 475 C683 429 751 423 753 469 C756 512 688 519 686 475Z",
    "M1025 452 L1113 449 L1104 474 L1024 476Z",
    "M494 513 L938 512 L934 536 L917 634 L903 632 L896 639 L545 645 L543 636 L501 635 L498 547 L465 538Z",
    "M97 715 Q108 705 115 715 L114 847 Q112 861 90 863 Q84 854 88 793 Q88 743 97 715Z",
    "M1288 720 Q1296 704 1311 721 Q1316 775 1287 864 Q1263 861 1267 848Z",
    "M10 756 L63 793 C68 899 81 946 101 952 L184 962 Q182 898 202 866 Q260 779 306 789 L419 788 Q451 795 458 814 Q504 836 884 823 Q941 824 965 801 Q977 787 996 787 L1101 786 Q1138 786 1168 822 Q1213 864 1197 965 L1279 954 L1304 877 L1346 1054 L1 1103Z"
  ],
  "inclusions": "",
  "sourceId": "foto-118i",
  "rights": "Calreyn88 · Recorte y color · CC BY-SA 4.0",
  "direction": "left",
  "rotation": false,
  "duration": 1.35
}', '$')),
    c.revision=c.revision+1
WHERE v.id='bmw-serie-1' AND v.internal_code='DEMO-bmw-serie-1' AND v.`condition`='new'
  AND c.enabled AND v.publication='published' AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND SHA2(c.definition,256)='e5a9f0f7971d609a09e4f1817c5a45d61fb70bf900c9e57f2b3f3c25a7d2fd0d';

-- ds-4
UPDATE vehicle_configurators c JOIN vehicles v ON v.id=c.vehicle_id
SET c.definition=JSON_INSERT(c.definition, '$.visuals.profile', JSON_EXTRACT('{
  "label": "DS 4 Performance Line",
  "src": "media/configurator/ds4-performance-line.webp",
  "angle": "Vista de tres cuartos delantera",
  "shadow": "front-right",
  "direction": "right",
  "reference": "Referencia · DS 4 Performance Line · Color orientativo",
  "geometry": {
    "width": 950,
    "height": 610,
    "hubs": [
      {
        "x": 433.9,
        "y": 451.5,
        "radius": 102,
        "face": 79.5,
        "ratio": 0.565,
        "tilt": -25
      },
      {
        "x": 102.6,
        "y": 331.5,
        "radius": 60,
        "face": 47,
        "ratio": 0.38,
        "tilt": -16
      }
    ],
    "headlight": {
      "x": 609,
      "y": 336,
      "span": 232
    }
  },
  "centerY": 323,
  "fit": 1.78,
  "standardPaint": "#898b90",
  "exclusions": [
    "M291 119 Q370 105 466 110 Q511 110 584 157 L626 184 Q490 215 381 230 L316 225 L310 232 L299 234 L266 226 Q181 208 144 197 Q133 193 110 168 L109 165 Q160 123 216 117 Q269 115 291 119Z",
    "M575 146L622 165L603 170L580 156Z M70 194L98 202L99 208L65 207Z",
    "M115 229L132 235Q131 244 116 239Q109 235 115 229Z M196 255L222 263Q222 270 210 267L198 262Z",
    "M59 276 L62 248 L69 254 L72 268 Q75 241 99 264 Q125 290 144 350 L176 336 L275 384 L366 437 Q342 327 408 328.4 Q448 328.4 489 388 Q523 446 527 512 L540 569 L58 537Z",
    "M69 255L72 280L77 313L55 346L54 237Z M776 259L782 256L800 268L792 272Z",
    "M499 310L505 304Q552 318 596 318Q664 318 749 311Q832 286 854 269L883 281L891 356L881 382Q874 413 714 498L707 482L730 449L616 464L618 458Q709 448 760 428L740 350L681 346Q642 354 585 356L615 377L592 478L598 481L692 484L668 497Q604 498 569 489L585 376L566 357Z",
    "M525 507 Q580 538 724 505 L714 490 Q776 471 864 404 Q880 394 880 368L889 366L912 400L789 509L647 554L523 538Z",
    "M475 108 Q549 125 605 167 L626 181 L620 185 Q544 130 475 108Z"
  ],
  "inclusions": "M265 226L297 234L315 226L304 236L288 238Z",
  "sourceId": "foto-ds",
  "rights": "Maxi-Napo-99 · Recorte y color · CC BY 4.0",
  "rotation": true,
  "duration": 1.35
}', '$')),
    c.revision=c.revision+1
WHERE v.id='ds-4' AND v.internal_code='DEMO-ds-4' AND v.`condition`='new'
  AND c.enabled AND v.publication='published' AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND SHA2(c.definition,256)='3667f045cd1cb45d4802e4196ef271eb55772a7c676cb8a251d5b3ae0482cb0a';

-- mercedes-a200-progressive
UPDATE vehicle_configurators c JOIN vehicles v ON v.id=c.vehicle_id
SET c.definition=JSON_INSERT(c.definition, '$.visuals.profile', JSON_EXTRACT('{
  "label": "A 200 Progressive",
  "geometry": {
    "width": 1774,
    "height": 887,
    "hubs": [
      {
        "x": 361,
        "y": 640,
        "radius": 144.5
      },
      {
        "x": 1477,
        "y": 640,
        "radius": 144.5
      }
    ],
    "headlight": {
      "x": 146,
      "y": 481
    },
    "overhead": {
      "width": 1500,
      "height": 614
    }
  },
  "standardPaint": "#f2f3ef",
  "src": "media/configurator/a200-profile.webp",
  "outline": "M37 469 Q42 450 99 426 Q243 366 466 340 L517 346 C605 298 731 212 787 195 C911 147 1275 151 1458 185 L1573 209 Q1583 215 1556 224 Q1560 239 1570 247 L1660 321 Q1719 364 1710 402 Q1711 460 1734 484 Q1758 506 1744 598 Q1757 629 1721 656 L1634 682 L1613 679 C1578 805 1395 824 1345 701 L1307 699 Q959 698 522 709 L488 708 C434 810 293 811 234 707 L198 711 Q63 695 31 665 Q28 657 41 643 L32 616 L36 557 Q24 520 39 483 Z",
  "exclusions": [
    "M567 377 C578 354 642 295 763 240 Q851 190 1042 187 Q1271 187 1347 221 Q1450 275 1454 344 Q1117 338 711 362 Q706 376 684 372 L681 387 Q647 392 638 383 L637 371Z",
    "M516 345 Q691 232 783 195 L798 202 Q706 241 579 327 L545 344Z",
    "M1002 662 L1286 651 L1307 651 L1307 655 L523 680 L523 676Z M1639 680 Q1708 650 1746 600 L1764 656 L1640 695Z",
    "M1456 193 Q1509 195 1580 209 L1555 224 Q1578 265 1669 332 L1621 329 Q1537 270 1456 193Z",
    "M65 479 C73 466 145 446 184 447 Q219 446 240 468 Q126 506 81 530 Q69 512 65 479Z",
    "M1607 371 Q1616 349 1668 352 Q1703 355 1713 379 Q1718 419 1683 431 Q1659 434 1606 384Z",
    "M204 708 Q185 599 245 521 C322 434 455 460 502 561 Q532 631 521 715 L520 800 L190 800Z",
    "M1308 704 Q1303 600 1349 533 C1409 455 1528 455 1592 530 Q1645 590 1640 680 L1635 795 L1308 795Z",
    "M75 589 Q76 565 100 574 Q119 582 142 637 Q151 663 114 654 Q102 652 79 611 Q73 600 75 589Z",
    "M31 479 L45 492 L47 557 L35 567Z M33 576 L43 574 L44 628 L31 628Z M1735 524 L1748 517 L1747 530 L1734 534Z"
  ],
  "wheelFace": 115,
  "centerY": 470,
  "inclusions": "M638 351 Q633 324 674 312 Q704 301 709 321 L712 342 Q680 339 638 354Z",
  "overhead": {
    "src": "media/configurator/a200-overhead.webp",
    "mask": "media/configurator/a200-overhead-paint.webp",
    "sourceId": "clase-a-ar",
    "rights": "Vista cenital ilustrativa · Demostración del A 200 Progressive"
  },
  "interior": {
    "src": "media/configurator/a200-cabin-seats.webp",
    "alt": "Vista ilustrativa de los asientos delanteros con tapizado negro de tela y símil cuero",
    "rights": "Representación ilustrativa del habitáculo",
    "focus": {
      "x": 68,
      "y": 45,
      "scale": 1.02,
      "tabletX": 57
    },
    "sourceId": "clase-a-ar"
  },
  "equipment": {
    "src": "media/configurator/a200-w177-cockpit.webp",
    "alt": "Tablero y puesto de conducción del Mercedes-Benz A 200 W177",
    "rights": "Tablero de referencia · A 200 W177 (2018)",
    "caption": "Tablero de referencia del W177 de 2018.",
    "focus": {
      "x": 43,
      "y": 43,
      "scale": 1.01,
      "tabletX": 35
    },
    "credits": [
      [
        "Alexander Migl",
        "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_A_200_Monrepos_2018_IMG_0081.jpg"
      ],
      [
        "CC BY-SA 4.0",
        "https://creativecommons.org/licenses/by-sa/4.0/"
      ]
    ],
    "adaptation": "Recorte",
    "sourceId": "clase-a-ar"
  },
  "sourceId": "clase-a-ar",
  "rights": "Vista ilustrativa local · Demostración del A 200 Progressive",
  "direction": "left",
  "rotation": true,
  "duration": 1.35
}', '$')),
    c.revision=c.revision+1
WHERE v.id='mercedes-a200-progressive' AND v.internal_code='DEMO-mercedes-a200-progressive' AND v.`condition`='new'
  AND c.enabled AND v.publication='published' AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND SHA2(c.definition,256)='c0fc3078d528434a13eae68d8398f778cf35345dfddabca75ac936f308cb6dca';

-- porsche-911
UPDATE vehicle_configurators c JOIN vehicles v ON v.id=c.vehicle_id
SET c.definition=JSON_INSERT(c.definition, '$.visuals.profile', JSON_EXTRACT('{
  "label": "Porsche 911 GT3 Touring 992.1",
  "src": "media/hero/porsche-911.webp",
  "reference": "GT3 Touring · Acabados orientativos",
  "details": [
    "gt3-plata",
    "gt3-darksilver",
    "gt3-neodyme",
    "gt3-negro",
    "gt3-azul",
    "gt3-rojo",
    "luces-serie"
  ],
  "wheelFinishes": {
    "gt3-plata": {
      "brightness": 1
    },
    "gt3-darksilver": {
      "brightness": 0.64
    },
    "gt3-neodyme": {
      "brightness": 0.77,
      "tone": "sepia(.68) saturate(1.12)"
    },
    "gt3-negro": {
      "brightness": 0.34
    },
    "gt3-azul": {
      "brightness": 0.34,
      "lip": "#1379c0"
    },
    "gt3-rojo": {
      "brightness": 0.34,
      "lip": "#cc2421"
    }
  },
  "ground": "79%",
  "exteriorDetails": {
    "privacy": {
      "path": "M1192 168 Q1325 188 1417 231 Q1448 250 1414 255 Q1304 268 1163 273Z M1316 151 L1597 227 L1596 235Z",
      "light": 0.45
    },
    "touring-negro": {
      "path": "M740 285 Q904 167 960 156 C1071 124 1303 168 1428 226 Q1468 254 1417 258 Q1300 273 1174 276 L1174 273 Q1310 268 1414 255 Q1449 248 1416 230 C1290 176 1069 133 962 162 Q904 177 749 285Z",
      "light": 0.22
    },
    "techo-carbono": {
      "path": "M891 134 Q1040 84 1304 141 L1312 150 Q1041 101 891 134Z",
      "light": 0.46
    },
    "espejos-pintados": {
      "path": "M774 272 Q789 249 825 242 Q858 235 865 273 L823 275Z",
      "paint": true
    }
  },
  "direction": "left",
  "centerY": 382,
  "standardPaint": "#f4f4ee",
  "geometry": {
    "width": 1935,
    "height": 813,
    "hubs": [
      {
        "x": 446,
        "y": 504,
        "radius": 146,
        "face": 118,
        "ratio": 0.984
      },
      {
        "x": 1471,
        "y": 503,
        "radius": 151,
        "face": 122,
        "ratio": 0.987
      }
    ],
    "headlight": {
      "x": 250,
      "y": 353,
      "span": 180
    }
  },
  "exclusions": [
    "M737 287 Q873 196 961 169 C1068 132 1289 167 1426 228 Q1455 249 1410 257 Q1304 279 737 287Z",
    "M546 257 L600 261 L868 143 L902 154 L705 288 L612 280 L553 270Z",
    "M875 137 Q1029 79 1300 122 L1710 264 L1700 277 Q1320 152 1236 136 Q1010 109 875 137Z",
    "M765 274 Q796 231 849 243 Q880 250 868 297 L764 286Z",
    "M1100 363 L1168 359 L1164 365Z",
    "M278 551 C275 289 605 289 611 551 L607 682 H278Z",
    "M1302 548 C1294 279 1635 272 1641 547 L1641 696 H1302Z",
    "M0 560 L145 565 L147 576 L282 580 L491 581 L1101 575 L1306 576 L1640 548 L1734 540 L1812 524 L1846 490 L1935 490 V813 H0Z",
    "M183 401 Q240 316 323 305 Q292 367 183 401Z",
    "M242 411 Q253 392 343 390 L331 409Z",
    "M241 579 Q242 470 258 463 L299 457 L278 582Z",
    "M1632 330 Q1747 320 1815 312 L1837 348 Q1780 358 1694 358 Q1668 360 1632 330Z",
    "M1751 435 Q1758 414 1786 412 L1848 405 L1844 425Z"
  ],
  "sourceId": "dllu",
  "rights": "Dllu · Recorte adaptado de Inicio · CC BY-SA 4.0",
  "rotation": true,
  "duration": 1.35
}', '$')),
    c.revision=c.revision+1
WHERE v.id='porsche-911' AND v.internal_code='DEMO-porsche-911' AND v.`condition`='new'
  AND c.enabled AND v.publication='published' AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND SHA2(c.definition,256)='aee743f1f4875a83c0ab4be7f3adc250395c430202dba9d1bb8f749d6a20dc94';
