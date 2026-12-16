// Calreyn88, 2020 BMW 118i M Sport.jpg, CC BY-SA 4.0.
// https://commons.wikimedia.org/wiki/File:2020_BMW_118i_M_Sport.jpg
// https://creativecommons.org/licenses/by-sa/4.0/
// Recorte, nivelación, matrícula cubierta, conversión a WebP y simulación de pintura.
export default {
  identity: ['bmw', 'Serie 1', '118i M Sport', 2020, 'Reino Unido'],
  label: 'BMW 118i M Sport F40',
  reference: 'Referencia · BMW 118i M Sport F40 · Equipamiento ilustrativo',
  src: import.meta.env.BASE_URL + 'media/configurator/bmw-118i.webp',
  shadow:'rear',
  angle: 'Vista trasera',
  geometry: {
    width: 1340,
    height: 1060,
    hubs: [],
  },
  centerY: 530,
  fit: 1.14,
  tones: [0, .14, .29, .42, .57, .69, .77, .83, .875, .915, .95, .97, .98, .99, .995, 1, 1],
  exclusions: [
    'M92 233 L233 211 L205 301 L105 324 Z',
    'M221 351 C221 325 259 217 289 173 Q328 145 393 145 C510 133 824 129 1034 144 Q1103 147 1126 161 C1141 170 1167 226 1213 346 Q1216 356 1194 360 C1023 389 459 397 229 363 Q222 361 221 351 Z',
    'M121 421 Q135 416 163 430 L223 457 Q244 477 310 484 L497 513 Q455 549 401 578 C327 579 186 574 112 560 Q96 556 98 508 Q103 454 121 421Z',
    'M934 513 Q1020 505 1170 480 Q1210 472 1222 453 L1283 417 C1300 437 1322 532 1310 553 Q1305 566 1027 576 Q998 563 934 513Z',
    'M686 475 C683 429 751 423 753 469 C756 512 688 519 686 475Z',
    'M1025 452 L1113 449 L1104 474 L1024 476Z',
    'M494 513 L938 512 L934 536 L917 634 L903 632 L896 639 L545 645 L543 636 L501 635 L498 547 L465 538Z',
    'M97 715 Q108 705 115 715 L114 847 Q112 861 90 863 Q84 854 88 793 Q88 743 97 715Z',
    'M1288 720 Q1296 704 1311 721 Q1316 775 1287 864 Q1263 861 1267 848Z',
    'M10 756 L63 793 C68 899 81 946 101 952 L184 962 Q182 898 202 866 Q260 779 306 789 L419 788 Q451 795 458 814 Q504 836 884 823 Q941 824 965 801 Q977 787 996 787 L1101 786 Q1138 786 1168 822 Q1213 864 1197 965 L1279 954 L1304 877 L1346 1054 L1 1103Z',
  ],
  inclusions: '',
}
